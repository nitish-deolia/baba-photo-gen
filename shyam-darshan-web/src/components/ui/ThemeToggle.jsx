import React, { useEffect, useState } from 'react';
import { GlassSwitch } from './GlassSwitch.jsx';
import { useLanguage } from '../../app/LanguageProvider.jsx';

function savedTheme() {
  try {
    return localStorage.getItem('shyam-theme');
  } catch {
    return null;
  }
}

function initialTheme() {
  const saved = savedTheme();
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function ThemeIcon({ dark = false }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="17"
      height="17"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {dark ? (
        <path d="M20 15.5A9 9 0 0 1 8.5 4a9 9 0 1 0 11.5 11.5Z" />
      ) : (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5L19 19 M19 5l-1.5 1.5 M6.5 17.5L5 19" />
        </>
      )}
    </svg>
  );
}

export function ThemeToggle() {
  const { content } = useLanguage();
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'light' ? '#f4f5fb' : '#192233');
  }, [theme]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event) => {
      if (!savedTheme()) setTheme(event.matches ? 'dark' : 'light');
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  function toggle() {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    try {
      localStorage.setItem('shyam-theme', next);
    } catch {
      // Theme selection remains available for this session.
    }
  }

  return (
    <GlassSwitch
      className="theme-switch"
      checked={theme === 'dark'}
      label={content.navigation.themeLabel}
      onToggle={toggle}
      first={<ThemeIcon />}
      second={<ThemeIcon dark />}
    />
  );
}
