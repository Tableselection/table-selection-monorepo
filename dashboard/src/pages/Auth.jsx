import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Auth() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (tab === 'login') {
        if (!form.email || !form.password) {
          setError('Preencha todos os campos.');
          setLoading(false);
          return;
        }
        const res = await api.post('/auth/login', {
          email: form.email,
          password: form.password
        });
        localStorage.setItem('ts_token', res.data.token);
        if (res.data.user) {
          localStorage.setItem('ts_user', JSON.stringify(res.data.user));
        }
        navigate('/dashboard');
      } else {
        if (!form.name || !form.email || !form.password) {
          setError('Preencha todos os campos.');
          setLoading(false);
          return;
        }
        const res = await api.post('/auth/register', {
          name: form.name,
          email: form.email,
          password: form.password
        });
        localStorage.setItem('ts_token', res.data.token);
        if (res.data.user) {
          localStorage.setItem('ts_user', JSON.stringify(res.data.user));
        }
        navigate('/dashboard');
      }
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Erro ao processar. Tente novamente.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 16px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px',
    color: '#e2e8f0',
    fontFamily: 'Outfit',
    fontSize: '14px',
    fontWeight: 400,
    outline: 'none',
    transition: 'border-color 0.2s'
  };

  const labelStyle = {
    display: 'block',
    fontSize: '13px',
    fontWeight: 500,
    color: '#94a3b8',
    marginBottom: '6px'
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      position: 'relative'
    }}>
      {/* Background glow */}
      <div style={{
        position: 'absolute',
        top: '30%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '500px',
        height: '400px',
        background: 'radial-gradient(ellipse, rgba(6,214,160,0.06) 0%, transparent 70%)',
        pointerEvents: 'none'
      }} />

      <div style={{
        width: '100%',
        maxWidth: '400px',
        position: 'relative'
      }}>
        {/* Logo */}
        <div
          onClick={() => navigate('/')}
          style={{
            textAlign: 'center',
            marginBottom: '36px',
            cursor: 'pointer'
          }}
        >
          <span style={{
            fontSize: '24px',
            fontWeight: 700,
            background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Table Selection
          </span>
          <span style={{
            display: 'block',
            fontSize: '12px',
            color: '#64748b',
            marginTop: '4px',
            fontWeight: 300
          }}>
            Light
          </span>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '16px',
          padding: '32px 28px',
          backdropFilter: 'blur(10px)'
        }}>
          {/* Tabs */}
          <div style={{
            display: 'flex',
            gap: '0',
            marginBottom: '28px',
            background: 'rgba(255,255,255,0.03)',
            borderRadius: '10px',
            padding: '4px',
            border: '1px solid rgba(255,255,255,0.05)'
          }}>
            {['login', 'register'].map(t => (
              <button
                key={t}
                onClick={() => { setTab(t); setError(''); }}
                style={{
                  flex: 1,
                  padding: '10px',
                  background: tab === t ? 'rgba(6,214,160,0.12)' : 'transparent',
                  border: 'none',
                  borderRadius: '8px',
                  color: tab === t ? '#06d6a0' : '#64748b',
                  fontFamily: 'Outfit',
                  fontSize: '14px',
                  fontWeight: tab === t ? 600 : 400,
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {t === 'login' ? 'Entrar' : 'Criar Conta'}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            {tab === 'register' && (
              <div style={{ marginBottom: '16px' }}>
                <label style={labelStyle}>Nome</label>
                <input
                  type="text"
                  placeholder="Seu nome"
                  value={form.name}
                  onChange={e => handleChange('name', e.target.value)}
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = 'rgba(6,214,160,0.4)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
              </div>
            )}

            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>Email</label>
              <input
                type="email"
                placeholder="seu@email.com"
                value={form.email}
                onChange={e => handleChange('email', e.target.value)}
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'rgba(6,214,160,0.4)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
              />
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={labelStyle}>Senha</label>
              <input
                type="password"
                placeholder="********"
                value={form.password}
                onChange={e => handleChange('password', e.target.value)}
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'rgba(6,214,160,0.4)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
              />
            </div>

            {error && (
              <div style={{
                background: 'rgba(239,68,68,0.08)',
                border: '1px solid rgba(239,68,68,0.2)',
                borderRadius: '8px',
                padding: '10px 14px',
                marginBottom: '16px',
                fontSize: '13px',
                color: '#f87171',
                fontWeight: 400
              }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '13px',
                background: loading
                  ? 'rgba(6,214,160,0.3)'
                  : 'linear-gradient(135deg, #06d6a0, #059669)',
                border: 'none',
                borderRadius: '10px',
                color: '#040810',
                fontFamily: 'Outfit',
                fontSize: '15px',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              {loading ? (
                <div style={{
                  width: '18px',
                  height: '18px',
                  border: '2px solid rgba(4,8,16,0.3)',
                  borderTopColor: '#040810',
                  borderRadius: '50%',
                  animation: 'spin 0.6s linear infinite'
                }} />
              ) : (
                tab === 'login' ? 'Entrar' : 'Criar Conta'
              )}
            </button>
          </form>
        </div>

        {/* Back to home */}
        <div style={{
          textAlign: 'center',
          marginTop: '20px'
        }}>
          <span
            onClick={() => navigate('/')}
            style={{
              fontSize: '13px',
              color: '#64748b',
              cursor: 'pointer',
              fontWeight: 300,
              transition: 'color 0.2s'
            }}
            onMouseEnter={e => e.target.style.color = '#94a3b8'}
            onMouseLeave={e => e.target.style.color = '#64748b'}
          >
            &larr; Voltar para o inicio
          </span>
        </div>
      </div>

      {/* Spinner keyframes injected via style tag */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
