import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutGrid,
  Fish,
  Bell,
  Users,
  Megaphone,
  UserPlus,
  LogOut,
  Settings,
  Shield,
  TrendingUp,
  TrendingDown,
  Clock,
  Star,
  Eye,
  ChevronRight,
  Activity,
  Building2,
  Bot,
  Terminal,
} from 'lucide-react';

const statsData = [
  { label: 'Mesas Ativas', value: '342', change: '+12%', icon: LayoutGrid, color: '#06d6a0' },
  { label: 'Fish Score Medio', value: '7.4', change: '+0.3', icon: Fish, color: '#0ea5e9' },
  { label: 'Alertas Hoje', value: '28', change: '+5', icon: Bell, color: '#f59e0b' },
  { label: 'Equipe Online', value: '18/24', change: '75%', icon: Users, color: '#8b5cf6' },
  { label: 'Marketing Pendente', value: '6', change: '3 posts', icon: Megaphone, color: '#ec4899' },
  { label: 'Leads Novos', value: '47', change: '+22%', icon: UserPlus, color: '#14b8a6' },
];

const clubData = [
  { club: 'Sharks Club', app: 'PPPoker', fish: 8.9, tables: 24, rake: '40%', traffic: 5, stakes: 'NL50-NL200', players: 186, status: 'hot' },
  { club: 'Elite Poker', app: 'ClubGG', fish: 7.8, tables: 18, rake: '35%', traffic: 4, stakes: 'NL25-NL100', players: 142, status: 'warm' },
  { club: 'Diamond Club', app: 'PokerBros', fish: 8.2, tables: 31, rake: '45%', traffic: 5, stakes: 'NL100-NL500', players: 224, status: 'hot' },
  { club: 'Royal Flush', app: 'Suprema', fish: 6.5, tables: 12, rake: '30%', traffic: 3, stakes: 'NL10-NL50', players: 89, status: 'cold' },
  { club: 'Aces High', app: 'UPoker', fish: 7.1, tables: 15, rake: '38%', traffic: 4, stakes: 'NL25-NL100', players: 115, status: 'warm' },
  { club: 'Big Stack', app: 'PPPoker', fish: 9.2, tables: 28, rake: '42%', traffic: 5, stakes: 'NL200-NL1000', players: 198, status: 'hot' },
];

const teamMembers = [
  { name: 'Carlos Silva', role: 'Captain', status: 'online', sessions: 142, pl: 12450 },
  { name: 'Ana Santos', role: 'Grinder', status: 'online', sessions: 98, pl: 8200 },
  { name: 'Pedro Lima', role: 'Grinder', status: 'away', sessions: 76, pl: -1200 },
  { name: 'Julia Costa', role: 'Coach', status: 'online', sessions: 54, pl: 15800 },
  { name: 'Lucas Rocha', role: 'Grinder', status: 'offline', sessions: 113, pl: 5600 },
];

const recentActivity = [
  { time: '2 min', text: 'Novo lead qualificado: Rafael M.', type: 'lead' },
  { time: '8 min', text: 'Alerta fish score: Sharks Club subiu para 8.9', type: 'alert' },
  { time: '15 min', text: 'Carlos Silva iniciou sessao NL200', type: 'session' },
  { time: '22 min', text: 'Post aprovado: "5 dicas para table selection"', type: 'marketing' },
  { time: '35 min', text: 'Agente Closer converteu lead #247', type: 'conversion' },
  { time: '1h', text: 'Backup automatico realizado com sucesso', type: 'system' },
];

const statusColors = {
  online: '#06d6a0',
  away: '#f59e0b',
  offline: '#475569',
};

const activityTypeColors = {
  lead: '#06d6a0',
  alert: '#f59e0b',
  session: '#0ea5e9',
  marketing: '#ec4899',
  conversion: '#8b5cf6',
  system: '#475569',
};

export default function Dash() {
  const navigate = useNavigate();

  const navItems = [
    { icon: LayoutGrid, label: 'Dashboard', path: '/dashboard' },
    { icon: Users, label: 'Equipe', path: '/team' },
    { icon: Terminal, label: 'Admin', path: '/admin' },
    { icon: Settings, label: 'Config', path: '/pricing' },
  ];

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
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {/* Org logo placeholder */}
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: 16,
              color: '#040810',
            }}
          >
            TS
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>Team Sharks Poker</span>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
                  color: '#040810',
                  padding: '2px 8px',
                  borderRadius: 6,
                  letterSpacing: '0.5px',
                }}
              >
                ENTERPRISE
              </span>
            </div>
            <span style={{ fontSize: 12, color: '#475569' }}>24 membros ativos</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                background:
                  item.path === '/dashboard'
                    ? 'rgba(6,214,160,0.1)'
                    : 'transparent',
                border:
                  item.path === '/dashboard'
                    ? '1px solid rgba(6,214,160,0.2)'
                    : '1px solid transparent',
                borderRadius: 8,
                color: item.path === '/dashboard' ? '#06d6a0' : '#64748b',
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
                fontFamily: 'Outfit, sans-serif',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                if (item.path !== '/dashboard') {
                  e.currentTarget.style.color = '#94a3b8';
                }
              }}
              onMouseLeave={(e) => {
                if (item.path !== '/dashboard') {
                  e.currentTarget.style.color = '#64748b';
                }
              }}
            >
              <item.icon size={15} />
              {item.label}
            </button>
          ))}
          <div style={{ width: 1, height: 24, background: 'rgba(255,255,255,0.06)', margin: '0 8px' }} />
          <button
            onClick={() => {
              localStorage.removeItem('ts_enterprise_token');
              navigate('/auth');
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              background: 'transparent',
              border: 'none',
              color: '#475569',
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: 'Outfit, sans-serif',
            }}
          >
            <LogOut size={15} />
            Sair
          </button>
        </div>
      </header>

      {/* Main content */}
      <div style={{ padding: '32px', maxWidth: 1440, margin: '0 auto' }}>
        {/* Stats Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 16,
            marginBottom: 32,
          }}
        >
          {statsData.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.4 }}
              style={{
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: 14,
                padding: '20px 24px',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <p style={{ color: '#64748b', fontSize: 13, fontWeight: 500, marginBottom: 8 }}>
                  {stat.label}
                </p>
                <p style={{ color: '#fff', fontSize: 28, fontWeight: 800, lineHeight: 1 }}>
                  {stat.value}
                </p>
                <p style={{ color: stat.color, fontSize: 12, fontWeight: 600, marginTop: 6 }}>
                  {stat.change}
                </p>
              </div>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: `${stat.color}15`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <stat.icon size={20} color={stat.color} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Main grid: Table + Sidebar */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 360px',
            gap: 24,
          }}
        >
          {/* Club Table */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: 16,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '20px 24px',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: '#fff' }}>Clubes Monitorados</h2>
                <p style={{ fontSize: 13, color: '#475569', marginTop: 2 }}>78 clubes em 5 plataformas</p>
              </div>
              <button
                style={{
                  padding: '8px 16px',
                  background: 'rgba(6,214,160,0.1)',
                  border: '1px solid rgba(6,214,160,0.2)',
                  borderRadius: 8,
                  color: '#06d6a0',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'Outfit, sans-serif',
                }}
              >
                Ver todos
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr
                    style={{
                      borderBottom: '1px solid rgba(255,255,255,0.06)',
                    }}
                  >
                    {['Clube', 'App', 'Fish Score', 'Mesas', 'Rake', 'Trafego', 'Stakes', 'Players', 'Status'].map(
                      (h) => (
                        <th
                          key={h}
                          style={{
                            padding: '12px 16px',
                            textAlign: 'left',
                            color: '#475569',
                            fontSize: 12,
                            fontWeight: 600,
                            letterSpacing: '0.5px',
                            textTransform: 'uppercase',
                          }}
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {clubData.map((club, i) => (
                    <tr
                      key={club.club}
                      style={{
                        borderBottom: '1px solid rgba(255,255,255,0.03)',
                        transition: 'background 0.2s',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = 'transparent')
                      }
                    >
                      <td style={{ padding: '14px 16px', fontSize: 14, fontWeight: 600, color: '#e2e8f0' }}>
                        {club.club}
                      </td>
                      <td style={{ padding: '14px 16px', fontSize: 13, color: '#94a3b8' }}>
                        {club.app}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <span
                          style={{
                            fontSize: 14,
                            fontWeight: 700,
                            color: club.fish >= 8 ? '#06d6a0' : club.fish >= 7 ? '#f59e0b' : '#ef4444',
                          }}
                        >
                          {club.fish}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px', fontSize: 13, color: '#94a3b8' }}>
                        {club.tables}
                      </td>
                      <td style={{ padding: '14px 16px', fontSize: 13, color: '#06d6a0', fontWeight: 600 }}>
                        {club.rake}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', gap: 2 }}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              size={12}
                              color={s <= club.traffic ? '#f59e0b' : '#1e293b'}
                              fill={s <= club.traffic ? '#f59e0b' : 'none'}
                            />
                          ))}
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px', fontSize: 13, color: '#94a3b8' }}>
                        {club.stakes}
                      </td>
                      <td style={{ padding: '14px 16px', fontSize: 13, color: '#94a3b8' }}>
                        {club.players}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <span
                          style={{
                            padding: '4px 10px',
                            borderRadius: 6,
                            fontSize: 11,
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                            background:
                              club.status === 'hot'
                                ? 'rgba(6,214,160,0.1)'
                                : club.status === 'warm'
                                ? 'rgba(245,158,11,0.1)'
                                : 'rgba(71,85,105,0.2)',
                            color:
                              club.status === 'hot'
                                ? '#06d6a0'
                                : club.status === 'warm'
                                ? '#f59e0b'
                                : '#64748b',
                          }}
                        >
                          {club.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Team Summary */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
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
                  marginBottom: 20,
                }}
              >
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>Equipe</h3>
                <button
                  onClick={() => navigate('/team')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#06d6a0',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    fontFamily: 'Outfit, sans-serif',
                  }}
                >
                  Ver tudo <ChevronRight size={14} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {teamMembers.slice(0, 4).map((m) => (
                  <div
                    key={m.name}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ position: 'relative' }}>
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            background: 'rgba(255,255,255,0.05)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 14,
                            fontWeight: 600,
                            color: '#94a3b8',
                          }}
                        >
                          {m.name.split(' ').map((n) => n[0]).join('')}
                        </div>
                        <div
                          style={{
                            position: 'absolute',
                            bottom: -1,
                            right: -1,
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            background: statusColors[m.status],
                            border: '2px solid #040810',
                          }}
                        />
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>
                          {m.name}
                        </div>
                        <div style={{ fontSize: 11, color: '#475569' }}>{m.role}</div>
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: m.pl >= 0 ? '#06d6a0' : '#ef4444',
                      }}
                    >
                      {m.pl >= 0 ? '+' : ''}R${(m.pl / 1000).toFixed(1)}k
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Recent Activity */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              style={{
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: 16,
                padding: 24,
                flex: 1,
              }}
            >
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fff', marginBottom: 20 }}>
                Atividade Recente
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {recentActivity.map((a, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      gap: 12,
                      alignItems: 'flex-start',
                    }}
                  >
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: activityTypeColors[a.type],
                        marginTop: 6,
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.5 }}>{a.text}</p>
                      <p style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>{a.time} atras</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
