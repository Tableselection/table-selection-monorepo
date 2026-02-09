import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  ArrowLeft,
  Terminal,
  Bot,
  ScrollText,
  Send,
  Loader2,
  Circle,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  Eye,
  MessageSquare,
  Headphones,
  Activity,
  ChevronRight,
} from 'lucide-react';
import api from '../services/api';

const TABS = [
  { id: 'comando', label: 'Comando', icon: <Terminal size={16} /> },
  { id: 'agentes', label: 'Agentes', icon: <Bot size={16} /> },
  { id: 'logs', label: 'Logs', icon: <ScrollText size={16} /> },
];

// --- Demo agent data ---
const AGENTS = [
  {
    id: 'closer',
    name: 'Closer',
    desc: 'Converte leads em clientes. Abordagem consultiva para novos contatos.',
    icon: <MessageSquare size={22} />,
    status: 'online',
    messagesHandled: 142,
    conversionRate: '23%',
    lastActivity: '2 min atras',
    color: '#06d6a0',
  },
  {
    id: 'support',
    name: 'Suporte',
    desc: 'Atende clientes existentes com duvidas sobre clubes, rakeback e depositos.',
    icon: <Headphones size={22} />,
    status: 'online',
    messagesHandled: 89,
    conversionRate: '94% satisfacao',
    lastActivity: '5 min atras',
    color: '#0ea5e9',
  },
  {
    id: 'observer',
    name: 'Observador',
    desc: 'Monitora grupos silenciosamente e identifica oportunidades.',
    icon: <Eye size={22} />,
    status: 'idle',
    messagesHandled: 312,
    conversionRate: '47 leads detectados',
    lastActivity: '12 min atras',
    color: '#a78bfa',
  },
];

// --- Demo log data ---
function generateLogs() {
  const types = [
    { type: 'lead.novo', color: '#06d6a0', label: 'Lead' },
    { type: 'agente.resposta', color: '#0ea5e9', label: 'Agente' },
    { type: 'followup.enviado', color: '#f59e0b', label: 'Follow-up' },
    { type: 'handoff.humano', color: '#ef4444', label: 'Handoff' },
    { type: 'agente.erro', color: '#ef4444', label: 'Erro' },
    { type: 'post.gerado', color: '#a78bfa', label: 'Marketing' },
    { type: 'sistema', color: '#64748b', label: 'Sistema' },
  ];

  const messages = [
    'Novo lead recebido: +55 11 99999-1234',
    'Closer respondeu mensagem de João Silva',
    'Follow-up enviado para Maria Santos (tentativa 1/2)',
    'Handoff solicitado — cliente insatisfeito',
    'Erro ao processar audio: formato nao suportado',
    'Post gerado: "Top 5 mesas NL50 desta semana"',
    'Relatorio diario gerado com sucesso',
    'Suporte resolveu duvida sobre rakeback',
    'Observador detectou oportunidade em grupo PPPoker',
    'Sistema reiniciado — uptime 47h',
    'Closer converteu lead: Pedro Oliveira (NL25)',
    'Follow-up enviado para Carlos (tentativa 2/2)',
    'Novo lead via Telegram: @poker_player',
    'Agente processou imagem de comprovante',
    'Campanha semanal agendada para segunda-feira',
  ];

  const logs = [];
  const now = Date.now();
  for (let i = 0; i < 30; i++) {
    const t = types[Math.floor(Math.random() * types.length)];
    const timestamp = new Date(now - i * 180000 - Math.random() * 120000);
    logs.push({
      id: i,
      ...t,
      message: messages[Math.floor(Math.random() * messages.length)],
      timestamp: timestamp.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      date: timestamp.toLocaleDateString('pt-BR'),
    });
  }
  return logs;
}

const LOGS = generateLogs();

export default function Admin() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('comando');

  // Command tab state
  const [command, setCommand] = useState('');
  const [commandHistory, setCommandHistory] = useState([]);
  const [commandLoading, setCommandLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [commandHistory]);

  const handleSendCommand = async () => {
    if (!command.trim() || commandLoading) return;
    const cmd = command.trim();
    setCommand('');
    setCommandHistory((prev) => [...prev, { type: 'sent', text: cmd, time: new Date().toLocaleTimeString('pt-BR') }]);
    setCommandLoading(true);

    try {
      // Simulate command processing
      await new Promise((r) => setTimeout(r, 800 + Math.random() * 1200));

      let response = '';
      if (cmd.startsWith('!status')) {
        response = `=== STATUS DO SISTEMA ===
Uptime: 47h 23m
Mensagens hoje: 231
Leads ativos: 18
Agentes: 3/3 online
Memoria: 124MB / 512MB
CPU: 12%
WhatsApp: Conectado (Cloud API)
Banco de dados: OK (2.3MB)
Ultimo erro: nenhum`;
      } else if (cmd.startsWith('!logs')) {
        response = `Ultimos 5 logs:
[14:23:01] lead.novo — Novo lead: +55 11 98765-4321
[14:21:45] agente.resposta — Closer respondeu João
[14:19:12] followup.enviado — Follow-up Maria (1/2)
[14:15:33] sistema — Health check OK
[14:12:08] post.gerado — Post semanal criado`;
      } else if (cmd.startsWith('!teste')) {
        response = 'Modo teste ATIVADO. Voce agora simula um cliente. Use !admin para voltar.';
      } else if (cmd.startsWith('!admin')) {
        response = 'Modo admin restaurado.';
      } else if (cmd.startsWith('!help') || cmd.startsWith('!ajuda')) {
        response = `Comandos disponiveis:
!status — Status do sistema
!logs — Ultimos logs
!teste — Modo simulacao de cliente
!admin — Voltar ao modo admin
!funil — Ver funil de vendas
!metricas — Metricas do dia
!relatorio — Gerar relatorio
!help — Esta mensagem`;
      } else if (cmd.startsWith('!funil')) {
        response = `=== FUNIL DE VENDAS ===
Leads: 45
Qualificados: 28
Interessados: 18
Negociando: 8
Fechados: 4 (8.9%)
Perdidos: 3`;
      } else if (cmd.startsWith('!metricas')) {
        response = `=== METRICAS DO DIA ===
Mensagens recebidas: 231
Mensagens enviadas: 187
Tempo medio resposta: 3.2s
Taxa resolucao: 89%
Novos leads: 7
Conversoes: 2`;
      } else {
        response = `Comando "${cmd}" nao reconhecido. Use !help para ver comandos disponiveis.`;
      }

      setCommandHistory((prev) => [
        ...prev,
        { type: 'received', text: response, time: new Date().toLocaleTimeString('pt-BR') },
      ]);
    } catch {
      setCommandHistory((prev) => [
        ...prev,
        { type: 'error', text: 'Erro ao processar comando. Tente novamente.', time: new Date().toLocaleTimeString('pt-BR') },
      ]);
    } finally {
      setCommandLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    if (status === 'online') return <CheckCircle2 size={14} color="#06d6a0" />;
    if (status === 'idle') return <Clock size={14} color="#f59e0b" />;
    return <XCircle size={14} color="#ef4444" />;
  };

  const getStatusLabel = (status) => {
    if (status === 'online') return 'Online';
    if (status === 'idle') return 'Idle';
    return 'Offline';
  };

  return (
    <div style={{ minHeight: '100vh', background: '#040810', color: '#e2e8f0' }}>
      {/* Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 32px',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          background: 'rgba(4,8,16,0.95)',
          backdropFilter: 'blur(20px)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button
            onClick={() => navigate('/dashboard')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: 'none',
              border: 'none',
              color: '#94a3b8',
              fontFamily: 'Outfit',
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            <ArrowLeft size={16} /> Dashboard
          </button>
          <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.08)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Zap size={18} color="#040810" />
            </div>
            <span style={{ fontSize: 18, fontWeight: 700 }}>
              Admin{' '}
              <span style={{ color: '#64748b', fontWeight: 500 }}>Panel</span>
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 14px',
            borderRadius: 8,
            background: 'rgba(6,214,160,0.08)',
            border: '1px solid rgba(6,214,160,0.15)',
          }}
        >
          <Activity size={14} color="#06d6a0" />
          <span style={{ fontSize: 12, fontWeight: 600, color: '#06d6a0' }}>Sistema Online</span>
        </div>
      </header>

      {/* Tab Navigation */}
      <div
        style={{
          display: 'flex',
          gap: 4,
          padding: '16px 32px 0',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '12px 20px',
              borderRadius: '10px 10px 0 0',
              border: 'none',
              borderBottom: activeTab === tab.id ? '2px solid #06d6a0' : '2px solid transparent',
              background: activeTab === tab.id ? 'rgba(6,214,160,0.06)' : 'transparent',
              color: activeTab === tab.id ? '#06d6a0' : '#64748b',
              fontFamily: 'Outfit',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div style={{ padding: '28px 32px', maxWidth: 1200, margin: '0 auto' }}>
        <AnimatePresence mode="wait">
          {/* === TAB 1: Comando === */}
          {activeTab === 'comando' && (
            <motion.div
              key="comando"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Terminal de Comandos</h2>
                <p style={{ fontSize: 13, color: '#64748b' }}>
                  Envie comandos admin como !status, !logs, !funil, !metricas. Use !help para ver todos.
                </p>
              </div>

              {/* Terminal */}
              <div
                style={{
                  borderRadius: 14,
                  border: '1px solid rgba(255,255,255,0.06)',
                  background: 'rgba(0,0,0,0.3)',
                  overflow: 'hidden',
                }}
              >
                {/* Terminal header */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '12px 16px',
                    background: 'rgba(255,255,255,0.02)',
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                  }}
                >
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ef4444' }} />
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#f59e0b' }} />
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#06d6a0' }} />
                  <span style={{ fontSize: 12, color: '#64748b', marginLeft: 8 }}>admin@table-selection-pro</span>
                </div>

                {/* Messages area */}
                <div
                  ref={scrollRef}
                  style={{
                    height: 420,
                    overflowY: 'auto',
                    padding: '16px 20px',
                  }}
                >
                  {/* Welcome */}
                  <div style={{ fontSize: 13, color: '#64748b', marginBottom: 16, lineHeight: 1.5 }}>
                    <div style={{ color: '#06d6a0', fontWeight: 600 }}>Table Selection Pro — Admin Terminal v6.0</div>
                    <div>Digite !help para ver comandos disponiveis.</div>
                    <div style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', margin: '12px 0' }} />
                  </div>

                  {commandHistory.map((msg, i) => (
                    <div key={i} style={{ marginBottom: 12 }}>
                      {msg.type === 'sent' && (
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                          <span style={{ color: '#06d6a0', fontSize: 13, fontWeight: 600, flexShrink: 0 }}>{'>'}</span>
                          <span style={{ fontSize: 13, color: '#e2e8f0', fontFamily: 'monospace' }}>{msg.text}</span>
                          <span style={{ fontSize: 10, color: '#475569', marginLeft: 'auto', flexShrink: 0 }}>
                            {msg.time}
                          </span>
                        </div>
                      )}
                      {msg.type === 'received' && (
                        <div
                          style={{
                            padding: '12px 16px',
                            borderRadius: 10,
                            background: 'rgba(255,255,255,0.02)',
                            border: '1px solid rgba(255,255,255,0.04)',
                            marginTop: 4,
                          }}
                        >
                          <pre
                            style={{
                              fontSize: 12,
                              color: '#94a3b8',
                              fontFamily: "'Outfit', monospace",
                              whiteSpace: 'pre-wrap',
                              wordBreak: 'break-word',
                              margin: 0,
                              lineHeight: 1.5,
                            }}
                          >
                            {msg.text}
                          </pre>
                          <div style={{ fontSize: 10, color: '#475569', marginTop: 8 }}>{msg.time}</div>
                        </div>
                      )}
                      {msg.type === 'error' && (
                        <div
                          style={{
                            padding: '10px 14px',
                            borderRadius: 8,
                            background: 'rgba(239,68,68,0.08)',
                            border: '1px solid rgba(239,68,68,0.15)',
                            fontSize: 12,
                            color: '#f87171',
                          }}
                        >
                          {msg.text}
                        </div>
                      )}
                    </div>
                  ))}

                  {commandLoading && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#64748b', fontSize: 13 }}>
                      <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
                      Processando...
                    </div>
                  )}
                </div>

                {/* Input */}
                <div
                  style={{
                    display: 'flex',
                    gap: 10,
                    padding: '12px 16px',
                    borderTop: '1px solid rgba(255,255,255,0.04)',
                    background: 'rgba(255,255,255,0.01)',
                  }}
                >
                  <span style={{ color: '#06d6a0', fontSize: 14, fontWeight: 700, lineHeight: '42px' }}>$</span>
                  <input
                    type="text"
                    value={command}
                    onChange={(e) => setCommand(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendCommand()}
                    placeholder="Digite um comando admin..."
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      borderRadius: 10,
                      border: '1px solid rgba(255,255,255,0.06)',
                      background: 'rgba(255,255,255,0.02)',
                      color: '#e2e8f0',
                      fontFamily: 'Outfit',
                      fontSize: 14,
                      outline: 'none',
                    }}
                  />
                  <button
                    onClick={handleSendCommand}
                    disabled={commandLoading || !command.trim()}
                    style={{
                      padding: '10px 20px',
                      borderRadius: 10,
                      border: 'none',
                      background:
                        commandLoading || !command.trim()
                          ? 'rgba(255,255,255,0.04)'
                          : 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
                      color: commandLoading || !command.trim() ? '#475569' : '#040810',
                      fontFamily: 'Outfit',
                      fontSize: 14,
                      fontWeight: 700,
                      cursor: commandLoading || !command.trim() ? 'default' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Send size={14} /> Enviar
                  </button>
                </div>
              </div>

              {/* Quick commands */}
              <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
                {['!status', '!logs', '!funil', '!metricas', '!help'].map((cmd) => (
                  <button
                    key={cmd}
                    onClick={() => {
                      setCommand(cmd);
                    }}
                    style={{
                      padding: '8px 16px',
                      borderRadius: 8,
                      border: '1px solid rgba(255,255,255,0.06)',
                      background: 'rgba(255,255,255,0.02)',
                      color: '#94a3b8',
                      fontFamily: 'Outfit',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = 'rgba(6,214,160,0.06)';
                      e.target.style.borderColor = 'rgba(6,214,160,0.2)';
                      e.target.style.color = '#06d6a0';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = 'rgba(255,255,255,0.02)';
                      e.target.style.borderColor = 'rgba(255,255,255,0.06)';
                      e.target.style.color = '#94a3b8';
                    }}
                  >
                    {cmd}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* === TAB 2: Agentes === */}
          {activeTab === 'agentes' && (
            <motion.div
              key="agentes"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Agentes IA</h2>
                <p style={{ fontSize: 13, color: '#64748b' }}>
                  Monitore o status e performance dos 3 agentes autonomos.
                </p>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                  gap: 20,
                }}
              >
                {AGENTS.map((agent, i) => (
                  <motion.div
                    key={agent.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1, duration: 0.4 }}
                    style={{
                      padding: 28,
                      borderRadius: 16,
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid rgba(255,255,255,0.06)',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = `${agent.color}30`;
                      e.currentTarget.style.background = `${agent.color}05`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                      e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                    }}
                  >
                    {/* Agent header */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div
                          style={{
                            width: 48,
                            height: 48,
                            borderRadius: 14,
                            background: `${agent.color}15`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: agent.color,
                          }}
                        >
                          {agent.icon}
                        </div>
                        <div>
                          <div style={{ fontSize: 18, fontWeight: 700 }}>{agent.name}</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            {getStatusIcon(agent.status)}
                            <span
                              style={{
                                fontSize: 12,
                                fontWeight: 600,
                                color: agent.status === 'online' ? '#06d6a0' : '#f59e0b',
                              }}
                            >
                              {getStatusLabel(agent.status)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.5, marginBottom: 20 }}>
                      {agent.desc}
                    </p>

                    {/* Stats */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 12,
                      }}
                    >
                      <div
                        style={{
                          padding: '12px 14px',
                          borderRadius: 10,
                          background: 'rgba(255,255,255,0.02)',
                          border: '1px solid rgba(255,255,255,0.04)',
                        }}
                      >
                        <div style={{ fontSize: 11, color: '#64748b', fontWeight: 500, marginBottom: 4 }}>
                          Mensagens
                        </div>
                        <div style={{ fontSize: 20, fontWeight: 700 }}>{agent.messagesHandled}</div>
                      </div>
                      <div
                        style={{
                          padding: '12px 14px',
                          borderRadius: 10,
                          background: 'rgba(255,255,255,0.02)',
                          border: '1px solid rgba(255,255,255,0.04)',
                        }}
                      >
                        <div style={{ fontSize: 11, color: '#64748b', fontWeight: 500, marginBottom: 4 }}>
                          Performance
                        </div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: agent.color }}>{agent.conversionRate}</div>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        marginTop: 16,
                        fontSize: 11,
                        color: '#475569',
                      }}
                    >
                      <Clock size={11} /> Ultima atividade: {agent.lastActivity}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* === TAB 3: Logs === */}
          {activeTab === 'logs' && (
            <motion.div
              key="logs"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                <div>
                  <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Event Logs</h2>
                  <p style={{ fontSize: 13, color: '#64748b' }}>
                    Historico de eventos do sistema em tempo real.
                  </p>
                </div>
                <span
                  style={{
                    padding: '6px 14px',
                    borderRadius: 8,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    fontSize: 12,
                    color: '#64748b',
                    fontWeight: 500,
                  }}
                >
                  {LOGS.length} eventos
                </span>
              </div>

              <div
                style={{
                  borderRadius: 14,
                  border: '1px solid rgba(255,255,255,0.06)',
                  overflow: 'hidden',
                  maxHeight: 600,
                  overflowY: 'auto',
                }}
              >
                {LOGS.map((log, idx) => (
                  <div
                    key={log.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      padding: '14px 20px',
                      borderBottom: idx < LOGS.length - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none',
                      background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background =
                        idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)')
                    }
                  >
                    {/* Timestamp */}
                    <div
                      style={{
                        fontSize: 11,
                        color: '#475569',
                        fontFamily: 'monospace',
                        whiteSpace: 'nowrap',
                        minWidth: 68,
                      }}
                    >
                      {log.timestamp}
                    </div>

                    {/* Type badge */}
                    <span
                      style={{
                        padding: '3px 10px',
                        borderRadius: 6,
                        background: `${log.color}15`,
                        color: log.color,
                        fontSize: 10,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.3px',
                        whiteSpace: 'nowrap',
                        minWidth: 72,
                        textAlign: 'center',
                      }}
                    >
                      {log.label}
                    </span>

                    {/* Message */}
                    <div style={{ fontSize: 13, color: '#cbd5e1', flex: 1, fontWeight: 400 }}>
                      {log.message}
                    </div>

                    {/* Dot indicator */}
                    <div
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: log.color,
                        opacity: 0.5,
                        flexShrink: 0,
                      }}
                    />
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Spinner keyframe for loader */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
