import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import api from '../services/api';
import BottomNav from '../components/BottomNav';
import TableCard from '../components/TableCard';

export default function Dash() {
  var [tables, setTables] = useState([]);
  var [favorites, setFavorites] = useState([]);
  var [unreadAlerts, setUnreadAlerts] = useState(0);
  var [loading, setLoading] = useState(true);
  var [refreshing, setRefreshing] = useState(false);
  var [filter, setFilter] = useState('all');

  var fetchData = useCallback(async function () {
    try {
      var tablesRes = await api.get('/tables');
      setTables(tablesRes.data.tables || []);
    } catch (err) {
      console.error('[DASH] Tables error:', err);
    }

    try {
      var favsRes = await api.get('/favorites');
      var favIds = (favsRes.data.favorites || []).map(function (f) { return f.clube_id; });
      setFavorites(favIds);
    } catch (err) {
      console.error('[DASH] Favorites error:', err);
    }

    try {
      var alertsRes = await api.get('/alerts');
      setUnreadAlerts(alertsRes.data.unread || 0);
    } catch (err) {
      console.error('[DASH] Alerts error:', err);
    }

    setLoading(false);
  }, []);

  useEffect(function () {
    fetchData();
  }, [fetchData]);

  async function handleRefresh() {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }

  async function handleToggleFavorite(clubeId) {
    try {
      var isFav = favorites.indexOf(clubeId) !== -1;
      if (isFav) {
        await api.delete('/favorites/' + clubeId);
        setFavorites(favorites.filter(function (id) { return id !== clubeId; }));
      } else {
        await api.post('/favorites/' + clubeId);
        setFavorites(favorites.concat([clubeId]));
      }
    } catch (err) {
      console.error('[DASH] Favorite toggle error:', err);
    }
  }

  var apps = ['all', 'PPPoker', 'PokerBros', 'ClubGG', 'Suprema', 'UPoker'];

  var filteredTables = filter === 'all'
    ? tables
    : tables.filter(function (t) { return t.app === filter; });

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

  var headerTitleStyle = {
    fontSize: 22,
    fontWeight: 700,
    color: '#ffffff',
  };

  var counterStyle = {
    fontSize: 13,
    color: '#94a3b8',
    padding: '0 20px 8px',
  };

  var filterContainerStyle = {
    display: 'flex',
    gap: 8,
    overflowX: 'auto',
    padding: '0 20px 16px',
    WebkitOverflowScrolling: 'touch',
    scrollbarWidth: 'none',
    msOverflowStyle: 'none',
  };

  var refreshBtnStyle = {
    width: 42,
    height: 42,
    borderRadius: 12,
    background: 'rgba(6, 214, 160, 0.15)',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  };

  var cardsContainerStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    padding: '0 16px',
  };

  var loadingStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '60vh',
    color: '#94a3b8',
    fontSize: 16,
  };

  var emptyStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '40vh',
    color: '#475569',
    fontSize: 15,
    textAlign: 'center',
    padding: '0 40px',
  };

  if (loading) {
    return React.createElement('div', { style: containerStyle },
      React.createElement('div', { style: loadingStyle }, 'Carregando mesas...'),
      React.createElement(BottomNav, { active: 'mesas', unread: 0 })
    );
  }

  return React.createElement('div', { style: containerStyle },
    React.createElement('div', { style: headerStyle },
      React.createElement('h1', { style: headerTitleStyle }, 'Mesas'),
      React.createElement('button', {
        style: refreshBtnStyle,
        onClick: handleRefresh,
      },
        React.createElement(RefreshCw, {
          size: 20,
          color: '#06d6a0',
          style: refreshing ? { animation: 'spin 1s linear infinite' } : {},
        })
      )
    ),

    React.createElement('div', { style: counterStyle },
      filteredTables.length + ' clubes encontrados'
    ),

    React.createElement('div', { style: filterContainerStyle },
      apps.map(function (appName) {
        var isActive = filter === appName;
        return React.createElement('button', {
          key: appName,
          onClick: function () { setFilter(appName); },
          style: {
            padding: '8px 16px',
            borderRadius: 20,
            border: 'none',
            background: isActive
              ? 'linear-gradient(135deg, #06d6a0, #0ea5e9)'
              : 'rgba(255,255,255,0.06)',
            color: isActive ? '#040810' : '#94a3b8',
            fontSize: 13,
            fontWeight: isActive ? 600 : 400,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            fontFamily: 'Outfit, sans-serif',
            flexShrink: 0,
          },
        }, appName === 'all' ? 'Todos' : appName);
      })
    ),

    filteredTables.length === 0
      ? React.createElement('div', { style: emptyStyle }, 'Nenhuma mesa encontrada para este filtro.')
      : React.createElement('div', { style: cardsContainerStyle },
          filteredTables.map(function (table, i) {
            return React.createElement(motion.div, {
              key: table.clube + '-' + i,
              initial: { opacity: 0, y: 20 },
              animate: { opacity: 1, y: 0 },
              transition: { delay: Math.min(i * 0.05, 0.5) },
            },
              React.createElement(TableCard, {
                table: table,
                isFavorite: favorites.indexOf(table.clube) !== -1,
                onToggleFavorite: function () { handleToggleFavorite(table.clube); },
              })
            );
          })
        ),

    React.createElement(BottomNav, { active: 'mesas', unread: unreadAlerts }),

    React.createElement('style', null,
      '@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }'
    )
  );
}
