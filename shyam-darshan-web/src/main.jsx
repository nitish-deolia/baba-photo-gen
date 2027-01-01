import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource/anek-devanagari/devanagari-400.css';
import '@fontsource/anek-devanagari/devanagari-600.css';
import '@fontsource/noto-sans-devanagari/devanagari-900.css';
import { App } from './app/App.jsx';
import { LanguageProvider } from './app/LanguageProvider.jsx';
import './styles/styles.css';
import './styles/water-effects.css';

createRoot(document.getElementById('root')).render(
  <LanguageProvider>
    <App />
  </LanguageProvider>
);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .catch((error) => console.error('Service worker registration failed:', error));
  });
}
