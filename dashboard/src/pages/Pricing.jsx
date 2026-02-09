import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Zap,
  Check,
  X,
  ArrowLeft,
  Crown,
  Fish,
  Bot,
  Bell,
  BarChart3,
  Headphones,
  Megaphone,
  Star,
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: 'easeOut' },
  }),
};

export default function Pricing() {
  const navigate = useNavigate();

  const plans = [
    {
      name: 'Pro',
      price: '49',
      desc: 'Para jogadores que levam poker a serio',
      badge: 'Popular',
      badgeColor: '#06d6a0',
      borderColor: 'rgba(6,214,160,0.25)',
      glowColor: 'rgba(6,214,160,0.08)',
      features: [
        { text: 'Fish Score em tempo real', included: true },
        { text: '3 Agentes IA (Closer, Suporte, Observador)', included: true },
        { text: 'Alertas inteligentes de mesas', included: true },
        { text: 'Historico completo de mesas', included: true },
        { text: 'Relatorios diarios automaticos', included: true },
        { text: '78+ clubes monitorados', included: true },
        { text: '5 plataformas cobertas', included: true },
        { text: 'Suporte via WhatsApp', included: true },
        { text: '8 Agentes IA completos', included: false },
        { text: 'Marketing IA integrado', included: false },
        { text: 'Suporte prioritario 24/7', included: false },
        { text: 'API personalizada', included: false },
      ],
    },
    {
      name: 'VIP',
      price: '99',
      desc: 'Tudo do Pro + recursos exclusivos',
      badge: 'Melhor Valor',
      badgeColor: '#a78bfa',
      borderColor: 'rgba(167,139,250,0.25)',
      glowColor: 'rgba(167,139,250,0.08)',
      features: [
        { text: 'Fish Score em tempo real', included: true },
        { text: '8 Agentes IA completos', included: true },
        { text: 'Alertas inteligentes de mesas', included: true },
        { text: 'Historico completo de mesas', included: true },
        { text: 'Relatorios diarios automaticos', included: true },
        { text: '78+ clubes monitorados', included: true },
        { text: '5 plataformas cobertas', included: true },
        { text: 'Marketing IA integrado', included: true },
        { text: 'Suporte prioritario 24/7', included: true },
        { text: 'API personalizada', included: true },
        { text: 'Dashboard personalizado', included: true },
        { text: 'Consultoria mensal', included: true },
      ],
    },
  ];

  const comparisonRows = [
    { feature: 'Fish Score', pro: 'Sim', vip: 'Sim' },
    { feature: 'Agentes IA', pro: '3', vip: '8' },
    { feature: 'Alertas Inteligentes', pro: 'Sim', vip: 'Sim' },
    { feature: 'Relatorios', pro: 'Diarios', vip: 'Diarios + Semanais' },
    { feature: 'Marketing IA', pro: '-', vip: 'Sim' },
    { feature: 'Suporte', pro: 'WhatsApp', vip: 'Prioritario 24/7' },
    { feature: 'API', pro: '-', vip: 'Personalizada' },
    { feature: 'Consultoria', pro: '-', vip: 'Mensal' },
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
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={() => navigate('/')}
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
              marginRight: 16,
            }}
          >
            <ArrowLeft size={16} /> Voltar
          </button>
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
        <button
          onClick={() => navigate('/auth')}
          style={{
            padding: '10px 24px',
            borderRadius: 10,
            border: 'none',
            background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
            color: '#040810',
            fontFamily: 'Outfit',
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Comecar Gratis
        </button>
      </nav>

      {/* Header */}
      <section style={{ padding: '80px 48px 60px', textAlign: 'center' }}>
        <motion.h1
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          style={{ fontSize: 48, fontWeight: 800, letterSpacing: '-1.5px', marginBottom: 16 }}
        >
          Escolha seu{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            plano
          </span>
        </motion.h1>
        <motion.p
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={1}
          style={{ fontSize: 18, color: '#94a3b8', maxWidth: 500, margin: '0 auto' }}
        >
          7 dias gratis em qualquer plano. Cancele quando quiser.
        </motion.p>
      </section>

      {/* Plan Cards */}
      <section
        style={{
          padding: '0 48px 80px',
          display: 'flex',
          justifyContent: 'center',
          gap: 24,
          flexWrap: 'wrap',
          maxWidth: 960,
          margin: '0 auto',
        }}
      >
        {plans.map((plan, idx) => (
          <motion.div
            key={plan.name}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            custom={idx + 1}
            style={{
              flex: 1,
              minWidth: 340,
              maxWidth: 440,
              padding: 36,
              borderRadius: 20,
              background: plan.glowColor,
              border: `1px solid ${plan.borderColor}`,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Top line */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                background:
                  plan.name === 'Pro'
                    ? 'linear-gradient(90deg, #06d6a0, #0ea5e9)'
                    : 'linear-gradient(90deg, #a78bfa, #ec4899)',
              }}
            />

            {/* Badge */}
            <span
              style={{
                display: 'inline-block',
                padding: '4px 14px',
                borderRadius: 20,
                background: `${plan.badgeColor}20`,
                color: plan.badgeColor,
                fontSize: 11,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: 20,
              }}
            >
              {plan.badge}
            </span>

            <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 6 }}>{plan.name}</h2>
            <p style={{ fontSize: 14, color: '#94a3b8', marginBottom: 24 }}>{plan.desc}</p>

            {/* Price */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 32 }}>
              <span style={{ fontSize: 14, color: '#94a3b8' }}>R$</span>
              <span style={{ fontSize: 52, fontWeight: 800, lineHeight: 1 }}>{plan.price}</span>
              <span style={{ fontSize: 14, color: '#94a3b8' }}>/mes</span>
            </div>

            {/* Features */}
            <div style={{ marginBottom: 32 }}>
              {plan.features.map((f, fi) => (
                <div
                  key={fi}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 0',
                    opacity: f.included ? 1 : 0.35,
                  }}
                >
                  {f.included ? (
                    <div
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 6,
                        background: `${plan.badgeColor}20`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Check size={12} color={plan.badgeColor} />
                    </div>
                  ) : (
                    <div
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 6,
                        background: 'rgba(255,255,255,0.04)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <X size={12} color="#64748b" />
                    </div>
                  )}
                  <span style={{ fontSize: 14, color: f.included ? '#cbd5e1' : '#475569' }}>
                    {f.text}
                  </span>
                </div>
              ))}
            </div>

            {/* CTA */}
            <button
              onClick={() => navigate('/auth')}
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: 12,
                border: 'none',
                background:
                  plan.name === 'Pro'
                    ? 'linear-gradient(135deg, #06d6a0, #0ea5e9)'
                    : 'linear-gradient(135deg, #a78bfa, #ec4899)',
                color: plan.name === 'Pro' ? '#040810' : '#fff',
                fontFamily: 'Outfit',
                fontSize: 16,
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: `0 0 30px ${plan.badgeColor}30`,
              }}
              onMouseEnter={(e) => {
                e.target.style.boxShadow = `0 0 50px ${plan.badgeColor}40`;
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.boxShadow = `0 0 30px ${plan.badgeColor}30`;
                e.target.style.transform = 'translateY(0)';
              }}
            >
              Comecar Teste Gratis
            </button>
          </motion.div>
        ))}
      </section>

      {/* Comparison Table */}
      <section style={{ padding: '0 48px 100px', maxWidth: 800, margin: '0 auto' }}>
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          style={{
            fontSize: 32,
            fontWeight: 800,
            textAlign: 'center',
            marginBottom: 40,
            letterSpacing: '-0.5px',
          }}
        >
          Comparacao detalhada
        </motion.h2>

        <div
          style={{
            borderRadius: 16,
            border: '1px solid rgba(255,255,255,0.06)',
            overflow: 'hidden',
          }}
        >
          {/* Table header */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              background: 'rgba(255,255,255,0.03)',
              borderBottom: '1px solid rgba(255,255,255,0.06)',
              padding: '16px 24px',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              Recurso
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#06d6a0', textAlign: 'center' }}>
              Pro
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#a78bfa', textAlign: 'center' }}>
              VIP
            </div>
          </div>

          {/* Rows */}
          {comparisonRows.map((row, ri) => (
            <div
              key={ri}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                padding: '14px 24px',
                borderBottom: ri < comparisonRows.length - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none',
                background: ri % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
              }}
            >
              <div style={{ fontSize: 14, color: '#cbd5e1', fontWeight: 500 }}>{row.feature}</div>
              <div
                style={{
                  fontSize: 14,
                  textAlign: 'center',
                  color: row.pro === '-' ? '#475569' : '#94a3b8',
                  fontWeight: 500,
                }}
              >
                {row.pro === 'Sim' ? (
                  <Check size={16} color="#06d6a0" style={{ display: 'inline' }} />
                ) : (
                  row.pro
                )}
              </div>
              <div
                style={{
                  fontSize: 14,
                  textAlign: 'center',
                  color: row.vip === '-' ? '#475569' : '#94a3b8',
                  fontWeight: 500,
                }}
              >
                {row.vip === 'Sim' ? (
                  <Check size={16} color="#a78bfa" style={{ display: 'inline' }} />
                ) : (
                  row.vip
                )}
              </div>
            </div>
          ))}
        </div>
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
