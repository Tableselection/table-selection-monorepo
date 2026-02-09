import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Eye, EyeOff, ArrowLeft } from 'lucide-react';

export default function Auth() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      // Simulate auth
      await new Promise((r) => setTimeout(r, 1200));
      localStorage.setItem('ts_pro_token', 'demo_token_pro');
      localStorage.setItem('ts_pro_user', JSON.stringify({
        name: form.name || 'Jogador Pro',
        email: form.email,
        plan: 'pro',
      }));
      navigate('/dashboard');
    } catch {
      setError('Erro ao autenticar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '14px 16px',
    borderRadius: 12,
    border: '1px solid rgba(255,255,255,0.08)',
    background: 'rgba(255,255,255,0.03)',
    color: '#e2e8f0',
    fontFamily: 'Outfit',
    fontSize: 15,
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
        padding: 24,
        position: 'relative',
      }}
    >
      {/* Background glow */}
      <div
        style={{
          position: 'absolute',
          top: '20%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 600,
          height: 600,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(6,214,160,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Back button */}
      <button
        onClick={() => navigate('/')}
        style={{
          position: 'absolute',
          top: 24,
          left: 24,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '8px 16px',
          borderRadius: 8,
          border: '1px solid rgba(255,255,255,0.06)',
          background: 'transparent',
          color: '#94a3b8',
          fontFamily: 'Outfit',
          fontSize: 13,
          cursor: 'pointer',
        }}
      >
        <ArrowLeft size={14} /> Voltar
      </button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{
          width: '100%',
          maxWidth: 420,
          padding: 40,
          borderRadius: 20,
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(255,255,255,0.06)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Top gradient line */}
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

        {/* Logo + Pro badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            marginBottom: 8,
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Zap size={22} color="#040810" />
          </div>
        </div>

        <h1
          style={{
            fontSize: 24,
            fontWeight: 700,
            textAlign: 'center',
            marginBottom: 4,
            color: '#e2e8f0',
          }}
        >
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
        </h1>

        {/* Pro badge */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <span
            style={{
              display: 'inline-block',
              padding: '4px 14px',
              borderRadius: 20,
              background: 'linear-gradient(135deg, rgba(6,214,160,0.15), rgba(14,165,233,0.15))',
              border: '1px solid rgba(6,214,160,0.2)',
              fontSize: 11,
              fontWeight: 700,
              color: '#06d6a0',
              letterSpacing: '1px',
              textTransform: 'uppercase',
            }}
          >
            Acesso Premium
          </span>
        </div>

        {/* Toggle */}
        <div
          style={{
            display: 'flex',
            background: 'rgba(255,255,255,0.03)',
            borderRadius: 10,
            padding: 4,
            marginBottom: 28,
            border: '1px solid rgba(255,255,255,0.04)',
          }}
        >
          {['Login', 'Criar Conta'].map((label, idx) => {
            const active = idx === 0 ? isLogin : !isLogin;
            return (
              <button
                key={label}
                onClick={() => setIsLogin(idx === 0)}
                style={{
                  flex: 1,
                  padding: '10px 0',
                  borderRadius: 8,
                  border: 'none',
                  background: active ? 'rgba(6,214,160,0.12)' : 'transparent',
                  color: active ? '#06d6a0' : '#64748b',
                  fontFamily: 'Outfit',
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        {error && (
          <div
            style={{
              padding: '12px 16px',
              borderRadius: 10,
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.2)',
              color: '#f87171',
              fontSize: 13,
              marginBottom: 20,
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#94a3b8', marginBottom: 6 }}>
                Nome
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Seu nome"
                style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = 'rgba(6,214,160,0.4)')}
                onBlur={(e) => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
              />
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#94a3b8', marginBottom: 6 }}>
              Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="seu@email.com"
              required
              style={inputStyle}
              onFocus={(e) => (e.target.style.borderColor = 'rgba(6,214,160,0.4)')}
              onBlur={(e) => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
            />
          </div>

          <div style={{ marginBottom: 28, position: 'relative' }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#94a3b8', marginBottom: 6 }}>
              Senha
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Sua senha"
              required
              style={{ ...inputStyle, paddingRight: 44 }}
              onFocus={(e) => (e.target.style.borderColor = 'rgba(6,214,160,0.4)')}
              onBlur={(e) => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: 12,
                top: 36,
                background: 'none',
                border: 'none',
                color: '#64748b',
                cursor: 'pointer',
                padding: 4,
              }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '16px',
              borderRadius: 12,
              border: 'none',
              background: loading
                ? 'rgba(6,214,160,0.3)'
                : 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
              color: '#040810',
              fontFamily: 'Outfit',
              fontSize: 16,
              fontWeight: 700,
              cursor: loading ? 'default' : 'pointer',
              transition: 'all 0.2s',
              boxShadow: '0 0 30px rgba(6,214,160,0.2)',
            }}
          >
            {loading ? 'Entrando...' : isLogin ? 'Entrar' : 'Criar Conta'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: 12, color: '#475569', marginTop: 24 }}>
          Ao continuar, voce concorda com nossos termos de uso.
        </p>
      </motion.div>
    </div>
  );
}
