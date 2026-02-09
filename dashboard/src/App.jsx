import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import Dash from './pages/Dash';
import Alerts from './pages/Alerts';
import Settings from './pages/Settings';

function PrivateRoute({ children }) {
  var token = localStorage.getItem('ts_mobile_token');
  if (!token) {
    return React.createElement(Navigate, { to: '/auth', replace: true });
  }
  return children;
}

export default function App() {
  return React.createElement(BrowserRouter, null,
    React.createElement(Routes, null,
      React.createElement(Route, { path: '/', element: React.createElement(Landing) }),
      React.createElement(Route, { path: '/auth', element: React.createElement(Auth) }),
      React.createElement(Route, {
        path: '/dashboard',
        element: React.createElement(PrivateRoute, null, React.createElement(Dash)),
      }),
      React.createElement(Route, {
        path: '/alerts',
        element: React.createElement(PrivateRoute, null, React.createElement(Alerts)),
      }),
      React.createElement(Route, {
        path: '/settings',
        element: React.createElement(PrivateRoute, null, React.createElement(Settings)),
      }),
      React.createElement(Route, { path: '*', element: React.createElement(Navigate, { to: '/', replace: true }) })
    )
  );
}
