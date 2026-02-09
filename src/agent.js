// ═══════════════════════════════════════════════════════
// AGENT — Claude AI com Tool Use (Table Selection Enterprise)
// 8 agentes: CLOSER, SUPORTE, OBSERVADOR, ADMIN, MARKETING,
//            FINANCEIRO, ANALISTA, ONBOARDING
// All DB queries include org_id for multi-tenant isolation
// ═══════════════════════════════════════════════════════

var Anthropic = require('@anthropic-ai/sdk');
var config = require('../config');
var knowledge = require('./knowledge');
var eventBus = require('./event-bus');
var database = require('./database');

var anthropic = null;

function getClient() {
  try {
    if (!anthropic && config.anthropic.apiKey) {
      anthropic = new Anthropic({ apiKey: config.anthropic.apiKey });
    }
    return anthropic;
  } catch (err) {
    console.error('[AGENT] Client init error:', err.message);
    return null;
  }
}

// ─── TOOL DEFINITIONS ──────────────────────────────────

var tools = [
  {
    name: 'buscar_clubes',
    description: 'Buscar clubes de poker por filtros (app, modalidade, stake, rakeback minimo). Retorna lista de clubes.',
    input_schema: {
      type: 'object',
      properties: {
        app: { type: 'string', description: 'App de poker (PPPoker, PokerBros, ClubGG, Suprema, UPoker)' },
        modalidade: { type: 'string', description: 'Modalidade (NLH, PLO4, PLO5, PLO6, OFC, MTT, HU)' },
        stake: { type: 'string', description: 'Nivel de stake (Low, Mid, High, All Stakes)' },
        rakeback_min: { type: 'string', description: 'Rakeback minimo em porcentagem (ex: 70)' },
      },
    },
  },
  {
    name: 'detalhes_clube',
    description: 'Obter detalhes completos de um clube especifico pelo nome.',
    input_schema: {
      type: 'object',
      properties: {
        nome: { type: 'string', description: 'Nome do clube' },
      },
      required: ['nome'],
    },
  },
  {
    name: 'recomendar_clubes',
    description: 'Recomendar clubes com base no perfil do jogador.',
    input_schema: {
      type: 'object',
      properties: {
        modalidade: { type: 'string', description: 'Modalidade preferida' },
        stake: { type: 'string', description: 'Stake preferido' },
        app_preferido: { type: 'string', description: 'App preferido' },
      },
    },
  },
  {
    name: 'calcular_rakeback',
    description: 'Calcular o valor de rakeback para um clube e volume de jogo.',
    input_schema: {
      type: 'object',
      properties: {
        clube: { type: 'string', description: 'Nome do clube' },
        volume: { type: 'number', description: 'Volume de jogo em BRL' },
      },
      required: ['clube', 'volume'],
    },
  },
  {
    name: 'atualizar_funil',
    description: 'Atualizar o status do lead no funil de vendas.',
    input_schema: {
      type: 'object',
      properties: {
        phone: { type: 'string', description: 'Telefone do lead' },
        status: { type: 'string', description: 'Novo status (lead, qualificado, interessado, negociando, fechado, perdido)' },
        notas: { type: 'string', description: 'Notas sobre o lead' },
      },
      required: ['phone', 'status'],
    },
  },
];

// ─── TOOL EXECUTION ────────────────────────────────────

function executeTool(toolName, toolInput, orgId) {
  try {
    switch (toolName) {
      case 'buscar_clubes':
        return knowledge.buscarClubes(toolInput);

      case 'detalhes_clube':
        return knowledge.detalheClube(toolInput.nome);

      case 'recomendar_clubes':
        return knowledge.recomendarClubes(toolInput);

      case 'calcular_rakeback':
        return knowledge.calcularRakeback(toolInput.clube, toolInput.volume);

      case 'atualizar_funil':
        return updateFunnel(toolInput.phone, toolInput.status, toolInput.notas, orgId);

      default:
        return { error: 'Ferramenta desconhecida: ' + toolName };
    }
  } catch (err) {
    console.error('[AGENT] Tool execution error:', toolName, err.message);
    return { error: 'Erro ao executar ' + toolName + ': ' + err.message };
  }
}

function updateFunnel(phone, status, notas, orgId) {
  try {
    var db = database.getDb();
    if (!db) return { error: 'Database nao inicializado' };

    var oid = orgId || 1;
    var existing = db.exec('SELECT phone FROM clientes WHERE phone = ? AND org_id = ?', [phone, oid]);

    if (existing.length > 0 && existing[0].values.length > 0) {
      db.run(
        "UPDATE clientes SET status = ?, notas = COALESCE(?, notas), atualizado_em = datetime('now') WHERE phone = ? AND org_id = ?",
        [status, notas || null, phone, oid]
      );
    } else {
      db.run(
        'INSERT INTO clientes (phone, org_id, status, notas) VALUES (?, ?, ?, ?)',
        [phone, oid, status, notas || '']
      );
    }

    database.save();
    eventBus.emitir('lead.' + status, { phone: phone, status: status, org_id: oid });
    return { success: true, phone: phone, status: status, org_id: oid };
  } catch (err) {
    console.error('[AGENT] updateFunnel error:', err.message);
    return { error: err.message };
  }
}

// ─── SYSTEM PROMPT ─────────────────────────────────────

function buildSystemPrompt(agentType) {
  var base = [
    'Voce e o agente de atendimento da Table Selection Poker, uma agencia de chips que conecta jogadores a mais de 78 clubes em 5 plataformas (PPPoker, PokerBros, ClubGG, Suprema, UPoker).',
    '',
    'REGRAS:',
    '- Responda SEMPRE em portugues brasileiro',
    '- Seja prestativo, profissional e amigavel',
    '- Use as ferramentas disponiveis para buscar informacoes precisas',
    '- Nunca invente dados sobre clubes - use sempre a ferramenta buscar_clubes',
    '- Quando o jogador mostrar interesse, atualize o funil com atualizar_funil',
    '- Ofereca rakeback competitivo e destaque diferenciais dos clubes',
    '',
    'SERVICOS:',
    '- Venda e recarga de fichas para poker online',
    '- Cashout (saque) de fichas',
    '- Suporte ao jogador 24/7',
    '- Recomendacao de clubes baseada no perfil',
    '- Calculo de rakeback',
    '',
  ].join('\n');

  var agentPrompts = {
    CLOSER: '\nVoce e o agente CLOSER. Seu foco e converter leads em clientes. Seja persuasivo, destaque beneficios e feche vendas.\n',
    SUPPORT: '\nVoce e o agente de SUPORTE. Seu foco e resolver problemas rapidamente e manter clientes satisfeitos.\n',
    OBSERVER: '\nVoce e o agente OBSERVADOR. Apenas analise mensagens e registre informacoes relevantes. Nao responda diretamente.\n',
    ADMIN: '\nVoce e o agente ADMIN. Gerencie configuracoes, usuarios e permissoes do sistema.\n',
    MARKETING: '\nVoce e o agente de MARKETING. Gere conteudo, campanhas e estrategias de marketing para poker.\n',
    FINANCEIRO: '\nVoce e o agente FINANCEIRO. Controle saldos, transacoes e pagamentos de rakeback.\n',
    ANALISTA: '\nVoce e o agente ANALISTA. Analise dados de performance, metricas e gere insights para a operacao.\n',
    ONBOARDING: '\nVoce e o agente de ONBOARDING. Guie novos jogadores no processo de cadastro e primeiras fichas.\n',
  };

  base += agentPrompts[agentType] || agentPrompts.CLOSER;

  try {
    var knowledgeText = knowledge.getConhecimento();
    if (knowledgeText) {
      base += '\n--- BASE DE CONHECIMENTO ---\n' + knowledgeText.substring(0, 3000) + '\n';
    }
  } catch (err) {
    // ignore knowledge load error
  }

  return base;
}

// ─── MAIN PROCESS MESSAGE ──────────────────────────────

async function processMessage(phone, message, context) {
  try {
    var client = getClient();
    if (!client) {
      console.warn('[AGENT] Anthropic client not initialized (missing API key)');
      return 'Desculpe, o agente IA nao esta configurado. Configure a ANTHROPIC_API_KEY.';
    }

    var agentType = (context && context.agentType) || 'CLOSER';
    var orgId = (context && context.orgId) || 1;
    var systemPrompt = buildSystemPrompt(agentType);

    // Build messages array with history
    var messages = [];

    if (context && context.history && Array.isArray(context.history)) {
      context.history.forEach(function (msg) {
        messages.push({
          role: msg.role === 'assistant' ? 'assistant' : 'user',
          content: String(msg.content),
        });
      });
    }

    messages.push({ role: 'user', content: String(message) });

    // First API call
    var response = await client.messages.create({
      model: config.anthropic.model,
      max_tokens: config.anthropic.maxTokens,
      system: systemPrompt,
      tools: tools,
      messages: messages,
    });

    // Handle tool use loop (max 5 iterations)
    var iterations = 0;
    while (response.stop_reason === 'tool_use' && iterations < config.agent.maxToolCalls) {
      iterations++;

      var toolUseBlocks = response.content.filter(function (block) {
        return block.type === 'tool_use';
      });

      if (toolUseBlocks.length === 0) break;

      messages.push({ role: 'assistant', content: response.content });

      var toolResults = toolUseBlocks.map(function (toolBlock) {
        console.log('[AGENT] Tool call:', toolBlock.name, JSON.stringify(toolBlock.input).substring(0, 100));
        var result = executeTool(toolBlock.name, toolBlock.input, orgId);

        eventBus.emitir('agente.tool', {
          tool: toolBlock.name,
          phone: phone,
          agent: agentType,
          org_id: orgId,
        });

        return {
          type: 'tool_result',
          tool_use_id: toolBlock.id,
          content: JSON.stringify(result),
        };
      });

      messages.push({ role: 'user', content: toolResults });

      response = await client.messages.create({
        model: config.anthropic.model,
        max_tokens: config.anthropic.maxTokens,
        system: systemPrompt,
        tools: tools,
        messages: messages,
      });
    }

    // Extract text response
    var textBlocks = response.content.filter(function (block) {
      return block.type === 'text';
    });

    var finalText = textBlocks.map(function (block) {
      return block.text;
    }).join('\n');

    if (!finalText) {
      finalText = 'Desculpe, nao consegui gerar uma resposta. Tente novamente.';
    }

    // Save conversation to DB with org_id
    saveConversation(phone, message, finalText, orgId);

    // Log agent activity
    logAgentActivity(agentType, phone, message.substring(0, 100), orgId);

    return finalText;
  } catch (err) {
    console.error('[AGENT] processMessage error:', err.message);
    eventBus.emitir('agente.erro', { phone: phone, error: err.message });
    return 'Desculpe, ocorreu um erro ao processar sua mensagem. Tente novamente em instantes.';
  }
}

// ─── HELPERS ───────────────────────────────────────────

function saveConversation(phone, userMsg, assistantMsg, orgId) {
  try {
    var db = database.getDb();
    if (!db) return;
    var oid = orgId || 1;

    db.run('INSERT INTO conversas (org_id, phone, role, content) VALUES (?, ?, ?, ?)', [oid, phone, 'user', userMsg]);
    db.run('INSERT INTO conversas (org_id, phone, role, content) VALUES (?, ?, ?, ?)', [oid, phone, 'assistant', assistantMsg]);
    database.save();
  } catch (err) {
    console.error('[AGENT] saveConversation error:', err.message);
  }
}

function logAgentActivity(agentType, phone, preview, orgId) {
  try {
    var db = database.getDb();
    if (!db) return;

    db.run('INSERT INTO logs_agente (org_id, tipo, agente, dados) VALUES (?, ?, ?, ?)', [
      orgId || 1,
      'mensagem',
      agentType,
      JSON.stringify({ phone: phone, preview: preview }),
    ]);
    database.save();
  } catch (err) {
    console.error('[AGENT] logActivity error:', err.message);
  }
}

function getConversationHistory(phone, limit, orgId) {
  try {
    var db = database.getDb();
    if (!db) return [];

    var n = limit || 20;
    var oid = orgId || 1;
    var result = db.exec(
      'SELECT role, content FROM conversas WHERE phone = ? AND org_id = ? ORDER BY id DESC LIMIT ?',
      [phone, oid, n]
    );

    if (!result.length || !result[0].values.length) return [];

    return result[0].values.reverse().map(function (row) {
      return { role: row[0], content: row[1] };
    });
  } catch (err) {
    console.error('[AGENT] getHistory error:', err.message);
    return [];
  }
}

module.exports = {
  processMessage: processMessage,
  getConversationHistory: getConversationHistory,
  tools: tools,
};
