import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Table2, Filter, Layers, ArrowRight, Zap } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Table2 size={32} color="#06d6a0" />,
      title: 'Mesas ao Vivo',
      desc: 'Visualize todas as mesas abertas em tempo real nas principais plataformas de poker online.'
    },
    {
      icon: <Filter size={32} color="#06d6a0" />,
      title: 'Filtros Inteligentes',
      desc: 'Filtre por app, stakes, modalidade e encontre exatamente o que procura em segundos.'
    },
    {
      icon: <Layers size={32} color="#06d6a0" />,
      title: 'Multi-Plataforma',
      desc: 'PPPoker, PokerBros, ClubGG, Suprema e UPoker reunidos em um unico painel.'
    }
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Navbar */}
      <nav style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 40px',
        borderBottom: '1px solid rgba(255,255,255,0.05)'
      }}>
        <div style={{
          fontSize: '20px',
          fontWeight: 700,
          background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          Table Selection
        </div>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <button
            onClick={() => navigate('/auth')}
            style={{
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.15)',
              color: '#e2e8f0',
              padding: '8px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontFamily: 'Outfit',
              fontSize: '14px',
              fontWeight: 500,
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => { e.target.style.borderColor = '#06d6a0'; e.target.style.color = '#06d6a0'; }}
            onMouseLeave={e => { e.target.style.borderColor = 'rgba(255,255,255,0.15)'; e.target.style.color = '#e2e8f0'; }}
          >
            Entrar
          </button>
          <button
            onClick={() => navigate('/auth')}
            style={{
              background: 'linear-gradient(135deg, #06d6a0, #059669)',
              border: 'none',
              color: '#040810',
              padding: '8px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontFamily: 'Outfit',
              fontSize: '14px',
              fontWeight: 600,
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => e.target.style.opacity = '0.9'}
            onMouseLeave={e => e.target.style.opacity = '1'}
          >
            Criar Conta
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '80px 24px 60px',
        position: 'relative'
      }}>
        {/* Background glow effect */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '600px',
          height: '400px',
          background: 'radial-gradient(ellipse, rgba(6,214,160,0.08) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(6,214,160,0.08)',
          border: '1px solid rgba(6,214,160,0.2)',
          borderRadius: '100px',
          padding: '6px 16px',
          marginBottom: '32px',
          fontSize: '13px',
          fontWeight: 500,
          color: '#06d6a0'
        }}>
          <Zap size={14} />
          Light Version -- Gratis para sempre
        </div>

        <h1 style={{
          fontSize: 'clamp(36px, 6vw, 72px)',
          fontWeight: 700,
          lineHeight: 1.1,
          marginBottom: '24px',
          background: 'linear-gradient(135deg, #06d6a0 0%, #0ea5e9 50%, #06d6a0 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          maxWidth: '700px'
        }}>
          Table Selection
        </h1>

        <p style={{
          fontSize: 'clamp(16px, 2.5vw, 20px)',
          color: '#94a3b8',
          maxWidth: '520px',
          lineHeight: 1.6,
          marginBottom: '40px',
          fontWeight: 300
        }}>
          Encontre as melhores mesas de poker em segundos. 78+ clubes em 5 plataformas, tudo num unico painel.
        </p>

        <button
          onClick={() => navigate('/auth')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            background: 'linear-gradient(135deg, #06d6a0, #059669)',
            border: 'none',
            color: '#040810',
            padding: '14px 36px',
            borderRadius: '12px',
            cursor: 'pointer',
            fontFamily: 'Outfit',
            fontSize: '16px',
            fontWeight: 600,
            transition: 'all 0.3s',
            boxShadow: '0 0 30px rgba(6,214,160,0.2)'
          }}
          onMouseEnter={e => { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 0 40px rgba(6,214,160,0.3)'; }}
          onMouseLeave={e => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 0 30px rgba(6,214,160,0.2)'; }}
        >
          Comece Gratis <ArrowRight size={18} />
        </button>
      </section>

      {/* Features Section */}
      <section style={{
        padding: '60px 24px 80px',
        maxWidth: '1000px',
        margin: '0 auto',
        width: '100%'
      }}>
        <h2 style={{
          textAlign: 'center',
          fontSize: '28px',
          fontWeight: 600,
          marginBottom: '48px',
          color: '#f1f5f9'
        }}>
          Tudo que voce precisa para comecar
        </h2>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '24px'
        }}>
          {features.map((f, i) => (
            <div
              key={i}
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '16px',
                padding: '32px 28px',
                transition: 'all 0.3s',
                cursor: 'default'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'rgba(6,214,160,0.2)';
                e.currentTarget.style.background = 'rgba(6,214,160,0.03)';
                e.currentTarget.style.transform = 'translateY(-4px)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '12px',
                background: 'rgba(6,214,160,0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '20px'
              }}>
                {f.icon}
              </div>
              <h3 style={{
                fontSize: '18px',
                fontWeight: 600,
                marginBottom: '10px',
                color: '#f1f5f9'
              }}>
                {f.title}
              </h3>
              <p style={{
                fontSize: '14px',
                color: '#94a3b8',
                lineHeight: 1.6,
                fontWeight: 300
              }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Upgrade Banner */}
      <section style={{
        padding: '0 24px 80px',
        maxWidth: '800px',
        margin: '0 auto',
        width: '100%'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, rgba(14,165,233,0.1), rgba(6,214,160,0.05))',
          border: '1px solid rgba(14,165,233,0.2)',
          borderRadius: '16px',
          padding: '36px 32px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px'
        }}>
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '8px'
            }}>
              <Zap size={20} color="#0ea5e9" />
              <span style={{
                fontSize: '18px',
                fontWeight: 600,
                color: '#f1f5f9'
              }}>
                Upgrade para Pro
              </span>
            </div>
            <p style={{
              fontSize: '14px',
              color: '#94a3b8',
              fontWeight: 300
            }}>
              Fish Score, Alertas IA, 3 Agentes dedicados e muito mais.
            </p>
          </div>
          <button
            style={{
              background: 'linear-gradient(135deg, #0ea5e9, #0284c7)',
              border: 'none',
              color: '#fff',
              padding: '12px 28px',
              borderRadius: '10px',
              cursor: 'pointer',
              fontFamily: 'Outfit',
              fontSize: '14px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.2s',
              whiteSpace: 'nowrap'
            }}
            onMouseEnter={e => e.target.style.opacity = '0.9'}
            onMouseLeave={e => e.target.style.opacity = '1'}
          >
            Conhecer Pro <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid rgba(255,255,255,0.05)',
        padding: '24px 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <span style={{
          fontSize: '13px',
          color: '#64748b',
          fontWeight: 300
        }}>
          &copy; {new Date().getFullYear()} Table Selection. Todos os direitos reservados.
        </span>
        <span style={{
          fontSize: '12px',
          color: '#475569',
          fontWeight: 300
        }}>
          Light v1.0.0
        </span>
      </footer>
    </div>
  );
}
