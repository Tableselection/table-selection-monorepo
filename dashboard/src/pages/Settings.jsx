import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bell, Fish, Monitor, LogOut, User, Moon, Sun } from 'lucide-react';
import api from '../services/api';
import BottomNav from '../components/BottomNav';

export default function Settings() {
  var navigate = useNavigate();
  var [user, setUser] = useState(null);
  var [pushEnabled, setPushEnabled] = useState(false);
  var [fishAlerts, setFishAlerts] = useState(true);
  var [tableAlerts, setTableAlerts] = useState(true);
  var [systemAlerts, setSystemAlerts] = useState(false);
  var [darkMode, setDarkMode] = useState(true);
  var [unread, setUnread] = useState(0);

  useEffect(function () {
    try {
      var stored = localStorage.getItem('ts_mobile_user');
      if (stored) setUser(JSON.parse(stored));
    } catch (e) { /* ignore */ }

    try {
      var pushState = localStorage.getItem('ts_mobile_push');
      if (pushState === 'true') setPushEnabled(true);
    } catch (e) { /* ignore */ }

    api.get('/alerts').then(function (res) {
      setUnread(res.data.unread || 0);
    }).catch(function () { /* ignore */ });
  }, []);

  async function handlePushToggle() {
    try {
      if (pushEnabled) {
        await api.post('/push/unsubscribe');
        localStorage.setItem('ts_mobile_push', 'false');
        setPushEnabled(false);
      } else {
        if (!('Notification' in window)) {
          alert('Notificacoes nao suportadas neste navegador');
          return;
        }
        var permission = await Notification.requestPermission();
        if (permission !== 'granted') return;

        var reg = await navigator.serviceWorker.ready;
        var subscription = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: null,
        });
        await api.post('/push/subscribe', subscription.toJSON());
        localStorage.setItem('ts_mobile_push', 'true');
        setPushEnabled(true);
      }
    } catch (err) {
      console.error('[SETTINGS] Push toggle error:', err);
    }
  }

  function handleLogout() {
    try {
      localStorage.removeItem('ts_mobile_token');
      localStorage.removeItem('ts_mobile_user');
      localStorage.removeItem('ts_mobile_push');
      navigate('/');
    } catch (e) {
      window.location.href = '/';
    }
  }

  var containerStyle = {
    minHeight: '100vh',
    background: '#040810',
    paddingBottom: 80,
    fontFamily: 'Outfit, sans-serif',
  };

  var headerStyle = {
    padding: '16px 20px 24px',
  };

  var titleStyle = {
    fontSize: 22,
    fontWeight: 700,
    color: '#ffffff',
  };

  var sectionStyle = {
    padding: '0 16px',
    marginBottom: 24,
  };

  var sectionTitleStyle = {
    fontSize: 13,
    fontWeight: 600,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
    paddingLeft: 4,
  };

  var cardStyle = {
    background: 'rgba(255,255,255,0.04)',
    borderRadius: 16,
    border: '1px solid rgba(255,255,255,0.06)',
    overflow: 'hidden',
  };

  function rowStyle(isLast) {
    return {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '16px 18px',
      borderBottom: isLast ? 'none' : '1px solid rgba(255,255,255,0.04)',
    };
  }

  var rowLabelStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    fontSize: 15,
    color: '#e2e8f0',
  };

  function toggleStyle(active) {
    return {
      width: 48,
      height: 28,
      borderRadius: 14,
      background: active ? '#06d6a0' : 'rgba(255,255,255,0.1)',
      border: 'none',
      cursor: 'pointer',
      position: 'relative',
      transition: 'background 0.2s',
      flexShrink: 0,
    };
  }

  function toggleKnobStyle(active) {
    return {
      position: 'absolute',
      top: 3,
      left: active ? 23 : 3,
      width: 22,
      height: 22,
      borderRadius: '50%',
      background: '#ffffff',
      transition: 'left 0.2s',
    };
  }

  var userCardStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '16px 18px',
  };

  var avatarStyle = {
    width: 48,
    height: 48,
    borderRadius: 14,
    background: 'linear-gradient(135deg, #06d6a0, #0ea5e9)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  var userNameStyle = {
    fontSize: 16,
    fontWeight: 600,
    color: '#ffffff',
  };

  var userEmailStyle = {
    fontSize: 13,
    color: '#64748b',
    marginTop: 2,
  };

  var planBadgeStyle = {
    fontSize: 12,
    fontWeight: 600,
    color: '#040810',
    background: '#06d6a0',
    padding: '3px 10px',
    borderRadius: 8,
    marginTop: 4,
    display: 'inline-block',
  };

  var logoutBtnStyle = {
    width: 'calc(100% - 32px)',
    margin: '8px 16px',
    padding: '14px',
    background: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    borderRadius: 14,
    color: '#ef4444',
    fontSize: 15,
    fontWeight: 500,
    cursor: 'pointer',
    fontFamily: 'Outfit, sans-serif',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  };

  function Toggle({ active, onToggle }) {
    return React.createElement('button', {
      style: toggleStyle(active),
      onClick: onToggle,
    },
      React.createElement('div', { style: toggleKnobStyle(active) })
    );
  }

  return React.createElement('div', { style: containerStyle },
    React.createElement('div', { style: headerStyle },
      React.createElement('h1', { style: titleStyle }, 'Configuracoes')
    ),

    React.createElement(motion.div, {
      initial: { opacity: 0, y: 10 },
      animate: { opacity: 1, y: 0 },
    },

      // Account section
      React.createElement('div', { style: sectionStyle },
        React.createElement('div', { style: sectionTitleStyle }, 'Conta'),
        React.createElement('div', { style: cardStyle },
          React.createElement('div', { style: userCardStyle },
            React.createElement('div', { style: avatarStyle },
              React.createElement(User, { size: 24, color: '#040810' })
            ),
            React.createElement('div', null,
              React.createElement('div', { style: userNameStyle }, user ? user.name : 'Usuario'),
              React.createElement('div', { style: userEmailStyle }, user ? user.email : ''),
              React.createElement('span', { style: planBadgeStyle },
                user ? (user.plan || 'free').toUpperCase() : 'FREE'
              )
            )
          )
        )
      ),

      // Notifications section
      React.createElement('div', { style: sectionStyle },
        React.createElement('div', { style: sectionTitleStyle }, 'Notificacoes'),
        React.createElement('div', { style: cardStyle },
          React.createElement('div', { style: rowStyle(false) },
            React.createElement('span', { style: rowLabelStyle },
              React.createElement(Bell, { size: 18, color: '#06d6a0' }),
              'Push Notifications'
            ),
            React.createElement(Toggle, {
              active: pushEnabled,
              onToggle: handlePushToggle,
            })
          ),
          React.createElement('div', { style: rowStyle(false) },
            React.createElement('span', { style: rowLabelStyle },
              React.createElement(Fish, { size: 18, color: '#06d6a0' }),
              'Alertas de Fish'
            ),
            React.createElement(Toggle, {
              active: fishAlerts,
              onToggle: function () { setFishAlerts(!fishAlerts); },
            })
          ),
          React.createElement('div', { style: rowStyle(false) },
            React.createElement('span', { style: rowLabelStyle },
              React.createElement(Monitor, { size: 18, color: '#0ea5e9' }),
              'Alertas de Mesas'
            ),
            React.createElement(Toggle, {
              active: tableAlerts,
              onToggle: function () { setTableAlerts(!tableAlerts); },
            })
          ),
          React.createElement('div', { style: rowStyle(true) },
            React.createElement('span', { style: rowLabelStyle },
              React.createElement(Bell, { size: 18, color: '#f59e0b' }),
              'Sistema'
            ),
            React.createElement(Toggle, {
              active: systemAlerts,
              onToggle: function () { setSystemAlerts(!systemAlerts); },
            })
          )
        )
      ),

      // Appearance section
      React.createElement('div', { style: sectionStyle },
        React.createElement('div', { style: sectionTitleStyle }, 'Aparencia'),
        React.createElement('div', { style: cardStyle },
          React.createElement('div', { style: rowStyle(true) },
            React.createElement('span', { style: rowLabelStyle },
              React.createElement(darkMode ? Moon : Sun, { size: 18, color: '#a78bfa' }),
              'Modo Escuro'
            ),
            React.createElement(Toggle, {
              active: darkMode,
              onToggle: function () { setDarkMode(!darkMode); },
            })
          )
        )
      ),

      // Logout
      React.createElement('button', {
        style: logoutBtnStyle,
        onClick: handleLogout,
      },
        React.createElement(LogOut, { size: 18 }),
        'Sair da Conta'
      )
    ),

    React.createElement(BottomNav, { active: 'config', unread: unread })
  );
}
