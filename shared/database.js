const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "..", "data", "agente.db");

let db;

async function init() {
  const SQL = await initSqlJs();

  // Load existing database or create new one
  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS clientes (
      phone TEXT PRIMARY KEY,
      nome TEXT,
      app_preferido TEXT,
      modalidade_preferida TEXT,
      stake_preferido TEXT,
      id_pppoker TEXT,
      id_pokerbros TEXT,
      id_upoker TEXT,
      id_clubgg TEXT,
      status TEXT DEFAULT 'ativo',
      notas TEXT,
      criado_em TEXT DEFAULT (datetime('now')),
      atualizado_em TEXT DEFAULT (datetime('now'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS conversas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      timestamp TEXT DEFAULT (datetime('now'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS aprendizado (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT,
      pergunta TEXT NOT NULL,
      categoria TEXT,
      resolvido INTEGER DEFAULT 0,
      resposta_usada TEXT,
      timestamp TEXT DEFAULT (datetime('now'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS transacoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT NOT NULL,
      tipo TEXT NOT NULL,
      valor REAL,
      clube TEXT,
      status TEXT DEFAULT 'pendente',
      timestamp TEXT DEFAULT (datetime('now'))
    )
  `);

  // ─── BI / OBSERVADOR ─────────────────────────────────────

  db.run(`
    CREATE TABLE IF NOT EXISTS agencias (
      id TEXT PRIMARY KEY, 
      nome TEXT, 
      contato_adm TEXT,
      status TEXT DEFAULT 'ativo',
      criado_em TEXT DEFAULT (datetime('now'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS clubes (
      id TEXT PRIMARY KEY, 
      nome TEXT, 
      id_numerico TEXT,
      agencia_id TEXT,
      platform TEXT,
      status TEXT DEFAULT 'ativo',
      criado_em TEXT DEFAULT (datetime('now'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS saldos_historico (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT,
      clube_id TEXT,
      valor REAL,
      tipo TEXT DEFAULT 'fechamento', -- 'fechamento', 'ajuste', 'saque'
      raw_message TEXT,
      registrado_em TEXT DEFAULT (datetime('now'))
    )
  `);

  // ─── MENSAGENS OBSERVADAS (Modo Silencioso v5.0) ─────────
  db.run(`
    CREATE TABLE IF NOT EXISTS mensagens_observadas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT,
      nome TEXT,
      mensagem TEXT,
      canal TEXT,
      is_group INTEGER DEFAULT 0,
      grupo_nome TEXT,
      timestamp TEXT DEFAULT (datetime('now')),
      processada INTEGER DEFAULT 0,
      notas TEXT
    )
  `);

  // ─── CALENDÁRIO DE MARKETING (v5.0) ─────────────────────
  db.run(`
    CREATE TABLE IF NOT EXISTS calendario_marketing (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dia_semana TEXT,
      data TEXT,
      tipo_conteudo TEXT,
      tema TEXT,
      caption TEXT,
      hashtags TEXT,
      imagem_path TEXT,
      status TEXT DEFAULT 'pendente',
      criado_em TEXT DEFAULT (datetime('now'))
    )
  `);

  // ─── CANAIS DO CLIENTE (CRM Multicanal) ─────────────────
  db.run(`
    CREATE TABLE IF NOT EXISTS canais_cliente (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT NOT NULL,
      canal TEXT NOT NULL,
      id_no_canal TEXT,
      ativo INTEGER DEFAULT 1,
      criado_em TEXT DEFAULT (datetime('now'))
    )
  `);

  // ─── AGENTE LOGS (v5.2) ────────────────────────────────
  db.run(`
    CREATE TABLE IF NOT EXISTS agente_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      agente TEXT NOT NULL,
      acao TEXT NOT NULL,
      detalhes TEXT,
      canal TEXT,
      phone TEXT,
      timestamp TEXT DEFAULT (datetime('now'))
    )
  `);

  // ─── FOLLOW-UPS (v5.3) ─────────────────────────────────
  db.run(`
    CREATE TABLE IF NOT EXISTS follow_ups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT NOT NULL,
      mensagem TEXT,
      tipo TEXT DEFAULT 'automatico',
      timestamp TEXT DEFAULT (datetime('now'))
    )
  `);

  // ─── NOTIFICACOES (v5.3) ───────────────────────────────
  db.run(`
    CREATE TABLE IF NOT EXISTS notificacoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tipo TEXT NOT NULL,
      titulo TEXT NOT NULL,
      mensagem TEXT,
      canal TEXT,
      lead_phone TEXT,
      lida INTEGER DEFAULT 0,
      timestamp TEXT DEFAULT (datetime('now'))
    )
  `);

  // ─── FILA DE APROVAÇÃO (v6.0 Master Agent) ────────────
  db.run(`
    CREATE TABLE IF NOT EXISTS fila_aprovacao (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tipo TEXT,
      descricao TEXT,
      dados TEXT,
      prioridade TEXT DEFAULT 'normal',
      status TEXT DEFAULT 'pendente',
      criado_em TEXT DEFAULT (datetime('now')),
      respondido_em TEXT,
      resposta_admin TEXT,
      executado INTEGER DEFAULT 0
    )
  `);

  // ─── INSTRUÇÕES PERSONALIZADAS DOS AGENTES (v6.1 Dashboard Interativo) ──
  db.run(`
    CREATE TABLE IF NOT EXISTS instrucoes_agente (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      agente TEXT NOT NULL,
      tipo TEXT DEFAULT 'instrucao',
      conteudo TEXT NOT NULL,
      ativo INTEGER DEFAULT 1,
      criado_em TEXT DEFAULT (datetime('now'))
    )
  `);

  // ─── MARKETING v7.0 — Tabelas de Marketing Especialista ──────────────

  // Ideias de marketing (brainstorm permanente)
  db.run(`
    CREATE TABLE IF NOT EXISTS marketing_ideias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      descricao TEXT,
      tipo TEXT DEFAULT 'post',
      categoria TEXT DEFAULT 'geral',
      prioridade INTEGER DEFAULT 5,
      status TEXT DEFAULT 'ideia',
      plataforma TEXT DEFAULT 'instagram',
      notas TEXT,
      sugestao_ia TEXT,
      data_criacao TEXT DEFAULT (datetime('now')),
      data_planejada TEXT,
      data_publicacao TEXT,
      metricas_alcance INTEGER DEFAULT 0,
      metricas_engajamento INTEGER DEFAULT 0,
      metricas_cliques INTEGER DEFAULT 0,
      metricas_conversoes INTEGER DEFAULT 0,
      custo REAL DEFAULT 0,
      roi REAL DEFAULT 0,
      campanha_id INTEGER
    )
  `);

  // Campanhas de marketing (agrupam ideias)
  db.run(`
    CREATE TABLE IF NOT EXISTS marketing_campanhas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      objetivo TEXT,
      descricao TEXT,
      orcamento REAL DEFAULT 0,
      orcamento_gasto REAL DEFAULT 0,
      data_inicio TEXT,
      data_fim TEXT,
      status TEXT DEFAULT 'planejada',
      resultados TEXT,
      notas_ia TEXT,
      criado_em TEXT DEFAULT (datetime('now'))
    )
  `);

  // Público-alvo e personas
  db.run(`
    CREATE TABLE IF NOT EXISTS marketing_personas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      descricao TEXT,
      faixa_etaria TEXT,
      apps_preferidos TEXT,
      nivel_jogo TEXT,
      stake_medio TEXT,
      dores TEXT,
      desejos TEXT,
      onde_encontrar TEXT,
      mensagem_chave TEXT,
      ativo INTEGER DEFAULT 1,
      criado_em TEXT DEFAULT (datetime('now'))
    )
  `);

  // Concorrentes monitorados
  db.run(`
    CREATE TABLE IF NOT EXISTS marketing_concorrentes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      tipo TEXT DEFAULT 'agencia',
      instagram TEXT,
      telegram TEXT,
      website TEXT,
      pontos_fortes TEXT,
      pontos_fracos TEXT,
      estrategia TEXT,
      diferencial_nosso TEXT,
      notas TEXT,
      ultima_analise TEXT,
      criado_em TEXT DEFAULT (datetime('now'))
    )
  `);

  // Planejamento semanal/mensal
  db.run(`
    CREATE TABLE IF NOT EXISTS marketing_planejamento (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      semana TEXT,
      mes TEXT,
      objetivo_semana TEXT,
      posts_planejados INTEGER DEFAULT 0,
      posts_publicados INTEGER DEFAULT 0,
      orcamento_semana REAL DEFAULT 0,
      resultados TEXT,
      analise_ia TEXT,
      criado_em TEXT DEFAULT (datetime('now'))
    )
  `);

  // Base de conhecimento de tráfego pago
  db.run(`
    CREATE TABLE IF NOT EXISTS marketing_trafego (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plataforma TEXT NOT NULL,
      tipo_campanha TEXT,
      publico_alvo TEXT,
      copy TEXT,
      criativo TEXT,
      orcamento_diario REAL DEFAULT 0,
      resultado_cpa REAL DEFAULT 0,
      resultado_ctr REAL DEFAULT 0,
      resultado_roas REAL DEFAULT 0,
      aprendizados TEXT,
      status TEXT DEFAULT 'ideia',
      criado_em TEXT DEFAULT (datetime('now'))
    )
  `);

  // Cadastros Landing Page (v8.0)
  db.run(`
    CREATE TABLE IF NOT EXISTS cadastros (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT NOT NULL,
      whatsapp TEXT,
      app_poker TEXT,
      origem TEXT DEFAULT 'landing',
      status TEXT DEFAULT 'novo',
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);


  // v10.0 Orquestrador Master - Task Queue
  db.run(`
    CREATE TABLE IF NOT EXISTS tarefas (
      id TEXT PRIMARY KEY,
      tipo TEXT NOT NULL,
      agente TEXT NOT NULL,
      dados TEXT,
      prioridade TEXT DEFAULT 'normal',
      status TEXT DEFAULT 'pendente',
      resultado TEXT,
      erro TEXT,
      tentativas INTEGER DEFAULT 0,
      max_tentativas INTEGER DEFAULT 3,
      deadline TEXT,
      criado_em TEXT DEFAULT (datetime('now')),
      iniciado_em TEXT,
      concluido_em TEXT,
      criado_por TEXT DEFAULT 'master'
    )
  `);

  // v9.0 SaaS Auth - Users & Subscriptions
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT DEFAULT '',
      plan TEXT DEFAULT 'free',
      trial_end TEXT,
      stripe_customer_id TEXT,
      stripe_subscription_id TEXT,
      status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);

  // Migrar schema: adicionar colunas de funil de vendas
  const novasColunas = [
    { nome: "estagio_funil", tipo: "TEXT DEFAULT 'lead'" },
    { nome: "score_interesse", tipo: "INTEGER DEFAULT 0" },
    { nome: "ultimo_contato", tipo: "TEXT" },
    { nome: "notas_funil", tipo: "TEXT" },
    { nome: "clubes_recomendados", tipo: "TEXT" },
    { nome: "atendido_por_agente", tipo: "INTEGER DEFAULT 0" },
    { nome: "canal_origem", tipo: "TEXT DEFAULT 'whatsapp'" },
    { nome: "instagram_id", tipo: "TEXT" },
    { nome: "telegram_id", tipo: "TEXT" },
  ];

  for (const col of novasColunas) {
    try {
      db.run(`ALTER TABLE clientes ADD COLUMN ${col.nome} ${col.tipo}`);
    } catch (e) {
      // Coluna já existe — ignorar
    }
  }

  save();
  console.error("Banco de dados inicializado");

  // Popular personas iniciais (v7.0)
  try { popularPersonasIniciais(); } catch (e) { /* já existem */ }
}

// Save database to disk
function save() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

// Helper: run query and save
function run(sql, params = []) {
  db.run(sql, params);
  save();
}

// Helper: get one row
function get(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  if (stmt.step()) {
    const row = stmt.getAsObject();
    stmt.free();
    return row;
  }
  stmt.free();
  return null;
}

// Helper: get all rows
function all(sql, params = []) {
  const results = [];
  const stmt = db.prepare(sql);
  stmt.bind(params);
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

// ─── CLIENTES ────────────────────────────────────────────

function getCliente(phone) {
  return get("SELECT * FROM clientes WHERE phone = ?", [phone]);
}

const COLUNAS_VALIDAS = new Set([
  "nome", "app_preferido", "modalidade_preferida", "stake_preferido",
  "id_pppoker", "id_pokerbros", "id_upoker", "id_clubgg",
  "status", "notas",
  "estagio_funil", "score_interesse", "ultimo_contato", "notas_funil", "clubes_recomendados",
  "atendido_por_agente", "canal_origem", "instagram_id", "telegram_id",
]);

function upsertCliente(phone, dados = {}) {
  const existing = getCliente(phone);
  if (existing) {
    const fields = [];
    const values = [];
    for (const [key, val] of Object.entries(dados)) {
      if (val !== undefined && val !== null && COLUNAS_VALIDAS.has(key)) {
        fields.push(`${key} = ?`);
        values.push(val);
      }
    }
    if (fields.length > 0) {
      fields.push("atualizado_em = datetime('now')");
      values.push(phone);
      run(`UPDATE clientes SET ${fields.join(", ")} WHERE phone = ?`, values);
    }
    return getCliente(phone);
  } else {
    run(
      `INSERT INTO clientes (phone, nome, app_preferido, modalidade_preferida, stake_preferido) VALUES (?, ?, ?, ?, ?)`,
      [
        phone,
        dados.nome || null,
        dados.app_preferido || null,
        dados.modalidade_preferida || null,
        dados.stake_preferido || null,
      ]
    );
    return getCliente(phone);
  }
}

// ─── CONVERSAS (MEMÓRIA) ─────────────────────────────────

function salvarMensagem(phone, role, content) {
  run("INSERT INTO conversas (phone, role, content) VALUES (?, ?, ?)", [phone, role, content]);
}

function getHistorico(phone, limite = 20) {
  return all(
    "SELECT role, content FROM conversas WHERE phone = ? ORDER BY timestamp DESC LIMIT ?",
    [phone, limite]
  ).reverse();
}

function limparHistoricoAntigo(diasManter = 30) {
  run("DELETE FROM conversas WHERE timestamp < datetime('now', '-' || ? || ' days')", [diasManter]);
}

// ─── APRENDIZADO ─────────────────────────────────────────

function registrarPerguntaNova(phone, pergunta, categoria = "geral") {
  run("INSERT INTO aprendizado (phone, pergunta, categoria) VALUES (?, ?, ?)", [phone, pergunta, categoria]);
}

function getPerguntasNaoResolvidas() {
  return all("SELECT * FROM aprendizado WHERE resolvido = 0 ORDER BY timestamp DESC");
}

function getInsightsAprendizado() {
  return all(`
    SELECT categoria, COUNT(*) as total, 
           GROUP_CONCAT(DISTINCT pergunta) as perguntas
    FROM aprendizado 
    GROUP BY categoria 
    ORDER BY total DESC
  `);
}

// ─── TRANSAÇÕES ──────────────────────────────────────────

function registrarTransacao(phone, tipo, valor, clube) {
  run("INSERT INTO transacoes (phone, tipo, valor, clube) VALUES (?, ?, ?, ?)", [phone, tipo, valor, clube]);
}

function getTransacoesCliente(phone) {
  return all("SELECT * FROM transacoes WHERE phone = ? ORDER BY timestamp DESC LIMIT 10", [phone]);
}

// ─── ESTATÍSTICAS ────────────────────────────────────────

function getEstatisticas() {
  const totalClientes = get("SELECT COUNT(*) as n FROM clientes")?.n || 0;
  const totalConversas = get("SELECT COUNT(*) as n FROM conversas")?.n || 0;
  const totalPerguntas = get("SELECT COUNT(*) as n FROM aprendizado")?.n || 0;
  const clientesHoje = get("SELECT COUNT(DISTINCT phone) as n FROM conversas WHERE date(timestamp) = date('now')")?.n || 0;

  return { totalClientes, totalConversas, totalPerguntas, clientesHoje };
}

// ─── FUNIL DE VENDAS ────────────────────────────────────

function atualizarFunil(phone, dados) {
  const fields = [];
  const values = [];
  for (const [key, val] of Object.entries(dados)) {
    if (val !== undefined && val !== null) {
      fields.push(`${key} = ?`);
      values.push(val);
    }
  }
  if (fields.length > 0) {
    fields.push("atualizado_em = datetime('now')");
    values.push(phone);
    run(`UPDATE clientes SET ${fields.join(", ")} WHERE phone = ?`, values);
  }
}

function getLeadsParaFollowUp(horasInatividade = 24) {
  return all(`
    SELECT * FROM clientes
    WHERE estagio_funil IN ('lead', 'qualificado', 'interessado', 'negociando')
    AND atendido_por_agente = 1
    AND ultimo_contato IS NOT NULL
    AND datetime(ultimo_contato) < datetime('now', '-' || ? || ' hours')
    AND status = 'ativo'
    ORDER BY score_interesse DESC
    LIMIT 20
  `, [horasInatividade]);
}

function getLeadsAtivos() {
  return all(`
    SELECT * FROM clientes
    WHERE atendido_por_agente = 1
    AND estagio_funil NOT IN ('fechado', 'perdido')
    AND status = 'ativo'
    ORDER BY score_interesse DESC, atualizado_em DESC
    LIMIT 20
  `);
}

function getEstatisticasFunil() {
  return all(`
    SELECT estagio_funil, COUNT(*) as total
    FROM clientes
    WHERE estagio_funil IS NOT NULL
    GROUP BY estagio_funil
    ORDER BY total DESC
  `);
}

// ─── CRM MULTICANAL ─────────────────────────────────────

function registrarCanal(phone, canal, idNoCanal) {
  const existing = get(
    "SELECT id FROM canais_cliente WHERE phone = ? AND canal = ?",
    [phone, canal]
  );
  if (!existing) {
    run(
      "INSERT INTO canais_cliente (phone, canal, id_no_canal) VALUES (?, ?, ?)",
      [phone, canal, idNoCanal]
    );
  }
}

function getCanaisCliente(phone) {
  return all("SELECT * FROM canais_cliente WHERE phone = ? AND ativo = 1", [phone]);
}

function getEstatisticasCanais() {
  return all(`
    SELECT canal_origem AS canal, COUNT(*) AS total
    FROM clientes
    WHERE canal_origem IS NOT NULL
    GROUP BY canal_origem
    ORDER BY total DESC
  `);
}

function getAllLeads(limit = 50) {
  return all(`
    SELECT phone, nome, canal_origem, estagio_funil, score_interesse,
           ultimo_contato, atualizado_em, atendido_por_agente
    FROM clientes
    WHERE status = 'ativo'
    ORDER BY atualizado_em DESC
    LIMIT ?
  `, [limit]);
}

// ─── BI / OBSERVADOR (Helpers) ──────────────────────────

function registrarSaldo(phone, valor, clubeId, tipo = 'fechamento', rawMessage = '') {
  run(
    `INSERT INTO saldos_historico (phone, clube_id, valor, tipo, raw_message) VALUES (?, ?, ?, ?, ?)`,
    [phone, clubeId, valor, tipo, rawMessage]
  );
}

function getHistoricoSaldos(phone, limit = 10) {
  return all(
    `SELECT * FROM saldos_historico WHERE phone = ? ORDER BY registrado_em DESC LIMIT ?`,
    [phone, limit]
  );
}

function upsertClube(id, dados) {
  const existing = get("SELECT id FROM clubes WHERE id = ?", [id]);
  if (existing) {
    // Update logic if needed
  } else {
    run(
      `INSERT INTO clubes (id, nome, id_numerico, agencia_id, platform) VALUES (?, ?, ?, ?, ?)`,
      [id, dados.nome, dados.id_numerico, dados.agencia_id, dados.platform]
    );
  }
}

function getClubes() {
  return all("SELECT * FROM clubes");
}

// ─── MENSAGENS OBSERVADAS (v5.0) ─────────────────────────

function salvarMensagemObservada(dados) {
  run(
    `INSERT INTO mensagens_observadas (phone, nome, mensagem, canal, is_group, grupo_nome) VALUES (?, ?, ?, ?, ?, ?)`,
    [dados.phone, dados.nome || null, dados.mensagem, dados.canal || 'whatsapp', dados.is_group ? 1 : 0, dados.grupo_nome || null]
  );
}

function getMensagensObservadas(limit = 50) {
  return all(
    `SELECT * FROM mensagens_observadas ORDER BY timestamp DESC LIMIT ?`,
    [limit]
  );
}

function getMensagensObservadasPorPhone(phone, limit = 50) {
  return all(
    `SELECT * FROM mensagens_observadas WHERE phone = ? ORDER BY timestamp DESC LIMIT ?`,
    [phone, limit]
  );
}

function getResumoObservador24h() {
  const msgsGrupo = all(`
    SELECT grupo_nome, COUNT(*) as total
    FROM mensagens_observadas
    WHERE is_group = 1 AND timestamp > datetime('now', '-24 hours')
    GROUP BY grupo_nome
    ORDER BY total DESC
  `);
  const msgsPrivadas = get(`
    SELECT COUNT(*) as total
    FROM mensagens_observadas
    WHERE is_group = 0 AND timestamp > datetime('now', '-24 hours')
  `);
  const totalMsgs = get(`
    SELECT COUNT(*) as total
    FROM mensagens_observadas
    WHERE timestamp > datetime('now', '-24 hours')
  `);
  return {
    totalMensagens: totalMsgs?.total || 0,
    mensagensPrivadas: msgsPrivadas?.total || 0,
    porGrupo: msgsGrupo,
  };
}

// ─── CALENDÁRIO DE MARKETING (v5.0) ─────────────────────

function salvarItemCalendario(item) {
  run(
    `INSERT INTO calendario_marketing (dia_semana, data, tipo_conteudo, tema, caption, hashtags, imagem_path, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [item.dia_semana, item.data, item.tipo_conteudo, item.tema, item.caption, item.hashtags || '', item.imagem_path || null, item.status || 'pendente']
  );
}

function getCalendarioSemanal() {
  const hoje = new Date();
  const diaSemana = hoje.getDay();
  const segunda = new Date(hoje);
  segunda.setDate(hoje.getDate() - (diaSemana === 0 ? 6 : diaSemana - 1));
  const dataInicio = segunda.toISOString().split('T')[0];
  return all(
    `SELECT * FROM calendario_marketing WHERE data >= ? ORDER BY data ASC LIMIT 7`,
    [dataInicio]
  );
}

function atualizarStatusCalendario(id, status) {
  run(`UPDATE calendario_marketing SET status = ? WHERE id = ?`, [status, id]);
}

function getPostsPendentes() {
  return all(`SELECT * FROM calendario_marketing WHERE status = 'pendente' ORDER BY data ASC`);
}

function getPostById(id) {
  return get(`SELECT * FROM calendario_marketing WHERE id = ?`, [id]);
}

// ─── AGENTE LOGS (v5.2) ──────────────────────────────────

function registrarLogAgente(agente, acao, detalhes = '', canal = '', phone = '') {
  run(
    `INSERT INTO agente_logs (agente, acao, detalhes, canal, phone) VALUES (?, ?, ?, ?, ?)`,
    [agente, acao, detalhes, canal, phone]
  );
}

function getLogsAgente(limit = 50) {
  return all(
    `SELECT * FROM agente_logs ORDER BY timestamp DESC LIMIT ?`,
    [limit]
  );
}

// ─── STATS AVANÇADAS (v5.2) ─────────────────────────────

function getStatsAvancadas() {
  const hoje = new Date().toISOString().split('T')[0];
  const leadsHoje = get(`SELECT COUNT(*) as n FROM clientes WHERE date(criado_em) = date('now')`)?.n || 0;
  const leadsSemana = get(`SELECT COUNT(*) as n FROM clientes WHERE criado_em > datetime('now', '-7 days')`)?.n || 0;
  const leadsMes = get(`SELECT COUNT(*) as n FROM clientes WHERE criado_em > datetime('now', '-30 days')`)?.n || 0;
  const leadsSemanaPrev = get(`SELECT COUNT(*) as n FROM clientes WHERE criado_em > datetime('now', '-14 days') AND criado_em <= datetime('now', '-7 days')`)?.n || 0;

  const msgsHoje = get(`SELECT COUNT(*) as n FROM conversas WHERE date(timestamp) = date('now')`)?.n || 0;
  const msgsSemana = get(`SELECT COUNT(*) as n FROM conversas WHERE timestamp > datetime('now', '-7 days')`)?.n || 0;

  const obsHoje = get(`SELECT COUNT(*) as n FROM mensagens_observadas WHERE date(timestamp) = date('now')`)?.n || 0;

  const totalPosts = get(`SELECT COUNT(*) as n FROM calendario_marketing`)?.n || 0;
  const postsMes = get(`SELECT COUNT(*) as n FROM calendario_marketing WHERE criado_em > datetime('now', '-30 days')`)?.n || 0;

  const conversoesMes = get(`SELECT COUNT(*) as n FROM clientes WHERE estagio_funil = 'convertido' AND atualizado_em > datetime('now', '-30 days')`)?.n || 0;

  const canaisBreakdown = {};
  const canalRows = all(`SELECT canal_origem, COUNT(*) as total FROM clientes WHERE canal_origem IS NOT NULL GROUP BY canal_origem`);
  for (const r of canalRows) canaisBreakdown[r.canal_origem] = r.total;

  const growthPercent = leadsSemanaPrev > 0 ? Math.round(((leadsSemana - leadsSemanaPrev) / leadsSemanaPrev) * 100) : 0;

  // Leads por dia (últimos 7 dias)
  const leadsPorDia = all(`
    SELECT date(criado_em) as dia, COUNT(*) as total
    FROM clientes
    WHERE criado_em > datetime('now', '-7 days')
    GROUP BY date(criado_em)
    ORDER BY dia ASC
  `);

  return {
    leads_hoje: leadsHoje,
    leads_semana: leadsSemana,
    leads_mes: leadsMes,
    mensagens_hoje: msgsHoje + obsHoje,
    mensagens_semana: msgsSemana,
    posts_total: totalPosts,
    posts_mes: postsMes,
    conversoes_mes: conversoesMes,
    canais_breakdown: canaisBreakdown,
    growth_percent: growthPercent,
    leads_por_dia: leadsPorDia,
  };
}

function getMensagensComFiltros(canal, limit = 50, desde = null) {
  let sql = `SELECT * FROM mensagens_observadas WHERE 1=1`;
  const params = [];
  if (canal && canal !== 'todos') {
    sql += ` AND canal = ?`;
    params.push(canal);
  }
  if (desde) {
    sql += ` AND timestamp >= ?`;
    params.push(desde);
  }
  sql += ` ORDER BY timestamp DESC LIMIT ?`;
  params.push(limit);

  const msgs = all(sql, params);

  // Also include conversas (agent-handled messages)
  let sqlConv = `SELECT phone, role, content, timestamp, 'whatsapp' as canal, 0 as is_group FROM conversas WHERE 1=1`;
  const paramsConv = [];
  if (desde) {
    sqlConv += ` AND timestamp >= ?`;
    paramsConv.push(desde);
  }
  sqlConv += ` ORDER BY timestamp DESC LIMIT ?`;
  paramsConv.push(limit);
  const convs = all(sqlConv, paramsConv);

  // Merge and sort
  const allMsgs = [
    ...msgs.map(m => ({ ...m, source: 'observada' })),
    ...convs.map(c => ({
      id: c.rowid,
      phone: c.phone,
      nome: null,
      mensagem: c.content,
      canal: c.canal || 'whatsapp',
      is_group: c.is_group || 0,
      grupo_nome: null,
      timestamp: c.timestamp,
      source: c.role === 'user' ? 'user' : 'agent',
    })),
  ].sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || '')).slice(0, limit);

  // Canal counts
  const canaisCounts = {};
  for (const m of allMsgs) {
    canaisCounts[m.canal] = (canaisCounts[m.canal] || 0) + 1;
  }

  return { mensagens: allMsgs, total: allMsgs.length, canais: canaisCounts };
}

function getCalendarioSemanalFormatado() {
  const hoje = new Date();
  const diaSemana = hoje.getDay();
  const segunda = new Date(hoje);
  segunda.setDate(hoje.getDate() - (diaSemana === 0 ? 6 : diaSemana - 1));
  const domingo = new Date(segunda);
  domingo.setDate(segunda.getDate() + 6);

  const dataInicio = segunda.toISOString().split('T')[0];
  const dataFim = domingo.toISOString().split('T')[0];

  const posts = all(
    `SELECT * FROM calendario_marketing WHERE data >= ? AND data <= ? ORDER BY data ASC, dia_semana ASC`,
    [dataInicio, dataFim]
  );

  // Group by day
  const diasMap = {};
  for (let d = 0; d < 7; d++) {
    const dt = new Date(segunda);
    dt.setDate(segunda.getDate() + d);
    const key = dt.toISOString().split('T')[0];
    diasMap[key] = [];
  }
  for (const p of posts) {
    if (diasMap[p.data]) diasMap[p.data].push(p);
    else diasMap[p.data] = [p];
  }

  const dias = Object.entries(diasMap).map(([data, posts]) => ({ data, posts }));

  // Week number
  const oneJan = new Date(hoje.getFullYear(), 0, 1);
  const weekNum = Math.ceil(((hoje - oneJan) / 86400000 + oneJan.getDay() + 1) / 7);

  return {
    semana: `${hoje.getFullYear()}-W${String(weekNum).padStart(2, '0')}`,
    inicio: dataInicio,
    fim: dataFim,
    dias,
    total_posts: posts.length,
  };
}

function getNotifications() {
  const unreadMsgs = get(`SELECT COUNT(*) as n FROM mensagens_observadas WHERE processada = 0 AND timestamp > datetime('now', '-24 hours')`)?.n || 0;
  const newLeads = get(`SELECT COUNT(*) as n FROM clientes WHERE criado_em > datetime('now', '-24 hours')`)?.n || 0;
  const pendingPosts = get(`SELECT COUNT(*) as n FROM calendario_marketing WHERE status = 'pendente'`)?.n || 0;
  const handoffs = get(`SELECT COUNT(*) as n FROM clientes WHERE notas_funil LIKE '%aguardando_humano%'`)?.n || 0;
  const unreadNotifs = get(`SELECT COUNT(*) as n FROM notificacoes WHERE lida = 0`)?.n || 0;
  return { unread_messages: unreadMsgs, new_leads: newLeads, pending_posts: pendingPosts, handoffs_pendentes: handoffs, unread_notifications: unreadNotifs };
}

// ─── FOLLOW-UPS (v5.3) ──────────────────────────────────

function registrarFollowUp(phone, mensagem, tipo = 'automatico') {
  run(`INSERT INTO follow_ups (phone, mensagem, tipo) VALUES (?, ?, ?)`, [phone, mensagem, tipo]);
}

function getFollowUpCount(phone) {
  return get(`SELECT COUNT(*) as n FROM follow_ups WHERE phone = ?`, [phone])?.n || 0;
}

function getFollowUpsRecentes(limit = 20) {
  return all(`SELECT f.*, c.nome FROM follow_ups f LEFT JOIN clientes c ON f.phone = c.phone ORDER BY f.timestamp DESC LIMIT ?`, [limit]);
}

// ─── NOTIFICACOES (v5.3) ────────────────────────────────

function criarNotificacao(tipo, titulo, mensagem = '', canal = '', leadPhone = '') {
  run(
    `INSERT INTO notificacoes (tipo, titulo, mensagem, canal, lead_phone) VALUES (?, ?, ?, ?, ?)`,
    [tipo, titulo, mensagem, canal, leadPhone]
  );
}

function getNotificacoesNaoLidas(limit = 20) {
  return all(`SELECT * FROM notificacoes WHERE lida = 0 ORDER BY timestamp DESC LIMIT ?`, [limit]);
}

function marcarNotificacaoLida(id) {
  run(`UPDATE notificacoes SET lida = 1 WHERE id = ?`, [id]);
}

function marcarTodasNotificacoesLidas() {
  run(`UPDATE notificacoes SET lida = 1 WHERE lida = 0`);
}

// ─── ANALYTICS (v5.3) ───────────────────────────────────

function getMensagensPorHora() {
  return all(`
    SELECT CAST(strftime('%H', timestamp) AS INTEGER) as hora, COUNT(*) as total
    FROM conversas
    WHERE timestamp > datetime('now', '-7 days')
    GROUP BY hora ORDER BY hora
  `);
}

function getLeadsPorDiaSemana() {
  return all(`
    SELECT CAST(strftime('%w', criado_em) AS INTEGER) as dia, COUNT(*) as total
    FROM clientes
    WHERE criado_em > datetime('now', '-30 days')
    GROUP BY dia ORDER BY dia
  `);
}

function getPerformanceCanal() {
  const canais = ['whatsapp', 'telegram', 'instagram'];
  return canais.map(canal => {
    const leads = get(`SELECT COUNT(*) as n FROM clientes WHERE canal_origem = ?`, [canal])?.n || 0;
    const msgs = get(`SELECT COUNT(*) as n FROM conversas c JOIN clientes cl ON c.phone = cl.phone WHERE cl.canal_origem = ?`, [canal])?.n || 0;
    const convertidos = get(`SELECT COUNT(*) as n FROM clientes WHERE canal_origem = ? AND estagio_funil = 'fechado'`, [canal])?.n || 0;
    return { canal, leads, mensagens: msgs, convertidos, taxa_conversao: leads > 0 ? Math.round((convertidos / leads) * 100) : 0 };
  });
}

function getClubesPopulares() {
  return all(`
    SELECT clubes_recomendados as clube, COUNT(*) as total
    FROM clientes
    WHERE clubes_recomendados IS NOT NULL AND clubes_recomendados != ''
    GROUP BY clubes_recomendados
    ORDER BY total DESC LIMIT 10
  `);
}

function getContatosAtivos24h() {
  return all(`
    SELECT phone, nome, canal, MAX(timestamp) as ultimo_msg, COUNT(*) as total_msgs
    FROM mensagens_observadas
    WHERE timestamp > datetime('now', '-24 hours')
    GROUP BY phone
    ORDER BY ultimo_msg DESC
  `);
}

// ─── FILA DE APROVAÇÃO (v6.0 Master Agent) ──────────────

function criarAprovacao(tipo, descricao, dados = '{}', prioridade = 'normal') {
  run(
    `INSERT INTO fila_aprovacao (tipo, descricao, dados, prioridade) VALUES (?, ?, ?, ?)`,
    [tipo, descricao, typeof dados === 'string' ? dados : JSON.stringify(dados), prioridade]
  );
  const last = get(`SELECT id FROM fila_aprovacao ORDER BY id DESC LIMIT 1`);
  return last ? last.id : null;
}

function getAprovacoesPendentes(limit = 20) {
  return all(
    `SELECT * FROM fila_aprovacao WHERE status = 'pendente' ORDER BY
      CASE prioridade WHEN 'urgente' THEN 0 WHEN 'alta' THEN 1 WHEN 'normal' THEN 2 WHEN 'baixa' THEN 3 END,
      criado_em ASC LIMIT ?`,
    [limit]
  );
}

function aprovarAcao(id, resposta = '') {
  run(
    `UPDATE fila_aprovacao SET status = 'aprovado', respondido_em = datetime('now'), resposta_admin = ? WHERE id = ?`,
    [resposta, id]
  );
}

function rejeitarAcao(id, resposta = '') {
  run(
    `UPDATE fila_aprovacao SET status = 'rejeitado', respondido_em = datetime('now'), resposta_admin = ? WHERE id = ?`,
    [resposta, id]
  );
}

function marcarExecutada(id) {
  run(`UPDATE fila_aprovacao SET executado = 1 WHERE id = ?`, [id]);
}

function expirarAcoesAntigas(horas = 24) {
  run(
    `UPDATE fila_aprovacao SET status = 'expirado' WHERE status = 'pendente' AND criado_em < datetime('now', '-' || ? || ' hours')`,
    [horas]
  );
}

function getUltimaAprovacaoPendente() {
  return get(`SELECT * FROM fila_aprovacao WHERE status = 'pendente' ORDER BY id DESC LIMIT 1`);
}

function getAprovacaoById(id) {
  return get(`SELECT * FROM fila_aprovacao WHERE id = ?`, [id]);
}

// ─── INSTRUÇÕES PERSONALIZADAS (v6.1 Dashboard Interativo) ────────

function getInstrucoes(agente = null) {
  if (agente) {
    return all(`SELECT * FROM instrucoes_agente WHERE ativo = 1 AND agente = ? ORDER BY criado_em ASC`, [agente]);
  }
  return all(`SELECT * FROM instrucoes_agente WHERE ativo = 1 ORDER BY agente ASC, criado_em ASC`);
}

function addInstrucao(agente, tipo, conteudo) {
  run(
    `INSERT INTO instrucoes_agente (agente, tipo, conteudo) VALUES (?, ?, ?)`,
    [agente, tipo || 'instrucao', conteudo]
  );
}

function removeInstrucao(id) {
  run(`UPDATE instrucoes_agente SET ativo = 0 WHERE id = ?`, [id]);
}

// ─── MARKETING IDEIAS v7.0 ──────────────────────────────

function getIdeias(filtro = {}) {
  let sql = `SELECT * FROM marketing_ideias WHERE 1=1`;
  const params = [];
  if (filtro.status) { sql += ` AND status = ?`; params.push(filtro.status); }
  if (filtro.tipo) { sql += ` AND tipo = ?`; params.push(filtro.tipo); }
  if (filtro.categoria) { sql += ` AND categoria = ?`; params.push(filtro.categoria); }
  if (filtro.prioridade) { sql += ` AND prioridade >= ?`; params.push(parseInt(filtro.prioridade)); }
  if (filtro.plataforma) { sql += ` AND plataforma = ?`; params.push(filtro.plataforma); }
  sql += ` ORDER BY prioridade DESC, data_criacao DESC`;
  if (filtro.limit) { sql += ` LIMIT ?`; params.push(parseInt(filtro.limit)); }
  return all(sql, params);
}

function getIdeiaById(id) {
  return get(`SELECT * FROM marketing_ideias WHERE id = ?`, [id]);
}

function addIdeia(dados) {
  run(
    `INSERT INTO marketing_ideias (titulo, descricao, tipo, categoria, prioridade, status, plataforma, notas, data_planejada, campanha_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [dados.titulo, dados.descricao || null, dados.tipo || 'post', dados.categoria || 'geral', dados.prioridade || 5, dados.status || 'ideia', dados.plataforma || 'instagram', dados.notas || null, dados.data_planejada || null, dados.campanha_id || null]
  );
  return get(`SELECT * FROM marketing_ideias ORDER BY id DESC LIMIT 1`);
}

function updateIdeia(id, dados) {
  const fields = [];
  const values = [];
  const allowed = ['titulo', 'descricao', 'tipo', 'categoria', 'prioridade', 'status', 'plataforma', 'notas', 'sugestao_ia', 'data_planejada', 'data_publicacao', 'metricas_alcance', 'metricas_engajamento', 'metricas_cliques', 'metricas_conversoes', 'custo', 'roi', 'campanha_id'];
  for (const [key, val] of Object.entries(dados)) {
    if (allowed.includes(key) && val !== undefined) {
      fields.push(`${key} = ?`);
      values.push(val);
    }
  }
  if (fields.length > 0) {
    values.push(id);
    run(`UPDATE marketing_ideias SET ${fields.join(', ')} WHERE id = ?`, values);
  }
}

function deleteIdeia(id) {
  run(`DELETE FROM marketing_ideias WHERE id = ?`, [id]);
}

function getIdeiasStats() {
  const porStatus = all(`SELECT status, COUNT(*) as total FROM marketing_ideias GROUP BY status ORDER BY total DESC`);
  const porTipo = all(`SELECT tipo, COUNT(*) as total FROM marketing_ideias GROUP BY tipo ORDER BY total DESC`);
  const porCategoria = all(`SELECT categoria, COUNT(*) as total FROM marketing_ideias GROUP BY categoria ORDER BY total DESC`);
  const total = get(`SELECT COUNT(*) as n FROM marketing_ideias`)?.n || 0;
  return { total, porStatus, porTipo, porCategoria };
}

// ─── MARKETING CAMPANHAS v7.0 ──────────────────────────

function getCampanhas(filtro = {}) {
  let sql = `SELECT * FROM marketing_campanhas WHERE 1=1`;
  const params = [];
  if (filtro.status) { sql += ` AND status = ?`; params.push(filtro.status); }
  sql += ` ORDER BY criado_em DESC`;
  return all(sql, params);
}

function getCampanhaById(id) {
  return get(`SELECT * FROM marketing_campanhas WHERE id = ?`, [id]);
}

function addCampanha(dados) {
  run(
    `INSERT INTO marketing_campanhas (nome, objetivo, descricao, orcamento, data_inicio, data_fim, status) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [dados.nome, dados.objetivo || null, dados.descricao || null, dados.orcamento || 0, dados.data_inicio || null, dados.data_fim || null, dados.status || 'planejada']
  );
  return get(`SELECT * FROM marketing_campanhas ORDER BY id DESC LIMIT 1`);
}

function updateCampanha(id, dados) {
  const fields = [];
  const values = [];
  const allowed = ['nome', 'objetivo', 'descricao', 'orcamento', 'orcamento_gasto', 'data_inicio', 'data_fim', 'status', 'resultados', 'notas_ia'];
  for (const [key, val] of Object.entries(dados)) {
    if (allowed.includes(key) && val !== undefined) {
      fields.push(`${key} = ?`);
      values.push(val);
    }
  }
  if (fields.length > 0) {
    values.push(id);
    run(`UPDATE marketing_campanhas SET ${fields.join(', ')} WHERE id = ?`, values);
  }
}

// ─── MARKETING PERSONAS v7.0 ──────────────────────────

function getPersonas() {
  return all(`SELECT * FROM marketing_personas WHERE ativo = 1 ORDER BY criado_em ASC`);
}

function getPersonaById(id) {
  return get(`SELECT * FROM marketing_personas WHERE id = ?`, [id]);
}

function addPersona(dados) {
  run(
    `INSERT INTO marketing_personas (nome, descricao, faixa_etaria, apps_preferidos, nivel_jogo, stake_medio, dores, desejos, onde_encontrar, mensagem_chave) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [dados.nome, dados.descricao || null, dados.faixa_etaria || null, dados.apps_preferidos || null, dados.nivel_jogo || null, dados.stake_medio || null, dados.dores || null, dados.desejos || null, dados.onde_encontrar || null, dados.mensagem_chave || null]
  );
  return get(`SELECT * FROM marketing_personas ORDER BY id DESC LIMIT 1`);
}

function updatePersona(id, dados) {
  const fields = [];
  const values = [];
  const allowed = ['nome', 'descricao', 'faixa_etaria', 'apps_preferidos', 'nivel_jogo', 'stake_medio', 'dores', 'desejos', 'onde_encontrar', 'mensagem_chave', 'ativo'];
  for (const [key, val] of Object.entries(dados)) {
    if (allowed.includes(key) && val !== undefined) {
      fields.push(`${key} = ?`);
      values.push(val);
    }
  }
  if (fields.length > 0) {
    values.push(id);
    run(`UPDATE marketing_personas SET ${fields.join(', ')} WHERE id = ?`, values);
  }
}

// ─── MARKETING CONCORRENTES v7.0 ──────────────────────

function getConcorrentes() {
  return all(`SELECT * FROM marketing_concorrentes ORDER BY criado_em DESC`);
}

function getConcorrenteById(id) {
  return get(`SELECT * FROM marketing_concorrentes WHERE id = ?`, [id]);
}

function addConcorrente(dados) {
  run(
    `INSERT INTO marketing_concorrentes (nome, tipo, instagram, telegram, website, pontos_fortes, pontos_fracos, estrategia, diferencial_nosso, notas) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [dados.nome, dados.tipo || 'agencia', dados.instagram || null, dados.telegram || null, dados.website || null, dados.pontos_fortes || null, dados.pontos_fracos || null, dados.estrategia || null, dados.diferencial_nosso || null, dados.notas || null]
  );
  return get(`SELECT * FROM marketing_concorrentes ORDER BY id DESC LIMIT 1`);
}

function updateConcorrente(id, dados) {
  const fields = [];
  const values = [];
  const allowed = ['nome', 'tipo', 'instagram', 'telegram', 'website', 'pontos_fortes', 'pontos_fracos', 'estrategia', 'diferencial_nosso', 'notas', 'ultima_analise'];
  for (const [key, val] of Object.entries(dados)) {
    if (allowed.includes(key) && val !== undefined) {
      fields.push(`${key} = ?`);
      values.push(val);
    }
  }
  if (fields.length > 0) {
    values.push(id);
    run(`UPDATE marketing_concorrentes SET ${fields.join(', ')} WHERE id = ?`, values);
  }
}

// ─── MARKETING PLANEJAMENTO v7.0 ──────────────────────

function getPlanejamento(filtro = {}) {
  let sql = `SELECT * FROM marketing_planejamento WHERE 1=1`;
  const params = [];
  if (filtro.semana) { sql += ` AND semana = ?`; params.push(filtro.semana); }
  if (filtro.mes) { sql += ` AND mes = ?`; params.push(filtro.mes); }
  sql += ` ORDER BY criado_em DESC`;
  return all(sql, params);
}

function addPlanejamento(dados) {
  run(
    `INSERT INTO marketing_planejamento (semana, mes, objetivo_semana, posts_planejados, orcamento_semana, analise_ia) VALUES (?, ?, ?, ?, ?, ?)`,
    [dados.semana || null, dados.mes || null, dados.objetivo_semana || null, dados.posts_planejados || 0, dados.orcamento_semana || 0, dados.analise_ia || null]
  );
  return get(`SELECT * FROM marketing_planejamento ORDER BY id DESC LIMIT 1`);
}

function updatePlanejamento(id, dados) {
  const fields = [];
  const values = [];
  const allowed = ['semana', 'mes', 'objetivo_semana', 'posts_planejados', 'posts_publicados', 'orcamento_semana', 'resultados', 'analise_ia'];
  for (const [key, val] of Object.entries(dados)) {
    if (allowed.includes(key) && val !== undefined) {
      fields.push(`${key} = ?`);
      values.push(val);
    }
  }
  if (fields.length > 0) {
    values.push(id);
    run(`UPDATE marketing_planejamento SET ${fields.join(', ')} WHERE id = ?`, values);
  }
}

// ─── MARKETING TRÁFEGO v7.0 ──────────────────────────

function getTrafego(filtro = {}) {
  let sql = `SELECT * FROM marketing_trafego WHERE 1=1`;
  const params = [];
  if (filtro.plataforma) { sql += ` AND plataforma = ?`; params.push(filtro.plataforma); }
  if (filtro.status) { sql += ` AND status = ?`; params.push(filtro.status); }
  sql += ` ORDER BY criado_em DESC`;
  return all(sql, params);
}

function getTrafegoById(id) {
  return get(`SELECT * FROM marketing_trafego WHERE id = ?`, [id]);
}

function addTrafego(dados) {
  run(
    `INSERT INTO marketing_trafego (plataforma, tipo_campanha, publico_alvo, copy, criativo, orcamento_diario, status) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [dados.plataforma, dados.tipo_campanha || null, dados.publico_alvo || null, dados.copy || null, dados.criativo || null, dados.orcamento_diario || 0, dados.status || 'ideia']
  );
  return get(`SELECT * FROM marketing_trafego ORDER BY id DESC LIMIT 1`);
}

function updateTrafego(id, dados) {
  const fields = [];
  const values = [];
  const allowed = ['plataforma', 'tipo_campanha', 'publico_alvo', 'copy', 'criativo', 'orcamento_diario', 'resultado_cpa', 'resultado_ctr', 'resultado_roas', 'aprendizados', 'status'];
  for (const [key, val] of Object.entries(dados)) {
    if (allowed.includes(key) && val !== undefined) {
      fields.push(`${key} = ?`);
      values.push(val);
    }
  }
  if (fields.length > 0) {
    values.push(id);
    run(`UPDATE marketing_trafego SET ${fields.join(', ')} WHERE id = ?`, values);
  }
}

// ─── POPULAR PERSONAS INICIAIS v7.0 ──────────────────

function popularPersonasIniciais() {
  const count = get(`SELECT COUNT(*) as n FROM marketing_personas`)?.n || 0;
  if (count > 0) return; // Já tem personas

  const personas = [
    {
      nome: 'Jogador Recreativo',
      descricao: 'Joga poker por diversão e lazer. Não se preocupa muito com estratégia avançada, quer se divertir com amigos ou em mesas casuais.',
      faixa_etaria: '25-45',
      apps_preferidos: 'PPPoker, PokerBros',
      nivel_jogo: 'iniciante',
      stake_medio: 'NL2-NL5',
      dores: 'Medo de perder dinheiro, não sabe escolher clube seguro, preocupado com golpes e segurança',
      desejos: 'Diversão, clubes com jogadores do mesmo nível, saques rápidos, ambiente seguro',
      onde_encontrar: 'Instagram, YouTube, grupos de WhatsApp de poker recreativo',
      mensagem_chave: 'Jogue com segurança e diversão! Clubes verificados com rakeback que coloca dinheiro de volta no seu bolso.'
    },
    {
      nome: 'Grinder Intermediário',
      descricao: 'Leva o poker a sério como fonte de renda complementar. Estuda o jogo, usa HUD, busca maximizar lucro.',
      faixa_etaria: '22-35',
      apps_preferidos: 'PPPoker, ClubGG, PokerBros',
      nivel_jogo: 'intermediario',
      stake_medio: 'NL10-NL25',
      dores: 'Rakeback baixo na agência atual, poucas mesas no horário dele, falta de análise de mesa, demora nos pagamentos',
      desejos: 'Rakeback máximo, muitas mesas ativas, pagamento semanal pontual, suporte rápido para resolver problemas',
      onde_encontrar: 'Telegram, fóruns de poker (2+2), Twitch, Instagram de poker',
      mensagem_chave: 'Maximize seu lucro com até 80% de rakeback pago toda segunda-feira. Mais mesas, mais ação, mais dinheiro.'
    },
    {
      nome: 'Jogador de Torneio',
      descricao: 'Prefere MTTs e SNG a cash game. Busca torneios com bom overlay e garantidos altos.',
      faixa_etaria: '20-40',
      apps_preferidos: 'ClubGG, PPPoker, Suprema Poker',
      nivel_jogo: 'intermediario',
      stake_medio: 'Buy-in $5-$50',
      dores: 'Poucos torneios disponíveis, overlay inexistente, calendário confuso, falta de informação sobre garantidos',
      desejos: 'Calendário organizado de torneios, overlays, satellites para eventos maiores, comunidade de MTT players',
      onde_encontrar: 'Telegram, Twitter/X poker, Twitch streamers de MTT',
      mensagem_chave: 'Os melhores torneios com garantidos reais. Calendário semanal de MTTs nos maiores clubes.'
    },
    {
      nome: 'Jogador Migrador',
      descricao: 'Já joga em outra agência ou direto no clube. Está insatisfeito e comparando opções de rakeback e suporte.',
      faixa_etaria: '23-40',
      apps_preferidos: 'PPPoker, PokerBros, UPoker, ClubGG',
      nivel_jogo: 'avancado',
      stake_medio: 'NL25-NL50+',
      dores: 'Rakeback baixo, suporte ruim, demora no pagamento, falta de transparência, poucos clubes disponíveis',
      desejos: 'Rakeback mais alto, pagamento rápido e pontual, suporte 24h, variedade de clubes e apps',
      onde_encontrar: 'Telegram, Instagram, indicação de amigos, busca Google por "melhor agência poker"',
      mensagem_chave: 'Troque para quem valoriza seu jogo. Rakeback de até 80%, pago toda segunda, com suporte 24h. Sem burocracia.'
    }
  ];

  for (const p of personas) {
    run(
      `INSERT INTO marketing_personas (nome, descricao, faixa_etaria, apps_preferidos, nivel_jogo, stake_medio, dores, desejos, onde_encontrar, mensagem_chave) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [p.nome, p.descricao, p.faixa_etaria, p.apps_preferidos, p.nivel_jogo, p.stake_medio, p.dores, p.desejos, p.onde_encontrar, p.mensagem_chave]
    );
  }
  console.error('[MARKETING] 4 personas iniciais populadas');
}

// ═══════════════════════════════════════════════════════
// CADASTROS LANDING PAGE (v8.0)
// ═══════════════════════════════════════════════════════

function addCadastro(dados) {
  run(
    `INSERT INTO cadastros (nome, email, whatsapp, app_poker, origem) VALUES (?, ?, ?, ?, ?)`,
    [dados.nome, dados.email, dados.whatsapp || null, dados.app_poker || null, dados.origem || 'landing']
  );
  const result = get(`SELECT * FROM cadastros WHERE email = ? ORDER BY id DESC LIMIT 1`, [dados.email]);
  return result;
}

function getCadastros(filtro = {}) {
  let sql = `SELECT * FROM cadastros WHERE 1=1`;
  const params = [];
  if (filtro.status) { sql += ` AND status = ?`; params.push(filtro.status); }
  if (filtro.app_poker) { sql += ` AND app_poker = ?`; params.push(filtro.app_poker); }
  sql += ` ORDER BY created_at DESC`;
  if (filtro.limit) { sql += ` LIMIT ?`; params.push(filtro.limit); }
  return all(sql, params);
}

function getCadastroByEmail(email) {
  return get(`SELECT * FROM cadastros WHERE email = ?`, [email]);
}

module.exports = {
  run, all, get,
  init,
  getCliente,
  upsertCliente,
  salvarMensagem,
  getHistorico,
  limparHistoricoAntigo,
  registrarPerguntaNova,
  getPerguntasNaoResolvidas,
  getInsightsAprendizado,
  registrarTransacao,
  getTransacoesCliente,
  getEstatisticas,
  atualizarFunil,
  getLeadsParaFollowUp,
  getLeadsAtivos,
  getEstatisticasFunil,
  // CRM Multicanal
  registrarCanal,
  getCanaisCliente,
  getEstatisticasCanais,
  getAllLeads,
  // BI Exports
  registrarSaldo,
  getHistoricoSaldos,
  upsertClube,
  getClubes,
  // Mensagens Observadas (v5.0)
  salvarMensagemObservada,
  getMensagensObservadas,
  getMensagensObservadasPorPhone,
  getResumoObservador24h,
  // Calendário Marketing (v5.0)
  salvarItemCalendario,
  getCalendarioSemanal,
  atualizarStatusCalendario,
  getPostsPendentes,
  getPostById,
  // v5.2 Dashboard
  registrarLogAgente,
  getLogsAgente,
  getStatsAvancadas,
  getMensagensComFiltros,
  getCalendarioSemanalFormatado,
  getNotifications,
  getContatosAtivos24h,
  // v5.3 Follow-ups
  registrarFollowUp,
  getFollowUpCount,
  getFollowUpsRecentes,
  // v5.3 Notificacoes
  criarNotificacao,
  getNotificacoesNaoLidas,
  marcarNotificacaoLida,
  marcarTodasNotificacoesLidas,
  // v5.3 Analytics
  getMensagensPorHora,
  getLeadsPorDiaSemana,
  getPerformanceCanal,
  getClubesPopulares,
  // v6.0 Master Agent - Fila de Aprovação
  criarAprovacao,
  getAprovacoesPendentes,
  aprovarAcao,
  rejeitarAcao,
  marcarExecutada,
  expirarAcoesAntigas,
  getUltimaAprovacaoPendente,
  getAprovacaoById,
  // v6.1 Instruções Personalizadas
  getInstrucoes,
  addInstrucao,
  removeInstrucao,
  // v7.0 Marketing Especialista
  getIdeias,
  getIdeiaById,
  addIdeia,
  updateIdeia,
  deleteIdeia,
  getIdeiasStats,
  getCampanhas,
  getCampanhaById,
  addCampanha,
  updateCampanha,
  getConcorrentes,
  getConcorrenteById,
  addConcorrente,
  updateConcorrente,
  getPersonas,
  getPersonaById,
  addPersona,
  updatePersona,
  getPlanejamento,
  addPlanejamento,
  updatePlanejamento,
  getTrafego,
  getTrafegoById,
  addTrafego,
  updateTrafego,
  popularPersonasIniciais,
  // v8.0 Cadastros Landing
  addCadastro,
  getCadastros,
  getCadastroByEmail,
};
