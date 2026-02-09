import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, Mail, Lock, Eye, EyeOff, ChevronDown, ArrowRight } from 'lucide-react';

const organizations = [
  { id: 'org1', name: 'Team Sharks Poker', members: 24 },
  { id: 'org2', name: 'Club Elite BR', members: 18 },
  { id: 'org3', name: 'PokerHouse Pro', members: 32 },
];

export default function Auth() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [orgName, setOrgName] = useState('');
  const [selectedOrg, setSelectedOrg] = useState('');
  const [showOrgDropdown, setShowOrgDropdown] = useState(false);
  const [step, setStep] = useState(1); // 1 = credentials, 2 = org selection

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLogin && step === 1) {
      setStep(2);
      return;
    }
    localStorage.setItem('ts_enterprise_token', 'demo_token_enterprise');
    localStorage.setItem('ts_enterprise_org', selectedOrg || 'org1');
    navigate('/dashboard');
  };

  const inputStyle = {
    width: '100%',
    padding: '14px 16px 14px 48px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 12,
    color: '#e2e8f0',
    fontSize: 15,
    fontFamily: 'Outfit, sans-serif',
    outline: 'none',
    transition: 'border-color 0.2s',
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#040810',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Outfit, sans-serif',
        padding: 24,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background glows */}
      <div
        style={{
          position: 'absolute',
          top: '20%',
          left: '10%',
          width: 500,
          height: 500,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(6,214,160,0.05) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '10%',
          right: '15%',
          width: 400,
          height: 400,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(14,165,233,0.05) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        style={{
          width: '100%',
          maxWidth: 440,
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* Logo */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            marginBottom: 48,
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: 19,
              color: '#040810',
            }}
          >
            TS
          </div>
          <span style={{ fontSize: 22, fontWeight: 700, color: '#fff' }}>Enterprise</span>
        </div>

        {/* Card */}
        <div
          style={{
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 20,
            padding: 40,
          }}
        >
          {step === 1 ? (
            <>
              <h1
                style={{
                  fontSize: 26,
                  fontWeight: 700,
                  color: '#fff',
                  marginBottom: 8,
                  textAlign: 'center',
                }}
              >
                {isLogin ? 'Bem-vindo de volta' : 'Criar conta Enterprise'}
              </h1>
              <p
                style={{
                  color: '#64748b',
                  fontSize: 15,
                  marginBottom: 32,
                  textAlign: 'center',
                }}
              >
                {isLogin
                  ? 'Acesse sua organizacao'
                  : 'Registre sua organizacao para comecar'}
              </p>

              <form onSubmit={handleSubmit}>
                {!isLogin && (
                  <div style={{ marginBottom: 16, position: 'relative' }}>
                    <Building2
                      size={18}
                      color="#475569"
                      style={{ position: 'absolute', left: 16, top: 16 }}
                    />
                    <input
                      type="text"
                      placeholder="Nome da organizacao"
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      style={inputStyle}
                      onFocus={(e) =>
                        (e.target.style.borderColor = 'rgba(6,214,160,0.4)')
                      }
                      onBlur={(e) =>
                        (e.target.style.borderColor = 'rgba(255,255,255,0.08)')
                      }
                    />
                  </div>
                )}

                <div style={{ marginBottom: 16, position: 'relative' }}>
                  <Mail
                    size={18}
                    color="#475569"
                    style={{ position: 'absolute', left: 16, top: 16 }}
                  />
                  <input
                    type="email"
                    placeholder="Email corporativo"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={inputStyle}
                    onFocus={(e) =>
                      (e.target.style.borderColor = 'rgba(6,214,160,0.4)')
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor = 'rgba(255,255,255,0.08)')
                    }
                  />
                </div>

                <div style={{ marginBottom: 24, position: 'relative' }}>
                  <Lock
                    size={18}
                    color="#475569"
                    style={{ position: 'absolute', left: 16, top: 16 }}
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Senha"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={inputStyle}
                    onFocus={(e) =>
                      (e.target.style.borderColor = 'rgba(6,214,160,0.4)')
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor = 'rgba(255,255,255,0.08)')
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: 16,
                      top: 14,
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    {showPassword ? (
                      <EyeOff size={18} color="#475569" />
                    ) : (
                      <Eye size={18} color="#475569" />
                    )}
                  </button>
                </div>

                <button
                  type="submit"
                  style={{
                    width: '100%',
                    padding: '14px',
                    background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
                    color: '#040810',
                    border: 'none',
                    borderRadius: 12,
                    fontWeight: 700,
                    fontSize: 15,
                    cursor: 'pointer',
                    fontFamily: 'Outfit, sans-serif',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                  }}
                >
                  {isLogin ? 'Continuar' : 'Criar organizacao'}
                  <ArrowRight size={16} />
                </button>
              </form>
            </>
          ) : (
            <>
              <h1
                style={{
                  fontSize: 26,
                  fontWeight: 700,
                  color: '#fff',
                  marginBottom: 8,
                  textAlign: 'center',
                }}
              >
                Selecionar organizacao
              </h1>
              <p
                style={{
                  color: '#64748b',
                  fontSize: 15,
                  marginBottom: 32,
                  textAlign: 'center',
                }}
              >
                Escolha a organizacao para acessar
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {organizations.map((org) => (
                  <button
                    key={org.id}
                    onClick={() => {
                      setSelectedOrg(org.id);
                      localStorage.setItem('ts_enterprise_token', 'demo_token_enterprise');
                      localStorage.setItem('ts_enterprise_org', org.id);
                      navigate('/dashboard');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16,
                      padding: '16px 20px',
                      background:
                        selectedOrg === org.id
                          ? 'rgba(6,214,160,0.08)'
                          : 'rgba(255,255,255,0.03)',
                      border:
                        selectedOrg === org.id
                          ? '1px solid rgba(6,214,160,0.3)'
                          : '1px solid rgba(255,255,255,0.06)',
                      borderRadius: 14,
                      cursor: 'pointer',
                      width: '100%',
                      textAlign: 'left',
                      fontFamily: 'Outfit, sans-serif',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      if (selectedOrg !== org.id) {
                        e.currentTarget.style.borderColor = 'rgba(6,214,160,0.2)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedOrg !== org.id) {
                        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                      }
                    }}
                  >
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        background: 'linear-gradient(135deg, rgba(6,214,160,0.15), rgba(14,165,233,0.15))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Building2 size={20} color="#06d6a0" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 15, fontWeight: 600, color: '#fff' }}>
                        {org.name}
                      </div>
                      <div style={{ fontSize: 13, color: '#64748b' }}>
                        {org.members} membros
                      </div>
                    </div>
                    <ArrowRight size={16} color="#475569" />
                  </button>
                ))}
              </div>

              <button
                onClick={() => setStep(1)}
                style={{
                  width: '100%',
                  marginTop: 16,
                  padding: '12px',
                  background: 'transparent',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 12,
                  color: '#94a3b8',
                  fontSize: 14,
                  fontWeight: 500,
                  cursor: 'pointer',
                  fontFamily: 'Outfit, sans-serif',
                }}
              >
                Voltar
              </button>
            </>
          )}

          {step === 1 && (
            <p
              style={{
                textAlign: 'center',
                marginTop: 24,
                color: '#475569',
                fontSize: 14,
              }}
            >
              {isLogin ? 'Nao tem conta? ' : 'Ja tem conta? '}
              <span
                onClick={() => setIsLogin(!isLogin)}
                style={{
                  color: '#06d6a0',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                {isLogin ? 'Criar organizacao' : 'Fazer login'}
              </span>
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
