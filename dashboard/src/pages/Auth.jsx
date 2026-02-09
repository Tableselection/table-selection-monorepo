import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../services/api';

export default function Auth() {
  var navigate = useNavigate();
  var [isLogin, setIsLogin] = useState(true);
  var [email, setEmail] = useState('');
  var [password, setPassword] = useState('');
  var [name, setName] = useState('');
  var [error, setError] = useState('');
  var [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      var endpoint = isLogin ? '/auth/login' : '/auth/register';
      var payload = isLogin
        ? { email: email, password: password }
        : { email: email, password: password, name: name };

      var res = await api.post(endpoint, payload);
      localStorage.setItem('ts_mobile_token', res.data.token);
      localStorage.setItem('ts_mobile_user', JSON.stringify(res.data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(
        (err.response && err.response.data && err.response.data.error) ||
        'Erro ao conectar'
      );
    } finally {
      setLoading(false);
    }
  }

  var containerStyle = {
    minHeight: '100vh',
    background: '#040810',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    fontFamily: 'Outfit, sans-serif',
  };

  var formStyle = {
    width: '100%',
    maxWidth: 380,
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  };

  var logoStyle = {
    width: 60,
    height: 60,
    borderRadius: 16,
    background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    fontSize: 24,
    fontWeight: 700,
    color: '#040810',
    alignSelf: 'center',
  };

  var titleStyle = {
    fontSize: 28,
    fontWeight: 700,
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 8,
  };

  var inputStyle = {
    width: '100%',
    padding: '16px 20px',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 14,
    color: '#e2e8f0',
    fontSize: 16,
    fontFamily: 'Outfit, sans-serif',
    outline: 'none',
  };

  var btnStyle = {
    width: '100%',
    padding: '16px',
    background: loading ? '#475569' : 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
    border: 'none',
    borderRadius: 14,
    color: '#040810',
    fontSize: 17,
    fontWeight: 600,
    cursor: loading ? 'wait' : 'pointer',
    fontFamily: 'Outfit, sans-serif',
  };

  var switchStyle = {
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: 14,
    marginTop: 8,
  };

  var linkStyle = {
    color: '#06d6a0',
    cursor: 'pointer',
    background: 'none',
    border: 'none',
    fontFamily: 'Outfit, sans-serif',
    fontSize: 14,
    fontWeight: 500,
    textDecoration: 'underline',
  };

  var errorStyle = {
    color: '#ef4444',
    fontSize: 14,
    textAlign: 'center',
    padding: '8px',
  };

  return React.createElement('div', { style: containerStyle },
    React.createElement(motion.form, {
      style: formStyle,
      onSubmit: handleSubmit,
      initial: { opacity: 0, y: 20 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.4 },
    },
      React.createElement('div', { style: logoStyle }, 'TS'),
      React.createElement('h1', { style: titleStyle },
        isLogin ? 'Entrar' : 'Criar Conta'
      ),

      !isLogin && React.createElement('input', {
        style: inputStyle,
        type: 'text',
        placeholder: 'Nome',
        value: name,
        onChange: function (e) { setName(e.target.value); },
        required: !isLogin,
      }),
      React.createElement('input', {
        style: inputStyle,
        type: 'email',
        placeholder: 'Email',
        value: email,
        onChange: function (e) { setEmail(e.target.value); },
        required: true,
      }),
      React.createElement('input', {
        style: inputStyle,
        type: 'password',
        placeholder: 'Senha',
        value: password,
        onChange: function (e) { setPassword(e.target.value); },
        required: true,
      }),

      error && React.createElement('div', { style: errorStyle }, error),

      React.createElement('button', {
        style: btnStyle,
        type: 'submit',
        disabled: loading,
      }, loading ? 'Carregando...' : (isLogin ? 'Entrar' : 'Criar Conta')),

      React.createElement('div', { style: switchStyle },
        isLogin ? 'Nao tem conta? ' : 'Ja tem conta? ',
        React.createElement('button', {
          style: linkStyle,
          type: 'button',
          onClick: function () { setIsLogin(!isLogin); setError(''); },
        }, isLogin ? 'Criar conta' : 'Fazer login')
      )
    )
  );
}
