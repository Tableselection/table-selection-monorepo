import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Terminal,
  Bot,
  ScrollText,
  Megaphone,
  BarChart3,
  ArrowLeft,
  Send,
  Circle,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Filter,
  RefreshCw,
  Calendar,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
  Cpu,
  HardDrive,
  Wifi,
  Users,
  Clock,
  Activity,
  ChevronRight,
  Play,
  Pause,
  LayoutGrid,
} from 'lucide-react';

const tabs = [
  { id: 'comando', label: 'Comando', icon: Terminal },
  { id: 'agentes', label: 'Agentes', icon: Bot },
  { id: 'logs', label: 'Logs', icon: ScrollText },
  { id: 'marketing', label: 'Marketing', icon: Megaphone },
  { id: 'visao', label: 'Visao Geral', icon: BarChart3 },
];

const agents = [
  { name: 'Closer', desc: 'Conversao de leads em clientes', status: 'active', msgs: 1247, conversions: 89, color: '#06d6a0' },
  { name: 'Support', desc: 'Atendimento e suporte ao cliente', status: 'active', msgs: 2831, conversions: null, color: '#0ea5e9' },
  { name: 'Observer', desc: 'Monitoramento silencioso de grupos', status: 'active', msgs: 0, conversions: null, color: '#8b5cf6' },
  { name: 'Marketing', desc: 'Geracao de conteudo e campanhas', status: 'active', msgs: 156, conversions: null, color: '#ec4899' },
  { name: 'Sales', desc: 'Outbound e prospeccao ativa', status: 'paused', msgs: 432, conversions: 23, color: '#f59e0b' },
  { name: 'CS', desc: 'Customer Success e retencao', status: 'active', msgs: 687, conversions: null, color: '#14b8a6' },
  { name: 'Growth', desc: 'Analise de metricas e crescimento', status: 'active', msgs: 45, conversions: null, color: '#6366f1' },
  { name: 'Onboarding', desc: 'Integracao de novos jogadores', status: 'error', msgs: 312, conversions: 67, color: '#f97316' },
];

const initialLogs = [
  { time: '14:32:15', level: 'info', source: 'Closer', message: 'Lead #892 qualificado - interesse em NL200' },
  { time: '14:31:48', level: 'warn', source: 'Onboarding', message: 'Timeout ao enviar mensagem de boas-vindas para lead #891' },
  { time: '14:31:22', level: 'info', source: 'Observer', message: 'Fish score atualizado: Sharks Club 8.9 (+0.2)' },
  { time: '14:30:55', level: 'error', source: 'Onboarding', message: 'Falha na conexao com WhatsApp API - retry #3' },
  { time: '14:30:11', level: 'info', source: 'Marketing', message: 'Post agendado: "Top 5 mesas da semana" para 18:00' },
  { time: '14:29:33', level: 'info', source: 'Support', message: 'Ticket #445 resolvido automaticamente' },
  { time: '14:28:47', level: 'info', source: 'CS', message: 'Follow-up enviado para 12 clientes inativos' },
  { time: '14:28:01', level: 'warn', source: 'Growth', message: 'Taxa de churn acima do threshold: 4.2%' },
  { time: '14:27:15', level: 'info', source: 'Closer', message: 'Lead #890 convertido - plano Enterprise' },
  { time: '14:26:30', level: 'info', source: 'Sales', message: 'Campanha outbound pausada - horario nao comercial' },
];

const calendarItems = [
  { day: 'Seg', title: 'Top mesas da semana', status: 'approved', time: '10:00' },
  { day: 'Seg', title: 'Story: Fish Score ao vivo', status: 'approved', time: '18:00' },
  { day: 'Ter', title: 'Dica: Bankroll Management', status: 'pending', time: '10:00' },
  { day: 'Ter', title: 'Reels: Mesa selection tips', status: 'pending', time: '14:00' },
  { day: 'Qua', title: 'Infografico: Apps comparativo', status: 'draft', time: '10:00' },
  { day: 'Qua', title: 'Story: Resultado do dia', status: 'draft', time: '20:00' },
  { day: 'Qui', title: 'Post: Novo clube parceiro', status: 'draft', time: '10:00' },
  { day: 'Qui', title: 'Carousel: Rakeback explicado', status: 'draft', time: '16:00' },
];

const pendingApprovals = [
  { id: 1, title: 'Post: Dica de Bankroll Management', type: 'Post', date: '2024-01-15' },
  { id: 2, title: 'Reels: Como escolher mesa', type: 'Reels', date: '2024-01-15' },
  { id: 3, title: 'Story: Promocao de rakeback', type: 'Story', date: '2024-01-16' },
];

export default function Admin() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('comando');
  const [commandInput, setCommandInput] = useState('');
  const [commandHistory, setCommandHistory] = useState([
    { input: '!status', output: 'Sistema online. Uptime: 72h 14m. Agentes ativos: 7/8. Memoria: 245MB/512MB.' },
    { input: '!leads', output: 'Leads hoje: 47 novos | 12 qualificados | 5 convertidos | Taxa: 10.6%' },
  ]);
  const [logFilter, setLogFilter] = useState('all');
  const terminalRef = useRef(null);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [commandHistory]);

  const handleCommand = (e) => {
    e.preventDefault();
    if (!commandInput.trim()) return;

    const responses = {
      '!status': 'Sistema online. Uptime: 72h 14m. Agentes ativos: 7/8. Memoria: 245MB/512MB. CPU: 12%. Requests/min: 847.',
      '!leads': 'Leads hoje: 47 novos | 12 qualificados | 5 convertidos | Taxa: 10.6%',
      '!agents': 'Closer: OK | Support: OK | Observer: OK | Marketing: OK | Sales: PAUSED | CS: OK | Growth: OK | Onboarding: ERROR',
      '!marketing': 'Posts semana: 14 | Aprovados: 8 | Pendentes: 3 | Rascunhos: 3 | Engagement medio: 4.2%',
      '!help': 'Comandos: !status, !leads, !agents, !marketing, !logs, !backup, !restart [agent], !config, !help',
    };

    const output = responses[commandInput.trim()] || `Comando nao reconhecido: "${commandInput}". Use !help para ver comandos disponiveis.`;
    setCommandHistory((prev) => [...prev, { input: commandInput, output }]);
    setCommandInput('');
  };

  const filteredLogs =
    logFilter === 'all'
      ? initialLogs
      : initialLogs.filter((l) => l.level === logFilter);

  const logLevelColors = {
    info: '#0ea5e9',
    warn: '#f59e0b',
    error: '#ef4444',
  };

  const calendarStatusColors = {
    approved: '#06d6a0',
    pending: '#f59e0b',
    draft: '#475569',
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#040810',
        fontFamily: 'Outfit, sans-serif',
      }}
    >
      {/* Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 32px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          background: 'rgba(4,8,16,0.9)',
          backdropFilter: 'blur(12px)',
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
              color: '#64748b',
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: 'Outfit, sans-serif',
            }}
          >
            <ArrowLeft size={16} />
            Dashboard
          </button>
          <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.08)' }} />
          <h1 style={{ fontSize: 18, fontWeight: 700, color: '#fff' }}>Painel Admin</h1>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: 'rgba(6,214,160,0.08)',
            padding: '6px 14px',
            borderRadius: 8,
            border: '1px solid rgba(6,214,160,0.15)',
          }}
        >
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#06d6a0' }} />
          <span style={{ fontSize: 13, color: '#06d6a0', fontWeight: 500 }}>Sistema Online</span>
        </div>
      </header>

      {/* Tab bar */}
      <div
        style={{
          display: 'flex',
          gap: 4,
          padding: '16px 32px 0',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '12px 20px',
              background: activeTab === tab.id ? 'rgba(255,255,255,0.04)' : 'transparent',
              border: 'none',
              borderBottom:
                activeTab === tab.id ? '2px solid #06d6a0' : '2px solid transparent',
              color: activeTab === tab.id ? '#fff' : '#64748b',
              fontSize: 14,
              fontWeight: activeTab === tab.id ? 600 : 500,
              cursor: 'pointer',
              fontFamily: 'Outfit, sans-serif',
              transition: 'all 0.2s',
            }}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding: '32px', maxWidth: 1440, margin: '0 auto' }}>
        {/* Tab 1: Comando */}
        {activeTab === 'comando' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div
              style={{
                background: '#0a0e18',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: 16,
                overflow: 'hidden',
              }}
            >
              {/* Terminal header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '12px 20px',
                  background: 'rgba(255,255,255,0.02)',
                  borderBottom: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ef4444' }} />
                <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#f59e0b' }} />
                <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#06d6a0' }} />
                <span style={{ marginLeft: 12, fontSize: 13, color: '#475569', fontWeight: 500 }}>
                  terminal@ts-enterprise
                </span>
              </div>

              {/* Terminal body */}
              <div
                ref={terminalRef}
                style={{
                  padding: 24,
                  height: 500,
                  overflowY: 'auto',
                  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                  fontSize: 13,
                  lineHeight: 1.8,
                }}
              >
                <div style={{ color: '#475569', marginBottom: 16 }}>
                  Table Selection Enterprise v1.0.0 - Terminal de Comando
                  <br />
                  Digite !help para ver comandos disponiveis.
                  <br />
                  ---
                </div>

                {commandHistory.map((cmd, i) => (
                  <div key={i} style={{ marginBottom: 16 }}>
                    <div>
                      <span style={{ color: '#06d6a0' }}>admin@ts</span>
                      <span style={{ color: '#475569' }}>:</span>
                      <span style={{ color: '#0ea5e9' }}>~</span>
                      <span style={{ color: '#475569' }}>$ </span>
                      <span style={{ color: '#e2e8f0' }}>{cmd.input}</span>
                    </div>
                    <div style={{ color: '#94a3b8', paddingLeft: 4 }}>{cmd.output}</div>
                  </div>
                ))}

                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ color: '#06d6a0' }}>admin@ts</span>
                  <span style={{ color: '#475569' }}>:</span>
                  <span style={{ color: '#0ea5e9' }}>~</span>
                  <span style={{ color: '#475569' }}>$ </span>
                  <span
                    style={{
                      display: 'inline-block',
                      width: 8,
                      height: 16,
                      background: '#06d6a0',
                      animation: 'blink 1s infinite',
                    }}
                  />
                </div>
              </div>

              {/* Input */}
              <form
                onSubmit={handleCommand}
                style={{
                  display: 'flex',
                  borderTop: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <input
                  value={commandInput}
                  onChange={(e) => setCommandInput(e.target.value)}
                  placeholder="Digite um comando (!help para ajuda)..."
                  style={{
                    flex: 1,
                    padding: '16px 20px',
                    background: 'transparent',
                    border: 'none',
                    color: '#e2e8f0',
                    fontSize: 14,
                    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                    outline: 'none',
                  }}
                />
                <button
                  type="submit"
                  style={{
                    padding: '16px 24px',
                    background: 'rgba(6,214,160,0.1)',
                    border: 'none',
                    color: '#06d6a0',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontFamily: 'Outfit, sans-serif',
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  <Send size={16} />
                  Enviar
                </button>
              </form>
            </div>
          </motion.div>
        )}

        {/* Tab 2: Agentes */}
        {activeTab === 'agentes' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                gap: 20,
              }}
            >
              {agents.map((agent, i) => (
                <motion.div
                  key={agent.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.4 }}
                  style={{
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: 16,
                    padding: 24,
                    transition: 'border-color 0.2s',
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.borderColor = `${agent.color}40`)
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)')
                  }
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      marginBottom: 16,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 12,
                          background: `${agent.color}15`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Bot size={22} color={agent.color} />
                      </div>
                      <div>
                        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>
                          {agent.name}
                        </h3>
                        <p style={{ fontSize: 12, color: '#64748b' }}>{agent.desc}</p>
                      </div>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '4px 10px',
                        borderRadius: 6,
                        fontSize: 11,
                        fontWeight: 600,
                        background:
                          agent.status === 'active'
                            ? 'rgba(6,214,160,0.1)'
                            : agent.status === 'paused'
                            ? 'rgba(245,158,11,0.1)'
                            : 'rgba(239,68,68,0.1)',
                        color:
                          agent.status === 'active'
                            ? '#06d6a0'
                            : agent.status === 'paused'
                            ? '#f59e0b'
                            : '#ef4444',
                      }}
                    >
                      {agent.status === 'active' && <CheckCircle2 size={12} />}
                      {agent.status === 'paused' && <Pause size={12} />}
                      {agent.status === 'error' && <XCircle size={12} />}
                      {agent.status === 'active'
                        ? 'Ativo'
                        : agent.status === 'paused'
                        ? 'Pausado'
                        : 'Erro'}
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: agent.conversions !== null ? '1fr 1fr' : '1fr',
                      gap: 12,
                    }}
                  >
                    <div
                      style={{
                        padding: '12px 16px',
                        background: 'rgba(255,255,255,0.02)',
                        borderRadius: 10,
                      }}
                    >
                      <p style={{ fontSize: 11, color: '#475569', marginBottom: 4 }}>Mensagens</p>
                      <p style={{ fontSize: 18, fontWeight: 700, color: '#fff' }}>
                        {agent.msgs.toLocaleString()}
                      </p>
                    </div>
                    {agent.conversions !== null && (
                      <div
                        style={{
                          padding: '12px 16px',
                          background: 'rgba(255,255,255,0.02)',
                          borderRadius: 10,
                        }}
                      >
                        <p style={{ fontSize: 11, color: '#475569', marginBottom: 4 }}>Conversoes</p>
                        <p style={{ fontSize: 18, fontWeight: 700, color: '#06d6a0' }}>
                          {agent.conversions}
                        </p>
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      gap: 8,
                      marginTop: 16,
                    }}
                  >
                    {agent.status !== 'active' ? (
                      <button
                        style={{
                          flex: 1,
                          padding: '10px',
                          background: 'rgba(6,214,160,0.1)',
                          border: '1px solid rgba(6,214,160,0.2)',
                          borderRadius: 8,
                          color: '#06d6a0',
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                          fontFamily: 'Outfit, sans-serif',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                        }}
                      >
                        <Play size={12} /> Ativar
                      </button>
                    ) : (
                      <button
                        style={{
                          flex: 1,
                          padding: '10px',
                          background: 'rgba(245,158,11,0.1)',
                          border: '1px solid rgba(245,158,11,0.2)',
                          borderRadius: 8,
                          color: '#f59e0b',
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                          fontFamily: 'Outfit, sans-serif',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                        }}
                      >
                        <Pause size={12} /> Pausar
                      </button>
                    )}
                    <button
                      style={{
                        padding: '10px 14px',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: 8,
                        color: '#64748b',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        fontFamily: 'Outfit, sans-serif',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <RefreshCw size={12} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Tab 3: Logs */}
        {activeTab === 'logs' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div
              style={{
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: 16,
                overflow: 'hidden',
              }}
            >
              {/* Filters */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '16px 24px',
                  borderBottom: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <Filter size={16} color="#475569" />
                {['all', 'info', 'warn', 'error'].map((level) => (
                  <button
                    key={level}
                    onClick={() => setLogFilter(level)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 6,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontFamily: 'Outfit, sans-serif',
                      border: 'none',
                      background:
                        logFilter === level
                          ? level === 'all'
                            ? 'rgba(255,255,255,0.08)'
                            : `${logLevelColors[level]}20`
                          : 'transparent',
                      color:
                        logFilter === level
                          ? level === 'all'
                            ? '#e2e8f0'
                            : logLevelColors[level]
                          : '#475569',
                    }}
                  >
                    {level === 'all' ? 'Todos' : level.toUpperCase()}
                  </button>
                ))}
                <div style={{ flex: 1 }} />
                <button
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 14px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 6,
                    color: '#64748b',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'Outfit, sans-serif',
                  }}
                >
                  <RefreshCw size={12} /> Atualizar
                </button>
              </div>

              {/* Log entries */}
              <div style={{ maxHeight: 600, overflowY: 'auto' }}>
                {filteredLogs.map((log, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 16,
                      padding: '14px 24px',
                      borderBottom: '1px solid rgba(255,255,255,0.03)',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = 'transparent')
                    }
                  >
                    <span
                      style={{
                        fontSize: 12,
                        color: '#334155',
                        fontFamily: "'JetBrains Mono', monospace",
                        whiteSpace: 'nowrap',
                        marginTop: 2,
                      }}
                    >
                      {log.time}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: logLevelColors[log.level],
                        background: `${logLevelColors[log.level]}15`,
                        padding: '2px 8px',
                        borderRadius: 4,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {log.level}
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: '#64748b',
                        whiteSpace: 'nowrap',
                        minWidth: 80,
                      }}
                    >
                      [{log.source}]
                    </span>
                    <span style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.5 }}>
                      {log.message}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 4: Marketing */}
        {activeTab === 'marketing' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24 }}>
              {/* Calendar */}
              <div
                style={{
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: 16,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '20px 24px',
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Calendar size={18} color="#ec4899" />
                    <h2 style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>
                      Calendario de Conteudo
                    </h2>
                  </div>
                  <button
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '8px 16px',
                      background: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
                      border: 'none',
                      borderRadius: 8,
                      color: '#fff',
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontFamily: 'Outfit, sans-serif',
                    }}
                  >
                    <Sparkles size={14} />
                    Gerar Conteudo
                  </button>
                </div>

                <div style={{ padding: 24 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {calendarItems.map((item, i) => (
                      <div
                        key={i}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 16,
                          padding: '14px 20px',
                          background: 'rgba(255,255,255,0.02)',
                          borderRadius: 12,
                          border: '1px solid rgba(255,255,255,0.04)',
                        }}
                      >
                        <div
                          style={{
                            width: 48,
                            textAlign: 'center',
                          }}
                        >
                          <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>
                            {item.day}
                          </div>
                          <div style={{ fontSize: 11, color: '#334155' }}>{item.time}</div>
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 14, fontWeight: 600, color: '#e2e8f0' }}>
                            {item.title}
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            color: calendarStatusColors[item.status],
                            background: `${calendarStatusColors[item.status]}15`,
                            padding: '4px 10px',
                            borderRadius: 6,
                            textTransform: 'capitalize',
                          }}
                        >
                          {item.status === 'approved'
                            ? 'Aprovado'
                            : item.status === 'pending'
                            ? 'Pendente'
                            : 'Rascunho'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Pending Approvals */}
              <div
                style={{
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: 16,
                  padding: 24,
                }}
              >
                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: '#fff',
                    marginBottom: 20,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <AlertTriangle size={16} color="#f59e0b" />
                  Aprovacoes Pendentes
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {pendingApprovals.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        padding: 16,
                        background: 'rgba(255,255,255,0.02)',
                        borderRadius: 12,
                        border: '1px solid rgba(255,255,255,0.04)',
                      }}
                    >
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#e2e8f0', marginBottom: 4 }}>
                        {item.title}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                        <span style={{ fontSize: 12, color: '#64748b' }}>{item.type}</span>
                        <span style={{ fontSize: 12, color: '#334155' }}>|</span>
                        <span style={{ fontSize: 12, color: '#64748b' }}>{item.date}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          style={{
                            flex: 1,
                            padding: '8px',
                            background: 'rgba(6,214,160,0.1)',
                            border: '1px solid rgba(6,214,160,0.2)',
                            borderRadius: 8,
                            color: '#06d6a0',
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: 'pointer',
                            fontFamily: 'Outfit, sans-serif',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 4,
                          }}
                        >
                          <ThumbsUp size={12} /> Aprovar
                        </button>
                        <button
                          style={{
                            flex: 1,
                            padding: '8px',
                            background: 'rgba(239,68,68,0.1)',
                            border: '1px solid rgba(239,68,68,0.2)',
                            borderRadius: 8,
                            color: '#ef4444',
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: 'pointer',
                            fontFamily: 'Outfit, sans-serif',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 4,
                          }}
                        >
                          <ThumbsDown size={12} /> Rejeitar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  style={{
                    width: '100%',
                    marginTop: 20,
                    padding: '12px',
                    background: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
                    border: 'none',
                    borderRadius: 10,
                    color: '#fff',
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'Outfit, sans-serif',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                  }}
                >
                  <Sparkles size={16} />
                  Gerar Novo Conteudo
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 5: Visao Geral */}
        {activeTab === 'visao' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            {/* Metrics cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: 20,
                marginBottom: 32,
              }}
            >
              {[
                {
                  label: 'Uptime',
                  value: '99.97%',
                  sub: '72h 14m sem interrupcoes',
                  icon: Activity,
                  color: '#06d6a0',
                },
                {
                  label: 'Memoria',
                  value: '245 MB',
                  sub: 'de 512 MB (47.8%)',
                  icon: HardDrive,
                  color: '#0ea5e9',
                },
                {
                  label: 'Requests/min',
                  value: '847',
                  sub: 'Pico: 1,245 (14:00)',
                  icon: Wifi,
                  color: '#8b5cf6',
                },
                {
                  label: 'Usuarios Ativos',
                  value: '156',
                  sub: '+23% vs semana anterior',
                  icon: Users,
                  color: '#f59e0b',
                },
              ].map((metric, i) => (
                <motion.div
                  key={metric.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.4 }}
                  style={{
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: 16,
                    padding: 24,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 16,
                    }}
                  >
                    <span style={{ fontSize: 13, color: '#64748b', fontWeight: 500 }}>
                      {metric.label}
                    </span>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: `${metric.color}15`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <metric.icon size={18} color={metric.color} />
                    </div>
                  </div>
                  <div style={{ fontSize: 32, fontWeight: 800, color: '#fff', marginBottom: 4 }}>
                    {metric.value}
                  </div>
                  <div style={{ fontSize: 13, color: '#475569' }}>{metric.sub}</div>
                </motion.div>
              ))}
            </div>

            {/* Chart placeholder + System info */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              {/* Active Users Chart Placeholder */}
              <div
                style={{
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: 16,
                  padding: 24,
                }}
              >
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fff', marginBottom: 24 }}>
                  Usuarios Ativos (7 dias)
                </h3>
                {/* Chart bars placeholder */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    gap: 12,
                    height: 200,
                    padding: '0 8px',
                  }}
                >
                  {[65, 82, 71, 94, 88, 110, 156].map((val, i) => (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${(val / 160) * 180}px` }}
                        transition={{ delay: 0.3 + i * 0.05, duration: 0.6 }}
                        style={{
                          width: '100%',
                          background:
                            i === 6
                              ? 'linear-gradient(180deg, #06d6a0, #0ea5e9)'
                              : 'rgba(14,165,233,0.3)',
                          borderRadius: '6px 6px 0 0',
                          minHeight: 4,
                        }}
                      />
                      <span style={{ fontSize: 11, color: '#475569' }}>
                        {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab', 'Dom'][i]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* System Info */}
              <div
                style={{
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: 16,
                  padding: 24,
                }}
              >
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fff', marginBottom: 24 }}>
                  Informacoes do Sistema
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {[
                    { label: 'Versao', value: 'v1.0.0 Enterprise' },
                    { label: 'Node.js', value: 'v20.10.0' },
                    { label: 'Database', value: 'SQLite (sql.js) - 12.4 MB' },
                    { label: 'Claude Model', value: 'claude-sonnet-4-20250514' },
                    { label: 'WhatsApp Provider', value: 'Cloud API (Meta)' },
                    { label: 'Ultimo deploy', value: '15/01/2024 14:30' },
                    { label: 'Agentes ativos', value: '7 de 8' },
                    { label: 'CPU', value: '12%' },
                    { label: 'Eventos no buffer', value: '347 / 500' },
                    { label: 'Leads no funil', value: '47 ativos' },
                  ].map((info, i) => (
                    <div
                      key={info.label}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 0',
                        borderBottom:
                          i < 9 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                      }}
                    >
                      <span style={{ fontSize: 13, color: '#64748b' }}>{info.label}</span>
                      <span style={{ fontSize: 13, color: '#e2e8f0', fontWeight: 600 }}>
                        {info.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
