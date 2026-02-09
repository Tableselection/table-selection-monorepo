import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Building2,
  Bot,
  Users,
  Palette,
  Megaphone,
  Code2,
  ArrowRight,
  Shield,
  Zap,
  Globe,
  ChevronRight,
} from 'lucide-react';

const features = [
  {
    icon: Building2,
    title: 'Multi-Tenant',
    desc: 'Gerencie multiplas organizacoes com isolamento completo de dados e configuracoes independentes.',
  },
  {
    icon: Bot,
    title: '8 Agentes IA',
    desc: 'Closer, Suporte, Observer, Marketing, Sales, CS, Growth e Onboarding trabalhando 24/7.',
  },
  {
    icon: Users,
    title: 'Team Management',
    desc: 'Controle completo do bankroll, P&L e sessoes de cada membro da sua equipe.',
  },
  {
    icon: Palette,
    title: 'White-Label',
    desc: 'Marca propria, cores customizadas, dominio personalizado e experiencia unica para seus jogadores.',
  },
  {
    icon: Megaphone,
    title: 'Marketing IA',
    desc: 'Geracao automatica de conteudo, calendario editorial e campanhas multicanal.',
  },
  {
    icon: Code2,
    title: 'API Completa',
    desc: 'REST API documentada para integracoes customizadas, webhooks e automacoes externas.',
  },
];

const logos = ['ClubGG', 'PPPoker', 'PokerBros', 'Suprema', 'UPoker'];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', background: '#040810', fontFamily: 'Outfit, sans-serif' }}>
      {/* Nav */}
      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '20px 48px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          backdropFilter: 'blur(12px)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          background: 'rgba(4,8,16,0.85)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: 18,
              color: '#040810',
            }}
          >
            TS
          </div>
          <span style={{ fontSize: 20, fontWeight: 700, color: '#fff' }}>
            Table Selection
          </span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
              color: '#040810',
              padding: '3px 8px',
              borderRadius: 6,
              letterSpacing: '0.5px',
            }}
          >
            ENTERPRISE
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <a
            href="#features"
            style={{ color: '#94a3b8', textDecoration: 'none', fontSize: 14, fontWeight: 500 }}
          >
            Recursos
          </a>
          <a
            onClick={() => navigate('/pricing')}
            style={{
              color: '#94a3b8',
              textDecoration: 'none',
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Precos
          </a>
          <button
            onClick={() => navigate('/auth')}
            style={{
              background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
              color: '#040810',
              border: 'none',
              padding: '10px 24px',
              borderRadius: 10,
              fontWeight: 600,
              fontSize: 14,
              cursor: 'pointer',
              fontFamily: 'Outfit, sans-serif',
            }}
          >
            Entrar
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '120px 24px 80px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Glow effects */}
        <div
          style={{
            position: 'absolute',
            top: '-200px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 600,
            height: 600,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(6,214,160,0.08) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '-100px',
            right: '10%',
            width: 400,
            height: 400,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(14,165,233,0.06) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: 'rgba(6,214,160,0.1)',
              border: '1px solid rgba(6,214,160,0.2)',
              padding: '8px 16px',
              borderRadius: 50,
              marginBottom: 32,
            }}
          >
            <Zap size={14} color="#06d6a0" />
            <span style={{ color: '#06d6a0', fontSize: 13, fontWeight: 500 }}>
              Plataforma Enterprise para Poker
            </span>
          </div>

          <h1
            style={{
              fontSize: 'clamp(40px, 6vw, 72px)',
              fontWeight: 900,
              lineHeight: 1.1,
              marginBottom: 24,
              background: 'linear-gradient(135deg, #0ea5e9, #06d6a0)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              maxWidth: 800,
            }}
          >
            Table Selection Enterprise
          </h1>

          <p
            style={{
              fontSize: 'clamp(18px, 2.5vw, 24px)',
              color: '#94a3b8',
              fontWeight: 400,
              maxWidth: 600,
              margin: '0 auto 48px',
              lineHeight: 1.6,
            }}
          >
            Para clubes e times de poker que buscam tecnologia de ponta, automacao total e
            resultados excepcionais.
          </p>

          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/auth')}
              style={{
                background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
                color: '#040810',
                border: 'none',
                padding: '16px 40px',
                borderRadius: 12,
                fontWeight: 700,
                fontSize: 16,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontFamily: 'Outfit, sans-serif',
                transition: 'transform 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-2px)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
            >
              Comecar agora
              <ArrowRight size={18} />
            </button>
            <button
              onClick={() => navigate('/pricing')}
              style={{
                background: 'rgba(255,255,255,0.05)',
                color: '#e2e8f0',
                border: '1px solid rgba(255,255,255,0.1)',
                padding: '16px 40px',
                borderRadius: 12,
                fontWeight: 600,
                fontSize: 16,
                cursor: 'pointer',
                fontFamily: 'Outfit, sans-serif',
                transition: 'border-color 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(6,214,160,0.4)')}
              onMouseLeave={(e) =>
                (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)')
              }
            >
              Fale com vendas
            </button>
          </div>
        </motion.div>
      </section>

      {/* Logos */}
      <section
        style={{
          padding: '40px 24px 80px',
          textAlign: 'center',
        }}
      >
        <p
          style={{
            color: '#475569',
            fontSize: 13,
            fontWeight: 500,
            letterSpacing: '2px',
            textTransform: 'uppercase',
            marginBottom: 32,
          }}
        >
          Integrado com as principais plataformas
        </p>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 48,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          {logos.map((name) => (
            <div
              key={name}
              style={{
                padding: '12px 28px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: 10,
                color: '#475569',
                fontSize: 16,
                fontWeight: 600,
                letterSpacing: '0.5px',
              }}
            >
              {name}
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        style={{
          padding: '80px 24px',
          maxWidth: 1200,
          margin: '0 auto',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <h2
            style={{
              fontSize: 'clamp(28px, 4vw, 42px)',
              fontWeight: 800,
              color: '#fff',
              marginBottom: 16,
            }}
          >
            Tudo que seu time precisa
          </h2>
          <p style={{ color: '#64748b', fontSize: 18, maxWidth: 500, margin: '0 auto' }}>
            Ferramentas enterprise para dominar as mesas de poker online.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: 24,
          }}
        >
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              style={{
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: 16,
                padding: 32,
                transition: 'border-color 0.3s, background 0.3s',
                cursor: 'default',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'rgba(6,214,160,0.3)';
                e.currentTarget.style.background = 'rgba(6,214,160,0.03)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: 'linear-gradient(135deg, rgba(6,214,160,0.15), rgba(14,165,233,0.15))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 20,
                }}
              >
                <f.icon size={22} color="#06d6a0" />
              </div>
              <h3 style={{ fontSize: 20, fontWeight: 700, color: '#fff', marginBottom: 10 }}>
                {f.title}
              </h3>
              <p style={{ color: '#64748b', fontSize: 15, lineHeight: 1.7 }}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section
        style={{
          padding: '80px 24px 120px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            maxWidth: 700,
            margin: '0 auto',
            background: 'linear-gradient(135deg, rgba(6,214,160,0.08), rgba(14,165,233,0.08))',
            border: '1px solid rgba(6,214,160,0.15)',
            borderRadius: 24,
            padding: '64px 40px',
          }}
        >
          <Shield size={40} color="#06d6a0" style={{ marginBottom: 24 }} />
          <h2
            style={{
              fontSize: 'clamp(24px, 3vw, 36px)',
              fontWeight: 800,
              color: '#fff',
              marginBottom: 16,
            }}
          >
            Pronto para escalar seu time?
          </h2>
          <p
            style={{
              color: '#94a3b8',
              fontSize: 17,
              maxWidth: 500,
              margin: '0 auto 40px',
              lineHeight: 1.7,
            }}
          >
            Fale com nosso time de vendas e descubra como o Table Selection Enterprise pode
            transformar sua operacao.
          </p>
          <button
            onClick={() => navigate('/pricing')}
            style={{
              background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
              color: '#040810',
              border: 'none',
              padding: '16px 48px',
              borderRadius: 12,
              fontWeight: 700,
              fontSize: 16,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontFamily: 'Outfit, sans-serif',
            }}
          >
            Fale com vendas
            <ChevronRight size={18} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          padding: '32px 48px',
          borderTop: '1px solid rgba(255,255,255,0.06)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <span style={{ color: '#334155', fontSize: 13 }}>
          2024 Table Selection Enterprise. Todos os direitos reservados.
        </span>
        <div style={{ display: 'flex', gap: 24 }}>
          <a href="#" style={{ color: '#475569', fontSize: 13, textDecoration: 'none' }}>
            Termos
          </a>
          <a href="#" style={{ color: '#475569', fontSize: 13, textDecoration: 'none' }}>
            Privacidade
          </a>
          <a href="#" style={{ color: '#475569', fontSize: 13, textDecoration: 'none' }}>
            Contato
          </a>
        </div>
      </footer>
    </div>
  );
}
