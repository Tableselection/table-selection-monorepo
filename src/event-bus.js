// ═══════════════════════════════════════════════════════
// EVENT BUS v6.0 — Barramento de eventos do sistema
// Singleton: coordena comunicacao entre agentes
// ═══════════════════════════════════════════════════════

const EventEmitter = require('events');

class AgentEventBus extends EventEmitter {
  constructor() {
    super();
    this.logs = [];
    this.maxLogs = 500;
    this.setMaxListeners(50);
  }

  /**
   * Emitir evento com logging automatico
   * @param {string} evento - Nome do evento (ex: 'lead.novo', 'agente.erro')
   * @param {object} dados - Dados do evento
   */
  emitir(evento, dados) {
    try {
      const entry = {
        evento,
        dados: dados || {},
        timestamp: new Date().toISOString(),
      };

      this.logs.push(entry);
      if (this.logs.length > this.maxLogs) {
        this.logs.shift();
      }

      console.log(
        '[EVENT] ' + evento,
        typeof dados === 'object'
          ? JSON.stringify(dados).substring(0, 120)
          : dados
      );

      this.emit(evento, dados);
    } catch (err) {
      console.error('[EVENT-BUS] Emit error:', err.message);
    }
  }

  /**
   * Obter ultimos N eventos do log
   * @param {number} limit - Quantidade de eventos
   * @returns {Array} Eventos mais recentes
   */
  obterLogs(limit) {
    const n = limit || 50;
    return this.logs.slice(-n).reverse();
  }

  /**
   * Obter eventos filtrados por tipo/prefixo
   * @param {string} tipo - Prefixo do evento (ex: 'lead', 'post', 'agente')
   * @param {number} limit - Quantidade maxima
   * @returns {Array} Eventos filtrados
   */
  obterLogsPorTipo(tipo, limit) {
    const n = limit || 20;
    return this.logs
      .filter(function (e) {
        return e.evento.startsWith(tipo);
      })
      .slice(-n)
      .reverse();
  }
}

// Singleton
const eventBus = new AgentEventBus();

module.exports = eventBus;
