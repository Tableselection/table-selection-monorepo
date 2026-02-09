import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Smartphone, Zap, Bell, Shield, ChevronRight } from 'lucide-react';

var features = [
  { icon: 'zap', title: 'Fish Score IA', desc: 'Analise automatica de mesas com inteligencia artificial' },
  { icon: 'bell', title: 'Push Alerts', desc: 'Notificacoes em tempo real quando mesas quentes aparecem' },
  { icon: 'shield', title: 'Offline Mode', desc: 'Acesse dados mesmo sem conexao com a internet' },
  { icon: 'smartphone', title: 'PWA Nativo', desc: 'Instale como app no seu celular, sem app store' },
];

function FeatureIcon({ name }) {
  var props = { size: 28, color: '#06d6a0' };
  if (name === 'zap') return React.createElement(Zap, props);
  if (name === 'bell') return React.createElement(Bell, props);
  if (name === 'shield') return React.createElement(Shield, props);
  return React.createElement(Smartphone, props);
}

export default function Landing() {
  var navigate = useNavigate();

  var containerStyle = {
    minHeight: '100vh',
    background: 'linear-gradient(180deg, #040810 0%, #0a1628 50%, #040810 100%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '0 20px',
    fontFamily: 'Outfit, sans-serif',
    overflow: 'hidden',
  };

  var heroStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '70vh',
    textAlign: 'center',
    maxWidth: 400,
    width: '100%',
  };

  var logoStyle = {
    width: 80,
    height: 80,
    borderRadius: 20,
    background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    fontSize: 36,
    fontWeight: 700,
    color: '#040810',
  };

  var titleStyle = {
    fontSize: 32,
    fontWeight: 700,
    color: '#ffffff',
    lineHeight: 1.2,
    marginBottom: 12,
  };

  var subtitleStyle = {
    fontSize: 16,
    color: '#94a3b8',
    lineHeight: 1.5,
    marginBottom: 32,
  };

  var ctaStyle = {
    width: '100%',
    padding: '16px 24px',
    background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
    border: 'none',
    borderRadius: 16,
    color: '#040810',
    fontSize: 18,
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    fontFamily: 'Outfit, sans-serif',
    marginBottom: 16,
  };

  var secondaryBtnStyle = {
    width: '100%',
    padding: '14px 24px',
    background: 'transparent',
    border: '2px solid rgba(6, 214, 160, 0.3)',
    borderRadius: 16,
    color: '#06d6a0',
    fontSize: 16,
    fontWeight: 500,
    cursor: 'pointer',
    fontFamily: 'Outfit, sans-serif',
    marginBottom: 48,
  };

  var sectionTitleStyle = {
    fontSize: 22,
    fontWeight: 600,
    color: '#ffffff',
    marginBottom: 20,
    textAlign: 'left',
    width: '100%',
    maxWidth: 400,
  };

  var scrollContainerStyle = {
    display: 'flex',
    gap: 16,
    overflowX: 'auto',
    paddingBottom: 24,
    width: '100vw',
    paddingLeft: 20,
    paddingRight: 20,
    WebkitOverflowScrolling: 'touch',
    scrollSnapType: 'x mandatory',
    msOverflowStyle: 'none',
    scrollbarWidth: 'none',
  };

  var cardStyle = {
    minWidth: 260,
    padding: 24,
    background: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    border: '1px solid rgba(255,255,255,0.08)',
    scrollSnapAlign: 'start',
    flexShrink: 0,
  };

  var cardTitleStyle = {
    fontSize: 18,
    fontWeight: 600,
    color: '#ffffff',
    marginTop: 12,
    marginBottom: 8,
  };

  var cardDescStyle = {
    fontSize: 14,
    color: '#94a3b8',
    lineHeight: 1.5,
  };

  var footerStyle = {
    padding: '32px 0',
    textAlign: 'center',
    color: '#475569',
    fontSize: 13,
  };

  function handleInstall() {
    if (window.deferredPrompt) {
      window.deferredPrompt.prompt();
    } else {
      navigate('/auth');
    }
  }

  return React.createElement('div', { style: containerStyle },
    React.createElement(motion.div, {
      style: heroStyle,
      initial: { opacity: 0, y: 30 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.6 },
    },
      React.createElement('div', { style: logoStyle }, 'TS'),
      React.createElement('h1', { style: titleStyle }, 'Table Selection'),
      React.createElement('p', { style: subtitleStyle },
        'Encontre as melhores mesas de poker com IA. Push notifications, modo offline e interface touch.'
      ),
      React.createElement('button', {
        style: ctaStyle,
        onClick: handleInstall,
      }, 'Instalar App', React.createElement(ChevronRight, { size: 20 })),
      React.createElement('button', {
        style: secondaryBtnStyle,
        onClick: function () { navigate('/auth'); },
      }, 'Entrar na Conta')
    ),

    React.createElement('h2', { style: sectionTitleStyle }, 'Recursos'),
    React.createElement('div', { style: scrollContainerStyle },
      features.map(function (f, i) {
        return React.createElement(motion.div, {
          key: i,
          style: cardStyle,
          initial: { opacity: 0, x: 50 },
          animate: { opacity: 1, x: 0 },
          transition: { delay: i * 0.1 + 0.3 },
        },
          React.createElement(FeatureIcon, { name: f.icon }),
          React.createElement('h3', { style: cardTitleStyle }, f.title),
          React.createElement('p', { style: cardDescStyle }, f.desc)
        );
      })
    ),

    React.createElement('div', { style: footerStyle },
      'Table Selection Mobile v1.0'
    )
  );
}
