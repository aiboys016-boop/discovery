import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { shouldReloadChunk } from './utils/chunkRecovery.js'

// Vite emits this when a lazy-loaded asset from an older build is no longer available.
window.addEventListener('vite:preloadError', (event) => {
  try {
    if (shouldReloadChunk(window.sessionStorage)) {
      event.preventDefault();
      window.location.reload();
    }
  } catch {
    // Storage can be unavailable; let the error boundary offer a manual retry.
  }
})

// Purge any legacy service workers and translate cookies
try {
  const host = window.location.hostname;
  document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; domain=${host}; path=/;`;
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (const r of registrations) r.unregister();
    });
  }
} catch {}

function mountApp() {
  let rootElement = document.getElementById('root');
  if (!rootElement) {
    rootElement = document.createElement('div');
    rootElement.id = 'root';
    document.body.appendChild(rootElement);
  }
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountApp);
} else {
  mountApp();
}


