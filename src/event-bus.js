// ===================================================
// EVENT BUS — Barramento de eventos do sistema
// Singleton: coordena comunicacao entre agentes
// Table Selection Mobile
// ===================================================

var EventEmitter = require('events');

function AgentEventBus() {
  EventEmitter.call(this);
  this.logs = [];
  this.maxLogs = 500;
  this.setMaxListeners(50);
}

AgentEventBus.prototype = Object.create(EventEmitter.prototype);
AgentEventBus.prototype.constructor = AgentEventBus;

AgentEventBus.prototype.emitir = function (evento, dados) {
  try {
    var entry = {
      evento: evento,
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
};

AgentEventBus.prototype.obterLogs = function (limit) {
  var n = limit || 50;
  return this.logs.slice(-n).reverse();
};

AgentEventBus.prototype.obterLogsPorTipo = function (tipo, limit) {
  var n = limit || 20;
  return this.logs
    .filter(function (e) {
      return e.evento.startsWith(tipo);
    })
    .slice(-n)
    .reverse();
};

var eventBus = new AgentEventBus();

module.exports = eventBus;
