import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../app/LanguageProvider.jsx';
import { pages } from '../../app/usePageNavigation.js';
import { LotusMark } from '../art/DarshanArtwork.jsx';
import { LanguageToggle } from '../ui/LanguageToggle.jsx';
import { ThemeToggle } from '../ui/ThemeToggle.jsx';

export function SiteHeader({ page }) {
  const { content } = useLanguage();
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    function onPrompt(event) {
      event.preventDefault();
      setInstallPrompt(event);
    }
    function onInstalled() {
      setInstallPrompt(null);
    }
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function installApp() {
    if (!installPrompt) return;
    try {
      await installPrompt.prompt();
      await installPrompt.userChoice;
    } catch {
      // The browser may dismiss or invalidate the installation prompt.
    } finally {
      setInstallPrompt(null);
    }
  }

  return (
    <header className="topbar">
      <a className="wordmark" href="#home" aria-label={content.brand.homeLabel}>
        <span className="brand-icon">
          <LotusMark />
        </span>
        <span>
          <strong>{content.brand.name}</strong>
          <small>{content.brand.subtitle}</small>
        </span>
      </a>
      <nav className="nav-links" aria-label={content.navigation.label}>
        {pages.map((destination) => (
          <a
            key={destination}
            href={`#${destination}`}
            aria-current={page === destination ? 'page' : undefined}
          >
            {content.navigation[destination]}
          </a>
        ))}
      </nav>
      <div className="header-actions">
        <ThemeToggle />
        <LanguageToggle />
        {installPrompt && (
          <button className="pill compact install-button" onClick={installApp}>
            {content.navigation.install}
          </button>
        )}
      </div>
    </header>
  );
}
