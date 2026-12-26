import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { isApp } from './lib/native';
import './index.css';

// The Android app always opens this address: logged-in people go straight to their own page
if (isApp && window.location.pathname === '/app-start') {
  const user = JSON.parse(localStorage.getItem('gym_user') || 'null');
  const home = user?.role === 'ROLE_ADMIN' ? '/admin/dashboard' : '/member/home';
  window.history.replaceState(null, '', user ? home : '/');
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);

if (!isApp && import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}
