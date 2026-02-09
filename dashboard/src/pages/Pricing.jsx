import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, X, ArrowLeft, Star, Zap, Building2, MessageSquare } from 'lucide-react';

const plans = [
  {
    name: 'Pro',
    price: 'R$49',
    period: '/mes',
    description: 'Para jogadores individuais que buscam vantagem competitiva.',
    color: '#0ea5e9',
    highlighted: false,
    features: [
      { text: 'Ate 20 clubes monitorados', included: true },
      { text: '3 Agentes IA (Closer, Support, Observer)', included: true },
      { text: 'Fish Score em tempo real', included: true },
      { text: 'Alertas WhatsApp', included: true },
      { text: 'Dashboard basico', included: true },
      { text: 'Team Management', included: false },
      { text: 'White-Label', included: false },
      { text: 'API access', included: false },
      { text: 'Marketing IA', included: false },
      { text: 'Suporte prioritario', included: false },
    ],
  },
  {
    name: 'Enterprise',
    price: 'R$199',
    period: '/mes',
    description: 'Para times e clubes que precisam de controle total.',
    color: '#06d6a0',
    highlighted: true,
    features: [
      { text: 'Clubes ilimitados', included: true },
      { text: '8 Agentes IA completos', included: true },
      { text: 'Fish Score + Analytics avancado', included: true },
      { text: 'Alertas multicanal', included: true },
      { text: 'Dashboard Enterprise', included: true },
      { text: 'Team Management completo', included: true },
      { text: 'White-Label basico', included: true },
      { text: 'API access (10k req/dia)', included: true },
      { text: 'Marketing IA (14 posts/semana)', included: true },
      { text: 'Suporte prioritario 24/7', included: true },
    ],
  },
  {
    name: 'Custom',
    price: 'Sob consulta',
    period: '',
    description: 'Para operacoes de grande escala com necessidades especificas.',
    color: '#8b5cf6',
    highlighted: false,
    features: [
      { text: 'Tudo do Enterprise', included: true },
      { text: 'Agentes IA customizados', included: true },
      { text: 'Infraestrutura dedicada', included: true },
      { text: 'White-Label completo', included: true },
      { text: 'API ilimitada', included: true },
      { text: 'Integracao sob medida', included: true },
      { text: 'SLA garantido 99.9%', included: true },
      { text: 'Account Manager dedicado', included: true },
      { text: 'Treinamento presencial', included: true },
      { text: 'Consultoria estrategica', included: true },
    ],
  },
];

export default function Pricing() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#040810',
        fontFamily: 'Outfit, sans-serif',
        padding: '0 24px',
      }}
    >
      {/* Nav */}
      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '20px 24px',
          maxWidth: 1200,
          margin: '0 auto',
        }}
      >
        <button
          onClick={() => navigate('/')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: 'none',
            border: 'none',
            color: '#94a3b8',
            fontSize: 14,
            fontWeight: 500,
            cursor: 'pointer',
            fontFamily: 'Outfit, sans-serif',
          }}
        >
          <ArrowLeft size={16} />
          Voltar
        </button>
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
      </nav>

      {/* Header */}
      <div
        style={{
          textAlign: 'center',
          padding: '60px 0 80px',
          maxWidth: 600,
          margin: '0 auto',
        }}
      >
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <h1
            style={{
              fontSize: 'clamp(32px, 5vw, 48px)',
              fontWeight: 900,
              color: '#fff',
              marginBottom: 16,
            }}
          >
            Escolha seu plano
          </h1>
          <p style={{ color: '#64748b', fontSize: 18, lineHeight: 1.6 }}>
            Comece gratis por 7 dias. Sem compromisso, cancele quando quiser.
          </p>
        </motion.div>
      </div>

      {/* Plans */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 24,
          maxWidth: 1100,
          margin: '0 auto',
          paddingBottom: 100,
          alignItems: 'start',
        }}
      >
        {plans.map((plan, i) => (
          <motion.div
            key={plan.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
            style={{
              background: plan.highlighted
                ? 'rgba(6,214,160,0.04)'
                : 'rgba(255,255,255,0.02)',
              border: plan.highlighted
                ? '2px solid rgba(6,214,160,0.3)'
                : '1px solid rgba(255,255,255,0.06)',
              borderRadius: 20,
              padding: 36,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {plan.highlighted && (
              <div
                style={{
                  position: 'absolute',
                  top: 16,
                  right: 16,
                  background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
                  color: '#040810',
                  padding: '4px 12px',
                  borderRadius: 6,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.5px',
                }}
              >
                POPULAR
              </div>
            )}

            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: `${plan.color}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 20,
              }}
            >
              {plan.name === 'Pro' && <Zap size={22} color={plan.color} />}
              {plan.name === 'Enterprise' && <Building2 size={22} color={plan.color} />}
              {plan.name === 'Custom' && <Star size={22} color={plan.color} />}
            </div>

            <h3 style={{ fontSize: 22, fontWeight: 700, color: '#fff', marginBottom: 8 }}>
              {plan.name}
            </h3>
            <p style={{ color: '#64748b', fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
              {plan.description}
            </p>

            <div style={{ marginBottom: 32 }}>
              <span style={{ fontSize: 42, fontWeight: 900, color: '#fff' }}>{plan.price}</span>
              <span style={{ fontSize: 16, color: '#64748b', fontWeight: 400 }}>{plan.period}</span>
            </div>

            <button
              onClick={() => {
                if (plan.name === 'Custom') {
                  // Contact sales
                } else {
                  navigate('/auth');
                }
              }}
              style={{
                width: '100%',
                padding: '14px',
                background: plan.highlighted
                  ? 'linear-gradient(135deg, #06d6a0, #0ea5e9)'
                  : 'rgba(255,255,255,0.05)',
                color: plan.highlighted ? '#040810' : '#e2e8f0',
                border: plan.highlighted
                  ? 'none'
                  : '1px solid rgba(255,255,255,0.1)',
                borderRadius: 12,
                fontWeight: 700,
                fontSize: 15,
                cursor: 'pointer',
                fontFamily: 'Outfit, sans-serif',
                marginBottom: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              {plan.name === 'Custom' ? (
                <>
                  <MessageSquare size={16} />
                  Fale conosco
                </>
              ) : (
                'Comecar gratis'
              )}
            </button>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {plan.features.map((f, fi) => (
                <div
                  key={fi}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  {f.included ? (
                    <Check size={16} color="#06d6a0" style={{ flexShrink: 0 }} />
                  ) : (
                    <X size={16} color="#334155" style={{ flexShrink: 0 }} />
                  )}
                  <span
                    style={{
                      fontSize: 14,
                      color: f.included ? '#cbd5e1' : '#334155',
                    }}
                  >
                    {f.text}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
