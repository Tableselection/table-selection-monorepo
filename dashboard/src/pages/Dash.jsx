import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Zap,
  LayoutGrid,
  Bell,
  Fish,
  BarChart3,
  Search,
  Filter,
  ChevronDown,
  LogOut,
  ArrowUpRight,
  AlertCircle,
  TrendingUp,
  Clock,
  Star,
  Settings,
} from 'lucide-react';

// --- Demo Data ---
const APPS = ['PPPoker', 'PokerBros', 'ClubGG', 'Suprema', 'UPoker'];
const STAKES_LIST = ['NL2', 'NL5', 'NL10', 'NL25', 'NL50', 'NL100', 'NL200', 'PLO10', 'PLO25', 'PLO50'];
const MODALITIES = ['NLH', 'PLO', 'PLO5', 'OFC', 'MTT'];

function generateClubs() {
  const clubs = [];
  const names = [
    'Dragon Club', 'Royal Flush', 'Shark Tank', 'Golden Aces', 'Nit Busters',
    'High Rollers', 'Pocket Kings', 'River Rats', 'Full House', 'All In Club',
    'Diamond League', 'Bluff Masters', 'Whale Pool', 'Grinders Hub', 'Fish Pond',
    'Action Tables', 'Card Sharks', 'Stack City', 'Poker Palace', 'The Nuts',
    'Chip Leaders', 'Final Table', 'Donkey Kong', 'Suited Aces', 'Big Blind Club',
    'Muck City', 'Pot Odds', 'Value Town', 'Tilt Masters', 'Check Raise',
  ];
  for (let i = 0; i < 30; i++) {
    const fishScore = Math.round((Math.random() * 8 + 1.5) * 10) / 10;
    clubs.push({
      id: i + 1,
      name: names[i],
      app: APPS[Math.floor(Math.random() * APPS.length)],
      stakes: STAKES_LIST[Math.floor(Math.random() * STAKES_LIST.length)],
      modalidade: MODALITIES[Math.floor(Math.random() * MODALITIES.length)],
      fishScore: Math.min(fishScore, 10),
      players: Math.floor(Math.random() * 180 + 20),
      rakeback: Math.floor(Math.random() * 30 + 10),
      traffic: Math.floor(Math.random() * 5 + 1),
      union: `U${Math.floor(Math.random() * 900 + 100)}`,
    });
  }
  return clubs.sort((a, b) => b.fishScore - a.fishScore);
}

const CLUBS = generateClubs();

function generateAlerts() {
  const templates = [
    { text: 'Mesa NL50 com fish score 9.2 detectada!', type: 'hot' },
    { text: 'Novo clube adicionado: Whale Pool (PokerBros)', type: 'info' },
    { text: 'Fish score subiu para 8.7 em Dragon Club', type: 'up' },
    { text: 'Mesa PLO25 com 4 recreativos online', type: 'hot' },
    { text: 'Alerta: mesa NL100 com score 9.5!', type: 'hot' },
    { text: 'Relatorio diario disponivel', type: 'info' },
    { text: 'Royal Flush atingiu fish score 8.1', type: 'up' },
  ];
  return templates.slice(0, 5).map((a, i) => ({
    ...a,
    id: i,
    time: `${Math.floor(Math.random() * 59 + 1)}min atras`,
  }));
}

const ALERTS = generateAlerts();

function getFishScoreColor(score) {
  if (score >= 7) return '#06d6a0';
  if (score >= 4) return '#f59e0b';
  return '#ef4444';
}

function getFishScoreBg(score) {
  if (score >= 7) return 'rgba(6,214,160,0.12)';
  if (score >= 4) return 'rgba(245,158,11,0.12)';
  return 'rgba(239,68,68,0.12)';
}

export default function Dash() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterApp, setFilterApp] = useState('');
  const [filterStakes, setFilterStakes] = useState('');
  const [filterMod, setFilterMod] = useState('');
  const [sortByFish, setSortByFish] = useState(true);
  const [showAlerts, setShowAlerts] = useState(true);

  const user = JSON.parse(localStorage.getItem('ts_pro_user') || '{"name":"Jogador","plan":"pro"}');

  const filteredClubs = useMemo(() => {
    let result = [...CLUBS];
    if (searchTerm) {
      const s = searchTerm.toLowerCase();
      result = result.filter(
        (c) => c.name.toLowerCase().includes(s) || c.app.toLowerCase().includes(s)
      );
    }
    if (filterApp) result = result.filter((c) => c.app === filterApp);
    if (filterStakes) result = result.filter((c) => c.stakes === filterStakes);
    if (filterMod) result = result.filter((c) => c.modalidade === filterMod);
    if (sortByFish) {
      result.sort((a, b) => b.fishScore - a.fishScore);
    }
    return result;
  }, [searchTerm, filterApp, filterStakes, filterMod, sortByFish]);

  const avgFish = useMemo(
    () => (CLUBS.reduce((a, c) => a + c.fishScore, 0) / CLUBS.length).toFixed(1),
    []
  );

  const handleLogout = () => {
    localStorage.removeItem('ts_pro_token');
    localStorage.removeItem('ts_pro_user');
    navigate('/');
  };

  const statCards = [
    { label: 'Mesas Ativas', value: CLUBS.length, icon: <LayoutGrid size={20} />, color: '#0ea5e9' },
    { label: 'Fish Score Medio', value: avgFish, icon: <Fish size={20} />, color: '#06d6a0' },
    { label: 'Alertas Hoje', value: ALERTS.length, icon: <Bell size={20} />, color: '#f59e0b' },
    { label: 'Clubes Monitorados', value: '78+', icon: <BarChart3 size={20} />, color: '#a78bfa' },
  ];

  const selectStyle = {
    padding: '10px 14px',
    borderRadius: 10,
    border: '1px solid rgba(255,255,255,0.08)',
    background: 'rgba(255,255,255,0.03)',
    color: '#e2e8f0',
    fontFamily: 'Outfit',
    fontSize: 13,
    outline: 'none',
    cursor: 'pointer',
    minWidth: 120,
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
          <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.5px' }}>
            Table Selection{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Pro
            </span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {/* Alert toggle */}
          <button
            onClick={() => setShowAlerts(!showAlerts)}
            style={{
              position: 'relative',
              background: 'none',
              border: 'none',
              color: showAlerts ? '#06d6a0' : '#64748b',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <Bell size={20} />
            <span
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: '#06d6a0',
                border: '2px solid #040810',
              }}
            />
          </button>

          {/* Admin link */}
          <button
            onClick={() => navigate('/admin')}
            style={{
              background: 'none',
              border: 'none',
              color: '#64748b',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <Settings size={20} />
          </button>

          {/* User info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: 'linear-gradient(135deg, rgba(6,214,160,0.2), rgba(14,165,233,0.2))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
                fontWeight: 700,
                color: '#06d6a0',
              }}
            >
              {user.name?.charAt(0)?.toUpperCase() || 'P'}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{user.name}</div>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 6,
                  background: 'linear-gradient(135deg, rgba(6,214,160,0.15), rgba(14,165,233,0.15))',
                  color: '#06d6a0',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                Pro
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            style={{
              background: 'none',
              border: 'none',
              color: '#64748b',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {/* Main content */}
      <div
        style={{
          display: 'flex',
          gap: 0,
          maxWidth: 1600,
          margin: '0 auto',
        }}
      >
        {/* Left: main area */}
        <div style={{ flex: 1, padding: '28px 32px', minWidth: 0 }}>
          {/* Stats */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 16,
              marginBottom: 28,
            }}
          >
            {statCards.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, duration: 0.4 }}
                style={{
                  padding: '22px 24px',
                  borderRadius: 14,
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ fontSize: 13, color: '#94a3b8', fontWeight: 500 }}>{s.label}</span>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: `${s.color}15`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: s.color,
                    }}
                  >
                    {s.icon}
                  </div>
                </div>
                <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-1px' }}>{s.value}</div>
              </motion.div>
            ))}
          </div>

          {/* Filters */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 20,
              flexWrap: 'wrap',
            }}
          >
            <div
              style={{
                flex: 1,
                minWidth: 200,
                position: 'relative',
              }}
            >
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: 14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#64748b',
                }}
              />
              <input
                type="text"
                placeholder="Buscar clubes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px 10px 40px',
                  borderRadius: 10,
                  border: '1px solid rgba(255,255,255,0.08)',
                  background: 'rgba(255,255,255,0.03)',
                  color: '#e2e8f0',
                  fontFamily: 'Outfit',
                  fontSize: 13,
                  outline: 'none',
                }}
              />
            </div>

            <select value={filterApp} onChange={(e) => setFilterApp(e.target.value)} style={selectStyle}>
              <option value="">Todas Apps</option>
              {APPS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>

            <select value={filterStakes} onChange={(e) => setFilterStakes(e.target.value)} style={selectStyle}>
              <option value="">Todos Stakes</option>
              {STAKES_LIST.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select value={filterMod} onChange={(e) => setFilterMod(e.target.value)} style={selectStyle}>
              <option value="">Modalidade</option>
              {MODALITIES.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>

            <button
              onClick={() => setSortByFish(!sortByFish)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '10px 16px',
                borderRadius: 10,
                border: `1px solid ${sortByFish ? 'rgba(6,214,160,0.3)' : 'rgba(255,255,255,0.08)'}`,
                background: sortByFish ? 'rgba(6,214,160,0.08)' : 'rgba(255,255,255,0.03)',
                color: sortByFish ? '#06d6a0' : '#94a3b8',
                fontFamily: 'Outfit',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Fish size={14} /> Fish Score
              <ChevronDown size={14} style={{ transform: sortByFish ? 'rotate(0)' : 'rotate(180deg)' }} />
            </button>
          </div>

          {/* Table */}
          <div
            style={{
              borderRadius: 14,
              border: '1px solid rgba(255,255,255,0.06)',
              overflow: 'hidden',
            }}
          >
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 800 }}>
                <thead>
                  <tr
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      borderBottom: '1px solid rgba(255,255,255,0.06)',
                    }}
                  >
                    {['#', 'Clube', 'App', 'Stakes', 'Mod', 'Fish Score', 'Players', 'RB%', 'Union', 'Traffic'].map(
                      (h) => (
                        <th
                          key={h}
                          style={{
                            padding: '14px 16px',
                            textAlign: 'left',
                            fontSize: 11,
                            fontWeight: 700,
                            color: '#64748b',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {filteredClubs.map((club, idx) => (
                    <tr
                      key={club.id}
                      style={{
                        borderBottom: '1px solid rgba(255,255,255,0.03)',
                        background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
                        transition: 'background 0.15s',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(6,214,160,0.03)')}
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background =
                          idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)')
                      }
                    >
                      <td style={{ padding: '12px 16px', fontSize: 13, color: '#64748b', fontWeight: 500 }}>
                        {idx + 1}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 14, fontWeight: 600 }}>{club.name}</span>
                          {club.fishScore >= 8.5 && (
                            <Star size={12} style={{ color: '#f59e0b', fill: '#f59e0b' }} />
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span
                          style={{
                            padding: '4px 10px',
                            borderRadius: 6,
                            background: 'rgba(14,165,233,0.1)',
                            color: '#0ea5e9',
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          {club.app}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600 }}>{club.stakes}</td>
                      <td style={{ padding: '12px 16px', fontSize: 13, color: '#94a3b8' }}>{club.modalidade}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '5px 12px',
                            borderRadius: 8,
                            background: getFishScoreBg(club.fishScore),
                            color: getFishScoreColor(club.fishScore),
                            fontSize: 14,
                            fontWeight: 700,
                          }}
                        >
                          <Fish size={13} />
                          {club.fishScore.toFixed(1)}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: 13, color: '#94a3b8' }}>{club.players}</td>
                      <td style={{ padding: '12px 16px', fontSize: 13, color: '#06d6a0', fontWeight: 600 }}>
                        {club.rakeback}%
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: 13, color: '#64748b' }}>{club.union}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: 2 }}>
                          {[...Array(5)].map((_, ti) => (
                            <div
                              key={ti}
                              style={{
                                width: 6,
                                height: 16,
                                borderRadius: 2,
                                background:
                                  ti < club.traffic
                                    ? 'linear-gradient(180deg, #06d6a0, #0ea5e9)'
                                    : 'rgba(255,255,255,0.06)',
                              }}
                            />
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredClubs.length === 0 && (
              <div style={{ padding: 48, textAlign: 'center', color: '#64748b' }}>
                <Fish size={32} style={{ marginBottom: 12, opacity: 0.3 }} />
                <div style={{ fontSize: 14 }}>Nenhum clube encontrado com esses filtros.</div>
              </div>
            )}
          </div>

          <div style={{ padding: '16px 0', fontSize: 12, color: '#475569' }}>
            Mostrando {filteredClubs.length} de {CLUBS.length} clubes
          </div>
        </div>

        {/* Right: Alerts sidebar */}
        {showAlerts && (
          <motion.aside
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              width: 320,
              borderLeft: '1px solid rgba(255,255,255,0.05)',
              padding: '28px 20px',
              flexShrink: 0,
              overflowY: 'auto',
              maxHeight: 'calc(100vh - 65px)',
              position: 'sticky',
              top: 65,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bell size={16} color="#06d6a0" /> Alertas
              </h3>
              <span
                style={{
                  padding: '3px 10px',
                  borderRadius: 10,
                  background: 'rgba(6,214,160,0.12)',
                  color: '#06d6a0',
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                {ALERTS.length} novos
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {ALERTS.map((alert) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: alert.id * 0.08 }}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 12,
                    background:
                      alert.type === 'hot'
                        ? 'rgba(6,214,160,0.05)'
                        : alert.type === 'up'
                        ? 'rgba(14,165,233,0.05)'
                        : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${
                      alert.type === 'hot'
                        ? 'rgba(6,214,160,0.12)'
                        : alert.type === 'up'
                        ? 'rgba(14,165,233,0.12)'
                        : 'rgba(255,255,255,0.05)'
                    }`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        background:
                          alert.type === 'hot'
                            ? 'rgba(6,214,160,0.15)'
                            : alert.type === 'up'
                            ? 'rgba(14,165,233,0.15)'
                            : 'rgba(255,255,255,0.06)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        marginTop: 1,
                      }}
                    >
                      {alert.type === 'hot' && <AlertCircle size={14} color="#06d6a0" />}
                      {alert.type === 'up' && <TrendingUp size={14} color="#0ea5e9" />}
                      {alert.type === 'info' && <Bell size={14} color="#94a3b8" />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.4 }}>{alert.text}</div>
                      <div
                        style={{
                          fontSize: 11,
                          color: '#64748b',
                          marginTop: 6,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <Clock size={10} /> {alert.time}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <button
              style={{
                width: '100%',
                marginTop: 16,
                padding: '12px',
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.06)',
                background: 'transparent',
                color: '#94a3b8',
                fontFamily: 'Outfit',
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              Ver todos os alertas <ArrowUpRight size={14} />
            </button>
          </motion.aside>
        )}
      </div>
    </div>
  );
}
