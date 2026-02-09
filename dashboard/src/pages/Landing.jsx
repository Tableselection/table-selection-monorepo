import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Fish,
  Bell,
  Bot,
  FileText,
  ChevronRight,
  Zap,
  Shield,
  TrendingUp,
  Star,
  ArrowRight,
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.6, ease: 'easeOut' },
  }),
};

export default function Landing() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Fish size={28} />,
      title: 'Fish Score',
      desc: 'Algoritmo proprietario que analisa o perfil de cada mesa e classifica de 1 a 10.',
    },
    {
      icon: <Bell size={28} />,
      title: 'Alertas Inteligentes',
      desc: 'Receba notificacoes em tempo real quando mesas lucrativas aparecerem.',
    },
    {
      icon: <Bot size={28} />,
      title: '3 Agentes IA',
      desc: 'Closer, Suporte e Observador trabalhando 24/7 para voce.',
    },
    {
      icon: <FileText size={28} />,
      title: 'Relatorios Diarios',
      desc: 'Resumo completo de oportunidades, tendencias e performance.',
    },
  ];

  const stats = [
    { value: '78+', label: 'Clubes monitorados' },
    { value: '5', label: 'Plataformas' },
    { value: '3', label: 'Agentes IA' },
  ];

  const planFeatures = [
    'Fish Score em tempo real',
    'Alertas inteligentes de mesas',
    '3 Agentes IA dedicados',
    'Relatorios diarios automaticos',
    'Historico completo de mesas',
    'Suporte via WhatsApp',
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#040810', color: '#e2e8f0' }}>
      {/* Nav */}
      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '20px 48px',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          position: 'sticky',
          top: 0,
          background: 'rgba(4,8,16,0.9)',
          backdropFilter: 'blur(20px)',
          zIndex: 100,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Zap size={20} color="#040810" />
          </div>
          <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.5px' }}>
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
        <div style={{ display: 'flex', gap: 32, alignItems: 'center' }}>
          <span
            onClick={() => navigate('/pricing')}
            style={{ cursor: 'pointer', fontSize: 14, fontWeight: 500, color: '#94a3b8' }}
          >
            Planos
          </span>
          <button
            onClick={() => navigate('/auth')}
            style={{
              padding: '10px 24px',
              borderRadius: 10,
              border: '1px solid rgba(6,214,160,0.3)',
              background: 'transparent',
              color: '#06d6a0',
              fontFamily: 'Outfit',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(6,214,160,0.1)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'transparent';
            }}
          >
            Entrar
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section
        style={{
          padding: '120px 48px 80px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Glow effect */}
        <div
          style={{
            position: 'absolute',
            top: '-200px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 800,
            height: 800,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(6,214,160,0.08) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={0}
          style={{
            display: 'inline-block',
            padding: '6px 16px',
            borderRadius: 20,
            background: 'rgba(6,214,160,0.1)',
            border: '1px solid rgba(6,214,160,0.2)',
            fontSize: 13,
            fontWeight: 600,
            color: '#06d6a0',
            marginBottom: 24,
          }}
        >
          Para jogadores serios
        </motion.div>
        <motion.h1
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={1}
          style={{
            fontSize: 72,
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: '-2px',
            marginBottom: 24,
            maxWidth: 800,
            marginLeft: 'auto',
            marginRight: 'auto',
          }}
        >
          Table Selection{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #06d6a0 0%, #0ea5e9 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Pro
          </span>
        </motion.h1>
        <motion.p
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={2}
          style={{
            fontSize: 20,
            color: '#94a3b8',
            maxWidth: 560,
            margin: '0 auto 48px',
            lineHeight: 1.6,
          }}
        >
          A ferramenta definitiva para encontrar as mesas mais lucrativas.
          Fish Score, alertas inteligentes e 3 agentes IA trabalhando por voce.
        </motion.p>
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={3}
          style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}
        >
          <button
            onClick={() => navigate('/auth')}
            style={{
              padding: '16px 36px',
              borderRadius: 12,
              border: 'none',
              background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
              color: '#040810',
              fontFamily: 'Outfit',
              fontSize: 16,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              transition: 'transform 0.2s, box-shadow 0.2s',
              boxShadow: '0 0 30px rgba(6,214,160,0.3)',
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 0 50px rgba(6,214,160,0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 0 30px rgba(6,214,160,0.3)';
            }}
          >
            Comecar Teste Gratis <ArrowRight size={18} />
          </button>
          <button
            onClick={() => navigate('/pricing')}
            style={{
              padding: '16px 36px',
              borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(255,255,255,0.03)',
              color: '#e2e8f0',
              fontFamily: 'Outfit',
              fontSize: 16,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(255,255,255,0.06)';
              e.target.style.borderColor = 'rgba(255,255,255,0.2)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(255,255,255,0.03)';
              e.target.style.borderColor = 'rgba(255,255,255,0.1)';
            }}
          >
            Ver Planos
          </button>
        </motion.div>
      </section>

      {/* Features */}
      <section style={{ padding: '80px 48px', maxWidth: 1200, margin: '0 auto' }}>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 24,
          }}
        >
          {features.map((f, i) => (
            <motion.div
              key={i}
              variants={fadeUp}
              custom={i}
              style={{
                padding: 32,
                borderRadius: 16,
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.06)',
                transition: 'all 0.3s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(6,214,160,0.04)';
                e.currentTarget.style.borderColor = 'rgba(6,214,160,0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 14,
                  background: 'linear-gradient(135deg, rgba(6,214,160,0.15), rgba(14,165,233,0.15))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#06d6a0',
                  marginBottom: 20,
                }}
              >
                {f.icon}
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: '#94a3b8', lineHeight: 1.6 }}>{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Social Proof */}
      <section
        style={{
          padding: '80px 48px',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 80,
            flexWrap: 'wrap',
          }}
        >
          {stats.map((s, i) => (
            <motion.div
              key={i}
              variants={fadeUp}
              custom={i}
              style={{ textAlign: 'center' }}
            >
              <div
                style={{
                  fontSize: 56,
                  fontWeight: 800,
                  background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  lineHeight: 1,
                  marginBottom: 8,
                }}
              >
                {s.value}
              </div>
              <div style={{ fontSize: 16, color: '#94a3b8', fontWeight: 500 }}>{s.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Pricing Preview */}
      <section style={{ padding: '100px 48px', textAlign: 'center' }}>
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          style={{ fontSize: 40, fontWeight: 800, marginBottom: 16, letterSpacing: '-1px' }}
        >
          Pronto para{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            jogar melhor?
          </span>
        </motion.h2>
        <motion.p
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          custom={1}
          style={{ fontSize: 18, color: '#94a3b8', marginBottom: 48 }}
        >
          Comece agora com 7 dias gratis. Sem compromisso.
        </motion.p>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          custom={2}
          style={{
            maxWidth: 420,
            margin: '0 auto',
            padding: 40,
            borderRadius: 20,
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(6,214,160,0.2)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 3,
              background: 'linear-gradient(90deg, #06d6a0, #0ea5e9)',
            }}
          />
          <div style={{ fontSize: 14, fontWeight: 600, color: '#06d6a0', marginBottom: 8 }}>
            PLANO PRO
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 4, marginBottom: 32 }}>
            <span style={{ fontSize: 14, color: '#94a3b8' }}>R$</span>
            <span style={{ fontSize: 56, fontWeight: 800, lineHeight: 1 }}>49</span>
            <span style={{ fontSize: 14, color: '#94a3b8' }}>/mes</span>
          </div>
          <div style={{ textAlign: 'left', marginBottom: 32 }}>
            {planFeatures.map((feat, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '10px 0',
                  borderBottom: i < planFeatures.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                }}
              >
                <div
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 6,
                    background: 'rgba(6,214,160,0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <ChevronRight size={12} color="#06d6a0" />
                </div>
                <span style={{ fontSize: 14, color: '#cbd5e1' }}>{feat}</span>
              </div>
            ))}
          </div>
          <button
            onClick={() => navigate('/auth')}
            style={{
              width: '100%',
              padding: '16px',
              borderRadius: 12,
              border: 'none',
              background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
              color: '#040810',
              fontFamily: 'Outfit',
              fontSize: 16,
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: '0 0 30px rgba(6,214,160,0.2)',
            }}
            onMouseEnter={(e) => {
              e.target.style.boxShadow = '0 0 50px rgba(6,214,160,0.35)';
            }}
            onMouseLeave={(e) => {
              e.target.style.boxShadow = '0 0 30px rgba(6,214,160,0.2)';
            }}
          >
            Comecar Teste Gratis
          </button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer
        style={{
          padding: '40px 48px',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          textAlign: 'center',
          color: '#475569',
          fontSize: 13,
        }}
      >
        Table Selection Pro &copy; {new Date().getFullYear()} — Todos os direitos reservados.
      </footer>
    </div>
  );
}
