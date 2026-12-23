import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import '@fontsource/bungee/latin-400.css';
import '@fontsource-variable/outfit/wght.css';
import './index.css';

// Always open at the top of the menu, not where a reload left off
history.scrollRestoration = 'manual';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Makes the game installable and playable offline
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((error) => {
    console.warn('Offline support unavailable:', error);
  });
}
