const EventEmitter = require("events");

// ═══════════════════════════════════════════════════════════
// EVENT BUS v6.0 — Barramento de eventos do sistema
// Singleton: coordena comunicação entre agentes
// ═══════════════════════════════════════════════════════════

class AgentEventBus extends EventEmitter {
  constructor() {
    super();
    this.logs = [];
    this.maxLogs = 500;
    this.setMaxListeners(50);
  }

  /**
   * Emitir evento com logging automático
   * @param {string} evento - Nome do evento (ex: 'lead.novo', 'agente.erro')
   * @param {object} dados - Dados do evento
   */
  emitir(evento, dados = {}) {
    const entry = {
      evento,
      dados,
      timestamp: new Date().toISOString(),
    };

    // Guardar no log circular
    this.logs.push(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    console.log(`📡 [EVENT] ${evento}`, typeof dados === 'object' ? JSON.stringify(dados).substring(0, 120) : dados);

    // Emitir para listeners
    this.emit(evento, dados);
  }

  /**
   * Obter últimos N eventos do log
   * @param {number} limit - Quantidade de eventos
   * @returns {Array} Eventos mais recentes
   */
  obterLogs(limit = 50) {
    return this.logs.slice(-limit).reverse();
  }

  /**
   * Obter eventos filtrados por tipo/prefixo
   * @param {string} tipo - Prefixo do evento (ex: 'lead', 'post', 'agente')
   * @param {number} limit - Quantidade máxima
   * @returns {Array} Eventos filtrados
   */
  obterLogsPorTipo(tipo, limit = 20) {
    return this.logs
      .filter(e => e.evento.startsWith(tipo))
      .slice(-limit)
      .reverse();
  }
}

// ─── EVENTOS DO SISTEMA ──────────────────────────────────
// Referência dos eventos disponíveis:
//
// lead.novo          - Novo lead criado
// lead.qualificado   - Lead avançou no funil
// lead.convertido    - Lead fechou
// lead.perdido       - Lead perdido
//
// mensagem.urgente   - Mensagem urgente detectada
// mensagem.concorrente - Menção a concorrente
//
// post.gerado        - Post de marketing gerado
// post.aprovado      - Post aprovado pelo admin
// post.publicado     - Post publicado
//
// agente.erro        - Erro em algum agente
// sistema.alerta     - Alerta do sistema
//
// followup.enviado   - Follow-up enviado a lead
// handoff.humano     - Escalação para humano
//
// master.analise     - Master fez análise
// master.acao        - Master executou ação
// master.relatorio   - Master gerou relatório
// ──────────────────────────────────────────────────────────

// Singleton
const eventBus = new AgentEventBus();

module.exports = eventBus;
