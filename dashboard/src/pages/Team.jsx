import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  UserPlus,
  ArrowLeft,
  X,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Hash,
  ChevronRight,
  Search,
  MoreVertical,
  Award,
  Target,
  BarChart3,
  Clock,
  Wallet,
} from 'lucide-react';

const initialMembers = [
  {
    id: 1,
    name: 'Carlos Silva',
    role: 'Captain',
    bankroll: 45000,
    pl: 12450,
    sessions: 142,
    status: 'online',
    email: 'carlos@team.com',
    joined: '2023-06-15',
    avgSession: 3.2,
    bestMonth: 4200,
    tables: 'NL100-NL200',
  },
  {
    id: 2,
    name: 'Ana Santos',
    role: 'Grinder',
    bankroll: 28000,
    pl: 8200,
    sessions: 98,
    status: 'online',
    email: 'ana@team.com',
    joined: '2023-08-20',
    avgSession: 2.8,
    bestMonth: 3100,
    tables: 'NL50-NL100',
  },
  {
    id: 3,
    name: 'Pedro Lima',
    role: 'Grinder',
    bankroll: 15000,
    pl: -1200,
    sessions: 76,
    status: 'away',
    email: 'pedro@team.com',
    joined: '2023-09-10',
    avgSession: 2.1,
    bestMonth: 1800,
    tables: 'NL25-NL50',
  },
  {
    id: 4,
    name: 'Julia Costa',
    role: 'Coach',
    bankroll: 62000,
    pl: 15800,
    sessions: 54,
    status: 'online',
    email: 'julia@team.com',
    joined: '2023-05-01',
    avgSession: 4.5,
    bestMonth: 6200,
    tables: 'NL200-NL500',
  },
  {
    id: 5,
    name: 'Lucas Rocha',
    role: 'Grinder',
    bankroll: 22000,
    pl: 5600,
    sessions: 113,
    status: 'offline',
    email: 'lucas@team.com',
    joined: '2023-07-22',
    avgSession: 2.5,
    bestMonth: 2400,
    tables: 'NL50-NL100',
  },
  {
    id: 6,
    name: 'Marina Oliveira',
    role: 'Grinder',
    bankroll: 18500,
    pl: 3200,
    sessions: 87,
    status: 'online',
    email: 'marina@team.com',
    joined: '2023-10-05',
    avgSession: 2.3,
    bestMonth: 1600,
    tables: 'NL25-NL50',
  },
  {
    id: 7,
    name: 'Rafael Mendes',
    role: 'Analyst',
    bankroll: 35000,
    pl: 9800,
    sessions: 65,
    status: 'away',
    email: 'rafael@team.com',
    joined: '2023-08-01',
    avgSession: 3.8,
    bestMonth: 3800,
    tables: 'NL100-NL200',
  },
  {
    id: 8,
    name: 'Fernanda Alves',
    role: 'Grinder',
    bankroll: 12000,
    pl: -800,
    sessions: 42,
    status: 'offline',
    email: 'fernanda@team.com',
    joined: '2023-11-15',
    avgSession: 1.9,
    bestMonth: 1200,
    tables: 'NL10-NL25',
  },
];

const statusColors = {
  online: '#06d6a0',
  away: '#f59e0b',
  offline: '#475569',
};

const statusLabels = {
  online: 'Online',
  away: 'Ausente',
  offline: 'Offline',
};

export default function Team() {
  const navigate = useNavigate();
  const [members] = useState(initialMembers);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [newMember, setNewMember] = useState({
    name: '',
    email: '',
    role: 'Grinder',
  });

  const filtered = members.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.role.toLowerCase().includes(search.toLowerCase())
  );

  const totalBankroll = members.reduce((sum, m) => sum + m.bankroll, 0);
  const totalPL = members.reduce((sum, m) => sum + m.pl, 0);
  const avgSessions = Math.round(
    members.reduce((sum, m) => sum + m.sessions, 0) / members.length
  );

  const inputStyle = {
    width: '100%',
    padding: '12px 16px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 10,
    color: '#e2e8f0',
    fontSize: 14,
    fontFamily: 'Outfit, sans-serif',
    outline: 'none',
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
          position: 'sticky',
          top: 0,
          zIndex: 50,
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
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h1 style={{ fontSize: 18, fontWeight: 700, color: '#fff' }}>Gestao de Equipe</h1>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#06d6a0',
                  background: 'rgba(6,214,160,0.1)',
                  padding: '2px 10px',
                  borderRadius: 6,
                }}
              >
                {members.length} membros
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 20px',
            background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
            border: 'none',
            borderRadius: 10,
            color: '#040810',
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: 'Outfit, sans-serif',
          }}
        >
          <UserPlus size={16} />
          Adicionar Membro
        </button>
      </header>

      <div style={{ padding: 32, maxWidth: 1440, margin: '0 auto' }}>
        {/* Stats Summary */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 20,
            marginBottom: 32,
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: 14,
              padding: '20px 24px',
              display: 'flex',
              alignItems: 'center',
              gap: 20,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: 'rgba(6,214,160,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Wallet size={22} color="#06d6a0" />
            </div>
            <div>
              <p style={{ fontSize: 13, color: '#64748b', fontWeight: 500, marginBottom: 4 }}>
                Bankroll Total
              </p>
              <p style={{ fontSize: 26, fontWeight: 800, color: '#fff' }}>
                R${(totalBankroll / 1000).toFixed(1)}k
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05, duration: 0.4 }}
            style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: 14,
              padding: '20px 24px',
              display: 'flex',
              alignItems: 'center',
              gap: 20,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: totalPL >= 0 ? 'rgba(6,214,160,0.1)' : 'rgba(239,68,68,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {totalPL >= 0 ? (
                <TrendingUp size={22} color="#06d6a0" />
              ) : (
                <TrendingDown size={22} color="#ef4444" />
              )}
            </div>
            <div>
              <p style={{ fontSize: 13, color: '#64748b', fontWeight: 500, marginBottom: 4 }}>
                P&L Total
              </p>
              <p
                style={{
                  fontSize: 26,
                  fontWeight: 800,
                  color: totalPL >= 0 ? '#06d6a0' : '#ef4444',
                }}
              >
                {totalPL >= 0 ? '+' : ''}R${(totalPL / 1000).toFixed(1)}k
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: 14,
              padding: '20px 24px',
              display: 'flex',
              alignItems: 'center',
              gap: 20,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: 'rgba(14,165,233,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <BarChart3 size={22} color="#0ea5e9" />
            </div>
            <div>
              <p style={{ fontSize: 13, color: '#64748b', fontWeight: 500, marginBottom: 4 }}>
                Media de Sessoes
              </p>
              <p style={{ fontSize: 26, fontWeight: 800, color: '#fff' }}>{avgSessions}</p>
            </div>
          </motion.div>
        </div>

        {/* Search */}
        <div style={{ marginBottom: 24, position: 'relative', maxWidth: 400 }}>
          <Search
            size={16}
            color="#475569"
            style={{ position: 'absolute', left: 14, top: 13 }}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar membro..."
            style={{
              width: '100%',
              padding: '12px 16px 12px 40px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: 10,
              color: '#e2e8f0',
              fontSize: 14,
              fontFamily: 'Outfit, sans-serif',
              outline: 'none',
            }}
          />
        </div>

        {/* Team Table */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5 }}
          style={{
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 16,
            overflow: 'hidden',
          }}
        >
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  {['Nome', 'Cargo', 'Bankroll', 'P&L', 'Sessoes', 'Status', ''].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: '14px 20px',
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
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => (
                  <tr
                    key={m.id}
                    onClick={() => setSelectedMember(m)}
                    style={{
                      borderBottom: '1px solid rgba(255,255,255,0.03)',
                      cursor: 'pointer',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = 'transparent')
                    }
                  >
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ position: 'relative' }}>
                          <div
                            style={{
                              width: 38,
                              height: 38,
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
                            {m.name
                              .split(' ')
                              .map((n) => n[0])
                              .join('')}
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
                        <span style={{ fontSize: 14, fontWeight: 600, color: '#e2e8f0' }}>
                          {m.name}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          padding: '4px 10px',
                          borderRadius: 6,
                          background:
                            m.role === 'Captain'
                              ? 'rgba(245,158,11,0.1)'
                              : m.role === 'Coach'
                              ? 'rgba(139,92,246,0.1)'
                              : m.role === 'Analyst'
                              ? 'rgba(14,165,233,0.1)'
                              : 'rgba(255,255,255,0.05)',
                          color:
                            m.role === 'Captain'
                              ? '#f59e0b'
                              : m.role === 'Coach'
                              ? '#8b5cf6'
                              : m.role === 'Analyst'
                              ? '#0ea5e9'
                              : '#94a3b8',
                        }}
                      >
                        {m.role}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: '16px 20px',
                        fontSize: 14,
                        fontWeight: 600,
                        color: '#e2e8f0',
                      }}
                    >
                      R${m.bankroll.toLocaleString()}
                    </td>
                    <td
                      style={{
                        padding: '16px 20px',
                        fontSize: 14,
                        fontWeight: 700,
                        color: m.pl >= 0 ? '#06d6a0' : '#ef4444',
                      }}
                    >
                      {m.pl >= 0 ? '+' : ''}R${m.pl.toLocaleString()}
                    </td>
                    <td
                      style={{
                        padding: '16px 20px',
                        fontSize: 14,
                        color: '#94a3b8',
                      }}
                    >
                      {m.sessions}
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            background: statusColors[m.status],
                          }}
                        />
                        <span
                          style={{
                            fontSize: 13,
                            color: statusColors[m.status],
                            fontWeight: 500,
                          }}
                        >
                          {statusLabels[m.status]}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <ChevronRight size={16} color="#334155" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>

      {/* Add Member Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(8px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 200,
              padding: 24,
            }}
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: '#0c1220',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 20,
                padding: 32,
                width: '100%',
                maxWidth: 460,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 28,
                }}
              >
                <h2 style={{ fontSize: 20, fontWeight: 700, color: '#fff' }}>
                  Adicionar Membro
                </h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: 'none',
                    borderRadius: 8,
                    padding: 8,
                    cursor: 'pointer',
                    display: 'flex',
                  }}
                >
                  <X size={16} color="#64748b" />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label
                    style={{
                      fontSize: 13,
                      fontWeight: 500,
                      color: '#94a3b8',
                      marginBottom: 6,
                      display: 'block',
                    }}
                  >
                    Nome completo
                  </label>
                  <input
                    value={newMember.name}
                    onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                    placeholder="Ex: Joao Silva"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label
                    style={{
                      fontSize: 13,
                      fontWeight: 500,
                      color: '#94a3b8',
                      marginBottom: 6,
                      display: 'block',
                    }}
                  >
                    Email
                  </label>
                  <input
                    value={newMember.email}
                    onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                    placeholder="joao@team.com"
                    type="email"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label
                    style={{
                      fontSize: 13,
                      fontWeight: 500,
                      color: '#94a3b8',
                      marginBottom: 6,
                      display: 'block',
                    }}
                  >
                    Cargo
                  </label>
                  <select
                    value={newMember.role}
                    onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                    style={{
                      ...inputStyle,
                      appearance: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    <option value="Grinder" style={{ background: '#0c1220' }}>
                      Grinder
                    </option>
                    <option value="Captain" style={{ background: '#0c1220' }}>
                      Captain
                    </option>
                    <option value="Coach" style={{ background: '#0c1220' }}>
                      Coach
                    </option>
                    <option value="Analyst" style={{ background: '#0c1220' }}>
                      Analyst
                    </option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 28 }}>
                <button
                  onClick={() => setShowAddModal(false)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 10,
                    color: '#94a3b8',
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'Outfit, sans-serif',
                  }}
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    // Would add member via API
                    setShowAddModal(false);
                    setNewMember({ name: '', email: '', role: 'Grinder' });
                  }}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
                    border: 'none',
                    borderRadius: 10,
                    color: '#040810',
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'Outfit, sans-serif',
                  }}
                >
                  Adicionar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Member Detail Card */}
      <AnimatePresence>
        {selectedMember && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(8px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 200,
              padding: 24,
            }}
            onClick={() => setSelectedMember(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: '#0c1220',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 20,
                padding: 32,
                width: '100%',
                maxWidth: 520,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 28,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ position: 'relative' }}>
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 14,
                        background: 'linear-gradient(135deg, rgba(6,214,160,0.15), rgba(14,165,233,0.15))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 22,
                        fontWeight: 700,
                        color: '#06d6a0',
                      }}
                    >
                      {selectedMember.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>
                    <div
                      style={{
                        position: 'absolute',
                        bottom: -2,
                        right: -2,
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        background: statusColors[selectedMember.status],
                        border: '3px solid #0c1220',
                      }}
                    />
                  </div>
                  <div>
                    <h2 style={{ fontSize: 20, fontWeight: 700, color: '#fff' }}>
                      {selectedMember.name}
                    </h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          padding: '3px 10px',
                          borderRadius: 6,
                          background:
                            selectedMember.role === 'Captain'
                              ? 'rgba(245,158,11,0.1)'
                              : selectedMember.role === 'Coach'
                              ? 'rgba(139,92,246,0.1)'
                              : selectedMember.role === 'Analyst'
                              ? 'rgba(14,165,233,0.1)'
                              : 'rgba(255,255,255,0.05)',
                          color:
                            selectedMember.role === 'Captain'
                              ? '#f59e0b'
                              : selectedMember.role === 'Coach'
                              ? '#8b5cf6'
                              : selectedMember.role === 'Analyst'
                              ? '#0ea5e9'
                              : '#94a3b8',
                        }}
                      >
                        {selectedMember.role}
                      </span>
                      <span style={{ fontSize: 12, color: '#475569' }}>
                        {selectedMember.email}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedMember(null)}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: 'none',
                    borderRadius: 8,
                    padding: 8,
                    cursor: 'pointer',
                    display: 'flex',
                  }}
                >
                  <X size={16} color="#64748b" />
                </button>
              </div>

              {/* Stats grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 14,
                  marginBottom: 24,
                }}
              >
                <div
                  style={{
                    padding: 16,
                    background: 'rgba(255,255,255,0.03)',
                    borderRadius: 12,
                    border: '1px solid rgba(255,255,255,0.05)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <Wallet size={14} color="#06d6a0" />
                    <span style={{ fontSize: 12, color: '#64748b' }}>Bankroll</span>
                  </div>
                  <span style={{ fontSize: 22, fontWeight: 800, color: '#fff' }}>
                    R${selectedMember.bankroll.toLocaleString()}
                  </span>
                </div>

                <div
                  style={{
                    padding: 16,
                    background: 'rgba(255,255,255,0.03)',
                    borderRadius: 12,
                    border: '1px solid rgba(255,255,255,0.05)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    {selectedMember.pl >= 0 ? (
                      <TrendingUp size={14} color="#06d6a0" />
                    ) : (
                      <TrendingDown size={14} color="#ef4444" />
                    )}
                    <span style={{ fontSize: 12, color: '#64748b' }}>P&L</span>
                  </div>
                  <span
                    style={{
                      fontSize: 22,
                      fontWeight: 800,
                      color: selectedMember.pl >= 0 ? '#06d6a0' : '#ef4444',
                    }}
                  >
                    {selectedMember.pl >= 0 ? '+' : ''}R${selectedMember.pl.toLocaleString()}
                  </span>
                </div>

                <div
                  style={{
                    padding: 16,
                    background: 'rgba(255,255,255,0.03)',
                    borderRadius: 12,
                    border: '1px solid rgba(255,255,255,0.05)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <Hash size={14} color="#0ea5e9" />
                    <span style={{ fontSize: 12, color: '#64748b' }}>Sessoes</span>
                  </div>
                  <span style={{ fontSize: 22, fontWeight: 800, color: '#fff' }}>
                    {selectedMember.sessions}
                  </span>
                </div>

                <div
                  style={{
                    padding: 16,
                    background: 'rgba(255,255,255,0.03)',
                    borderRadius: 12,
                    border: '1px solid rgba(255,255,255,0.05)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <Clock size={14} color="#f59e0b" />
                    <span style={{ fontSize: 12, color: '#64748b' }}>Avg Session (h)</span>
                  </div>
                  <span style={{ fontSize: 22, fontWeight: 800, color: '#fff' }}>
                    {selectedMember.avgSession}
                  </span>
                </div>
              </div>

              {/* Additional info */}
              <div
                style={{
                  padding: 20,
                  background: 'rgba(255,255,255,0.02)',
                  borderRadius: 12,
                  border: '1px solid rgba(255,255,255,0.05)',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    { label: 'Stakes', value: selectedMember.tables },
                    {
                      label: 'Melhor mes',
                      value: `R$${selectedMember.bestMonth.toLocaleString()}`,
                    },
                    { label: 'Membro desde', value: selectedMember.joined },
                  ].map((info) => (
                    <div
                      key={info.label}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span style={{ fontSize: 13, color: '#64748b' }}>{info.label}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>
                        {info.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
