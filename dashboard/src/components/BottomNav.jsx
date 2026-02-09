import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Bell, Settings } from 'lucide-react';

export default function BottomNav({ active, unread }) {
  var navigate = useNavigate();

  var navStyle = {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    height: 68,
    background: 'rgba(4, 8, 16, 0.95)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderTop: '1px solid rgba(255,255,255,0.06)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-around',
    padding: '0 20px',
    zIndex: 1000,
  };

  var tabs = [
    { key: 'mesas', label: 'Mesas', icon: Home, path: '/dashboard' },
    { key: 'alertas', label: 'Alertas', icon: Bell, path: '/alerts' },
    { key: 'config', label: 'Config', icon: Settings, path: '/settings' },
  ];

  return React.createElement('nav', { style: navStyle },
    tabs.map(function (tab) {
      var isActive = active === tab.key;

      var tabStyle = {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        cursor: 'pointer',
        background: 'none',
        border: 'none',
        padding: '8px 16px',
        position: 'relative',
        fontFamily: 'Outfit, sans-serif',
      };

      var labelStyle = {
        fontSize: 11,
        fontWeight: isActive ? 600 : 400,
        color: isActive ? '#06d6a0' : '#475569',
      };

      var iconColor = isActive ? '#06d6a0' : '#475569';

      var badgeStyle = {
        position: 'absolute',
        top: 2,
        right: 6,
        minWidth: 18,
        height: 18,
        borderRadius: 9,
        background: '#ef4444',
        color: '#ffffff',
        fontSize: 10,
        fontWeight: 700,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 4px',
      };

      var showBadge = tab.key === 'alertas' && unread > 0;

      return React.createElement('button', {
        key: tab.key,
        style: tabStyle,
        onClick: function () { navigate(tab.path); },
      },
        React.createElement(tab.icon, { size: 22, color: iconColor }),
        React.createElement('span', { style: labelStyle }, tab.label),
        showBadge && React.createElement('span', { style: badgeStyle },
          unread > 99 ? '99+' : String(unread)
        )
      );
    })
  );
}
