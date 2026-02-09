import React from 'react';
import { Heart } from 'lucide-react';

var appColors = {
  PPPoker: '#e74c3c',
  PokerBros: '#3498db',
  ClubGG: '#2ecc71',
  Suprema: '#f39c12',
  UPoker: '#9b59b6',
};

function getScoreColor(score) {
  if (score >= 80) return '#06d6a0';
  if (score >= 60) return '#0ea5e9';
  if (score >= 40) return '#f59e0b';
  return '#ef4444';
}

export default function TableCard({ table, isFavorite, onToggleFavorite }) {
  if (!table) return null;

  var cardStyle = {
    background: 'rgba(255,255,255,0.04)',
    borderRadius: 16,
    border: '1px solid rgba(255,255,255,0.06)',
    padding: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    position: 'relative',
  };

  var scoreContainerStyle = {
    width: 56,
    height: 56,
    borderRadius: 14,
    background: 'rgba(0,0,0,0.3)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    border: '2px solid ' + getScoreColor(table.fish_score || 0),
  };

  var scoreValueStyle = {
    fontSize: 22,
    fontWeight: 700,
    color: getScoreColor(table.fish_score || 0),
    lineHeight: 1,
  };

  var scoreLabelStyle = {
    fontSize: 9,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
  };

  var infoStyle = {
    flex: 1,
    minWidth: 0,
  };

  var nameRowStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  };

  var nameStyle = {
    fontSize: 16,
    fontWeight: 600,
    color: '#ffffff',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  };

  var appBadgeStyle = {
    fontSize: 10,
    fontWeight: 600,
    color: '#ffffff',
    background: appColors[table.app] || '#64748b',
    padding: '2px 8px',
    borderRadius: 6,
    whiteSpace: 'nowrap',
    flexShrink: 0,
  };

  var detailsStyle = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  };

  var tagStyle = {
    fontSize: 12,
    color: '#94a3b8',
    background: 'rgba(255,255,255,0.06)',
    padding: '3px 8px',
    borderRadius: 6,
  };

  var rakebackStyle = {
    fontSize: 12,
    color: '#06d6a0',
    fontWeight: 600,
    background: 'rgba(6, 214, 160, 0.1)',
    padding: '3px 8px',
    borderRadius: 6,
  };

  var favBtnStyle = {
    position: 'absolute',
    top: 14,
    right: 14,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: 4,
  };

  return React.createElement('div', { style: cardStyle },
    React.createElement('div', { style: scoreContainerStyle },
      React.createElement('span', { style: scoreValueStyle }, table.fish_score || 0),
      React.createElement('span', { style: scoreLabelStyle }, 'Fish')
    ),

    React.createElement('div', { style: infoStyle },
      React.createElement('div', { style: nameRowStyle },
        React.createElement('span', { style: nameStyle }, table.clube),
        React.createElement('span', { style: appBadgeStyle }, table.app)
      ),
      React.createElement('div', { style: detailsStyle },
        table.stakes && React.createElement('span', { style: tagStyle }, table.stakes),
        table.modalidades && React.createElement('span', { style: tagStyle },
          table.modalidades.length > 25
            ? table.modalidades.substring(0, 25) + '...'
            : table.modalidades
        ),
        table.rakeback && React.createElement('span', { style: rakebackStyle },
          'RB: ' + table.rakeback
        )
      )
    ),

    React.createElement('button', {
      style: favBtnStyle,
      onClick: function (e) {
        e.stopPropagation();
        if (onToggleFavorite) onToggleFavorite();
      },
    },
      React.createElement(Heart, {
        size: 22,
        color: isFavorite ? '#ef4444' : '#475569',
        fill: isFavorite ? '#ef4444' : 'none',
      })
    )
  );
}
