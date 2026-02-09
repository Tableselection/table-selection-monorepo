import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Fish, BarChart3, Bell, Inbox } from 'lucide-react';
import api from '../services/api';
import BottomNav from '../components/BottomNav';

function AlertIcon({ tipo }) {
  var props = { size: 22 };
  if (tipo === 'fish') return React.createElement(Fish, Object.assign({}, props, { color: '#06d6a0' }));
  if (tipo === 'chart') return React.createElement(BarChart3, Object.assign({}, props, { color: '#0ea5e9' }));
  return React.createElement(Bell, Object.assign({}, props, { color: '#f59e0b' }));
}

export default function Alerts() {
  var [alerts, setAlerts] = useState([]);
  var [unread, setUnread] = useState(0);
  var [loading, setLoading] = useState(true);

  useEffect(function () {
    fetchAlerts();
  }, []);

  async function fetchAlerts() {
    try {
      var res = await api.get('/alerts');
      setAlerts(res.data.alerts || []);
      setUnread(res.data.unread || 0);
    } catch (err) {
      console.error('[ALERTS] Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }

  async function markAsRead(alertId) {
    try {
      await api.put('/alerts/' + alertId + '/read');
      setAlerts(alerts.map(function (a) {
        if (a.id === alertId) return Object.assign({}, a, { lida: 1 });
        return a;
      }));
      setUnread(Math.max(0, unread - 1));
    } catch (err) {
      console.error('[ALERTS] Mark read error:', err);
    }
  }

  function formatTime(ts) {
    try {
      if (!ts) return '';
      var d = new Date(ts);
      var now = new Date();
      var diff = Math.floor((now - d) / 60000);
      if (diff < 1) return 'Agora';
      if (diff < 60) return diff + 'min';
      if (diff < 1440) return Math.floor(diff / 60) + 'h';
      return Math.floor(diff / 1440) + 'd';
    } catch (e) {
      return '';
    }
  }

  var containerStyle = {
    minHeight: '100vh',
    background: '#040810',
    paddingBottom: 80,
    fontFamily: 'Outfit, sans-serif',
  };

  var headerStyle = {
    padding: '16px 20px 12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  };

  var titleStyle = {
    fontSize: 22,
    fontWeight: 700,
    color: '#ffffff',
  };

  var badgeStyle = {
    background: '#06d6a0',
    color: '#040810',
    fontSize: 12,
    fontWeight: 600,
    padding: '4px 10px',
    borderRadius: 12,
  };

  var listStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    padding: '0 16px',
  };

  var emptyStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '60vh',
    color: '#475569',
    gap: 16,
  };

  var loadingStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '60vh',
    color: '#94a3b8',
    fontSize: 16,
  };

  if (loading) {
    return React.createElement('div', { style: containerStyle },
      React.createElement('div', { style: loadingStyle }, 'Carregando alertas...'),
      React.createElement(BottomNav, { active: 'alertas', unread: 0 })
    );
  }

  return React.createElement('div', { style: containerStyle },
    React.createElement('div', { style: headerStyle },
      React.createElement('h1', { style: titleStyle }, 'Alertas'),
      unread > 0 && React.createElement('span', { style: badgeStyle }, unread + ' novos')
    ),

    alerts.length === 0
      ? React.createElement('div', { style: emptyStyle },
          React.createElement(Inbox, { size: 48, color: '#334155' }),
          React.createElement('p', { style: { fontSize: 16 } }, 'Nenhum alerta ainda'),
          React.createElement('p', { style: { fontSize: 13, color: '#334155' } },
            'Alertas de mesas quentes aparecerao aqui'
          )
        )
      : React.createElement('div', { style: listStyle },
          alerts.map(function (alert, i) {
            var isUnread = !alert.lida;

            var cardStyle = {
              display: 'flex',
              alignItems: 'flex-start',
              gap: 14,
              padding: '16px',
              background: isUnread ? 'rgba(6, 214, 160, 0.06)' : 'rgba(255,255,255,0.03)',
              borderRadius: 14,
              border: isUnread
                ? '1px solid rgba(6, 214, 160, 0.15)'
                : '1px solid rgba(255,255,255,0.06)',
              cursor: 'pointer',
              position: 'relative',
            };

            var iconWrapStyle = {
              width: 42,
              height: 42,
              borderRadius: 12,
              background: 'rgba(255,255,255,0.06)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            };

            var contentStyle = {
              flex: 1,
              minWidth: 0,
            };

            var alertTitleStyle = {
              fontSize: 15,
              fontWeight: isUnread ? 600 : 400,
              color: isUnread ? '#ffffff' : '#94a3b8',
              marginBottom: 4,
            };

            var alertDescStyle = {
              fontSize: 13,
              color: '#64748b',
              lineHeight: 1.4,
            };

            var timeStyle = {
              fontSize: 12,
              color: '#475569',
              marginTop: 6,
            };

            var dotStyle = {
              position: 'absolute',
              top: 16,
              right: 16,
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: '#06d6a0',
            };

            return React.createElement(motion.div, {
              key: alert.id,
              style: cardStyle,
              initial: { opacity: 0, y: 10 },
              animate: { opacity: 1, y: 0 },
              transition: { delay: i * 0.05 },
              onClick: function () { if (isUnread) markAsRead(alert.id); },
            },
              isUnread && React.createElement('div', { style: dotStyle }),
              React.createElement('div', { style: iconWrapStyle },
                React.createElement(AlertIcon, { tipo: alert.tipo })
              ),
              React.createElement('div', { style: contentStyle },
                React.createElement('div', { style: alertTitleStyle },
                  alert.tipo === 'fish' ? 'Mesa Quente' : 'Alerta'
                ),
                React.createElement('div', { style: alertDescStyle }, alert.mensagem),
                React.createElement('div', { style: timeStyle }, formatTime(alert.created_at))
              )
            );
          })
        ),

    React.createElement(BottomNav, { active: 'alertas', unread: unread })
  );
}
