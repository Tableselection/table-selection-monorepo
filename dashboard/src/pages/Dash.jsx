import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Search, Star, ChevronDown, Zap, ArrowRight, Loader2 } from 'lucide-react';
import api from '../services/api';

const APPS = ['Todos', 'PPPoker', 'PokerBros', 'ClubGG', 'Suprema', 'UPoker'];
const STAKES_OPTIONS = ['Todos', 'Low', 'Mid', 'High'];
const MODALIDADES = ['Todos', 'NLH', 'PLO', 'PLO5', 'OFC', 'MTT', 'SNG'];

function TrafficStars({ count }) {
  const stars = parseInt(count) || 0;
  return (
    <div style={{ display: 'flex', gap: '2px' }}>
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={14}
          color={i <= stars ? '#06d6a0' : '#1e293b'}
          fill={i <= stars ? '#06d6a0' : 'none'}
        />
      ))}
    </div>
  );
}

export default function Dash() {
  const navigate = useNavigate();
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ app: 'Todos', stakes: 'Todos', modalidade: 'Todos' });
  const [searchTerm, setSearchTerm] = useState('');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('ts_user')) || {};
    } catch { return {}; }
  })();

  useEffect(() => {
    const token = localStorage.getItem('ts_token');
    if (!token) {
      navigate('/auth');
      return;
    }

    const fetchTables = async () => {
      try {
        const res = await api.get('/tables');
        setTables(res.data.tables || res.data || []);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem('ts_token');
          localStorage.removeItem('ts_user');
          navigate('/auth');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchTables();
  }, [navigate]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('ts_token');
    localStorage.removeItem('ts_user');
    navigate('/auth');
  };

  const filtered = useMemo(() => {
    return tables.filter(t => {
      if (filters.app !== 'Todos' && t.app !== filters.app) return false;
      if (filters.stakes !== 'Todos' && t.stakes !== filters.stakes) return false;
      if (filters.modalidade !== 'Todos') {
        const mods = (t.modalidades || '').split(',').map(m => m.trim());
        if (!mods.includes(filters.modalidade)) return false;
      }
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const matchClub = (t.clube || '').toLowerCase().includes(term);
        const matchApp = (t.app || '').toLowerCase().includes(term);
        if (!matchClub && !matchApp) return false;
      }
      return true;
    });
  }, [tables, filters, searchTerm]);

  const selectStyle = {
    padding: '10px 14px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '10px',
    color: '#e2e8f0',
    fontFamily: 'Outfit',
    fontSize: '13px',
    fontWeight: 400,
    outline: 'none',
    cursor: 'pointer',
    minWidth: '130px',
    appearance: 'none',
    WebkitAppearance: 'none',
    backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%2364748b\' stroke-width=\'2\'%3E%3Cpolyline points=\'6 9 12 15 18 9\'%3E%3C/polyline%3E%3C/svg%3E")',
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 12px center',
    paddingRight: '36px'
  };

  const optionStyle = {
    background: '#0a0f1a',
    color: '#e2e8f0'
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px'
      }}>
        <div style={{
          width: '36px',
          height: '36px',
          border: '3px solid rgba(6,214,160,0.15)',
          borderTopColor: '#06d6a0',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }} />
        <span style={{ color: '#64748b', fontSize: '14px', fontWeight: 300 }}>
          Carregando mesas...
        </span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px 24px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{
          fontSize: '18px',
          fontWeight: 700,
          background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          Table Selection <span style={{
            WebkitTextFillColor: '#64748b',
            fontSize: '12px',
            fontWeight: 400,
            marginLeft: '6px'
          }}>Light</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {user.name && (
            <span style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 400 }}>
              {user.name}
            </span>
          )}
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '8px',
              padding: '8px 14px',
              color: '#94a3b8',
              fontFamily: 'Outfit',
              fontSize: '13px',
              fontWeight: 400,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(239,68,68,0.3)'; e.currentTarget.style.color = '#f87171'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#94a3b8'; }}
          >
            <LogOut size={14} /> Sair
          </button>
        </div>
      </header>

      {/* Filters */}
      <div style={{
        padding: '20px 24px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        alignItems: 'center',
        borderBottom: '1px solid rgba(255,255,255,0.03)'
      }}>
        {/* Search */}
        <div style={{
          position: 'relative',
          flex: isMobile ? '1 1 100%' : '0 1 auto'
        }}>
          <Search size={14} color="#64748b" style={{
            position: 'absolute',
            left: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            pointerEvents: 'none'
          }} />
          <input
            type="text"
            placeholder="Buscar clube..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{
              ...selectStyle,
              paddingLeft: '34px',
              width: isMobile ? '100%' : '200px',
              backgroundImage: 'none',
              paddingRight: '14px'
            }}
          />
        </div>

        <select
          value={filters.app}
          onChange={e => setFilters(f => ({ ...f, app: e.target.value }))}
          style={selectStyle}
        >
          {APPS.map(a => <option key={a} value={a} style={optionStyle}>{a === 'Todos' ? 'App: Todos' : a}</option>)}
        </select>

        <select
          value={filters.stakes}
          onChange={e => setFilters(f => ({ ...f, stakes: e.target.value }))}
          style={selectStyle}
        >
          {STAKES_OPTIONS.map(s => <option key={s} value={s} style={optionStyle}>{s === 'Todos' ? 'Stakes: Todos' : s}</option>)}
        </select>

        <select
          value={filters.modalidade}
          onChange={e => setFilters(f => ({ ...f, modalidade: e.target.value }))}
          style={selectStyle}
        >
          {MODALIDADES.map(m => <option key={m} value={m} style={optionStyle}>{m === 'Todos' ? 'Modalidade: Todas' : m}</option>)}
        </select>

        <span style={{
          fontSize: '12px',
          color: '#64748b',
          fontWeight: 300,
          marginLeft: 'auto'
        }}>
          {filtered.length} {filtered.length === 1 ? 'clube' : 'clubes'}
        </span>
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: '20px 24px' }}>
        {filtered.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            color: '#64748b'
          }}>
            <Search size={40} style={{ marginBottom: '16px', opacity: 0.3 }} />
            <p style={{ fontSize: '16px', fontWeight: 400 }}>Nenhum clube encontrado</p>
            <p style={{ fontSize: '13px', fontWeight: 300, marginTop: '4px' }}>
              Tente ajustar os filtros
            </p>
          </div>
        ) : isMobile ? (
          /* Mobile Cards */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filtered.map((t, i) => (
              <div
                key={i}
                style={{
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: '12px',
                  padding: '16px 18px',
                  transition: 'border-color 0.2s'
                }}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '12px'
                }}>
                  <div>
                    <div style={{
                      fontSize: '15px',
                      fontWeight: 600,
                      color: '#f1f5f9',
                      marginBottom: '4px'
                    }}>
                      {t.clube}
                    </div>
                    <span style={{
                      display: 'inline-block',
                      fontSize: '11px',
                      fontWeight: 500,
                      color: '#06d6a0',
                      background: 'rgba(6,214,160,0.08)',
                      padding: '2px 8px',
                      borderRadius: '4px'
                    }}>
                      {t.app}
                    </span>
                  </div>
                  <TrafficStars count={t.trafego || t.traffic_stars} />
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '8px',
                  fontSize: '12px'
                }}>
                  <div>
                    <span style={{ color: '#64748b' }}>Stakes: </span>
                    <span style={{ color: '#94a3b8', fontWeight: 500 }}>{t.stakes || '-'}</span>
                  </div>
                  <div>
                    <span style={{ color: '#64748b' }}>Rakeback: </span>
                    <span style={{ color: '#94a3b8', fontWeight: 500 }}>{t.rakeback || '-'}</span>
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <span style={{ color: '#64748b' }}>Modalidades: </span>
                    <span style={{ color: '#94a3b8', fontWeight: 500 }}>{t.modalidades || '-'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Desktop Table */
          <div style={{
            overflowX: 'auto',
            borderRadius: '12px',
            border: '1px solid rgba(255,255,255,0.06)'
          }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '13px'
            }}>
              <thead>
                <tr style={{
                  background: 'rgba(255,255,255,0.03)',
                  borderBottom: '1px solid rgba(255,255,255,0.06)'
                }}>
                  {['Clube', 'App', 'Stakes', 'Modalidades', 'Rakeback', 'Trafego'].map(h => (
                    <th
                      key={h}
                      style={{
                        padding: '14px 16px',
                        textAlign: 'left',
                        fontWeight: 600,
                        color: '#94a3b8',
                        fontSize: '12px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((t, i) => (
                  <tr
                    key={i}
                    style={{
                      borderBottom: '1px solid rgba(255,255,255,0.03)',
                      transition: 'background 0.15s',
                      cursor: 'default'
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(6,214,160,0.03)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{
                      padding: '12px 16px',
                      fontWeight: 500,
                      color: '#f1f5f9',
                      whiteSpace: 'nowrap'
                    }}>
                      {t.clube}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        display: 'inline-block',
                        fontSize: '11px',
                        fontWeight: 500,
                        color: '#06d6a0',
                        background: 'rgba(6,214,160,0.08)',
                        padding: '3px 10px',
                        borderRadius: '6px'
                      }}>
                        {t.app}
                      </span>
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      color: '#94a3b8',
                      fontWeight: 400
                    }}>
                      {t.stakes || '-'}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      color: '#94a3b8',
                      fontWeight: 400
                    }}>
                      {t.modalidades || '-'}
                    </td>
                    <td style={{
                      padding: '12px 16px',
                      color: '#94a3b8',
                      fontWeight: 400
                    }}>
                      {t.rakeback || '-'}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <TrafficStars count={t.trafego || t.traffic_stars} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upgrade Banner */}
      <div style={{
        margin: '0 24px 24px',
        background: 'linear-gradient(135deg, rgba(14,165,233,0.08), rgba(6,214,160,0.04))',
        border: '1px solid rgba(14,165,233,0.15)',
        borderRadius: '12px',
        padding: '24px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            background: 'rgba(14,165,233,0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <Zap size={20} color="#0ea5e9" />
          </div>
          <div>
            <div style={{
              fontSize: '15px',
              fontWeight: 600,
              color: '#f1f5f9',
              marginBottom: '2px'
            }}>
              Quer Fish Score e Alertas?
            </div>
            <div style={{
              fontSize: '13px',
              color: '#94a3b8',
              fontWeight: 300
            }}>
              Upgrade para Pro por R$49/mes -- Fish Score, Alertas IA, 3 Agentes dedicados
            </div>
          </div>
        </div>
        <button
          style={{
            background: 'linear-gradient(135deg, #0ea5e9, #0284c7)',
            border: 'none',
            color: '#fff',
            padding: '10px 24px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontFamily: 'Outfit',
            fontSize: '13px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'opacity 0.2s',
            whiteSpace: 'nowrap',
            flexShrink: 0
          }}
          onMouseEnter={e => e.target.style.opacity = '0.9'}
          onMouseLeave={e => e.target.style.opacity = '1'}
        >
          Upgrade Pro <ArrowRight size={14} />
        </button>
      </div>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid rgba(255,255,255,0.03)',
        padding: '16px 24px',
        textAlign: 'center',
        fontSize: '12px',
        color: '#475569',
        fontWeight: 300
      }}>
        Table Selection Light v1.0.0
      </footer>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
