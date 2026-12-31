import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource/anek-devanagari/devanagari-400.css';
import '@fontsource/anek-devanagari/devanagari-600.css';
import '@fontsource/anek-devanagari/devanagari-700.css';
import '@fontsource/noto-sans-devanagari/devanagari-700.css';
import { LanguageProvider, useLanguage } from './LanguageProvider.jsx';
import { LanguageToggle } from './LanguageToggle.jsx';
import { LotusMark } from './DarshanArtwork.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';
import { HomePage, StudioPage, StoryPage } from './pages.jsx';
import { renderStory } from './renderStory.js';
import { DEFAULT_CROP } from './crop.js';
import { useWaterButtons } from './useWaterButtons.js';
import './styles.css';
import './water-effects.css';

const pages = ['home', 'studio', 'story'];

function currentPage() {
  const hash = window.location.hash.slice(1);
  return pages.includes(hash) ? hash : 'home';
}

function storyFilename() {
  const date = new Date();
  const parts = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')];
  return `shyam-darshan-${parts.join('-')}.jpg`;
}

function saveFile(file) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Header({ page }) {
  const { content } = useLanguage();
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const onPrompt = event => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const onInstalled = () => setInstallPrompt(null);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function installApp() {
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

  return <header className="topbar">
    <a className="wordmark" href="#home" aria-label={content.brand.homeLabel}>
      <span className="brand-icon"><LotusMark /></span>
      <span><strong>{content.brand.name}</strong><small>{content.brand.subtitle}</small></span>
    </a>
    <nav className="nav-links" aria-label={content.navigation.label}>
      {pages.map(destination => <a key={destination} href={`#${destination}`}
        aria-current={page === destination ? 'page' : undefined}>{content.navigation[destination]}</a>)}
    </nav>
    <div className="header-actions">
      <ThemeToggle />
      <LanguageToggle />
      {installPrompt && <button className="pill compact install-button" onClick={installApp}>{content.navigation.install}</button>}
    </div>
  </header>;
}

function App() {
  useWaterButtons();
  const { content } = useLanguage();
  const [page, setPage] = useState(currentPage);
  const canvasRef = useRef(null);
  const requestRef = useRef(0);
  const [crop, setCrop] = useState(DEFAULT_CROP);
  const [overrides, setOverrides] = useState({});
  const [date, setDate] = useState('');
  const [photo, setPhoto] = useState(null);
  const [message, setMessage] = useState('initial');
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const onChange = () => {
      setPage(currentPage());
      setMessage('');
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  useEffect(() => {
    if (!photo) return;
    return () => URL.revokeObjectURL(photo.url);
  }, [photo]);

  useEffect(() => {
    setFile(null);
    if (!photo || page !== 'story') return;
    let cancelled = false;

    async function draw() {
      try {
        await document.fonts.load('700 45px "Noto Sans Devanagari"', content.render.labels[0].text);
        await document.fonts.ready;
        if (cancelled) return;
        const canvas = canvasRef.current;
        renderStory(canvas, photo.image, { crop, overrides, date });
        canvas.toBlob(blob => {
          if (cancelled) return;
          if (!blob) {
            setMessage('render');
            return;
          }
          setFile(new File([blob], storyFilename(), { type: 'image/jpeg' }));
        }, 'image/jpeg', .94);
      } catch {
        if (!cancelled) setMessage('render');
      }
    }

    draw();
    return () => { cancelled = true; };
  }, [photo, page, crop, overrides, date]);

  async function loadFile(selected) {
    if (!selected) return;
    const request = ++requestRef.current;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type)) {
      setMessage('format');
      return;
    }
    if (selected.size > 15 * 1024 * 1024) {
      setMessage('size');
      return;
    }

    const url = URL.createObjectURL(selected);
    let accepted = false;
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      if (request !== requestRef.current) return;
      accepted = true;
      setCrop(DEFAULT_CROP);
      setPhoto({ image, url, name: selected.name });
      setMessage('selected');
    } catch {
      if (request === requestRef.current) setMessage('decode');
    } finally {
      if (!accepted) URL.revokeObjectURL(url);
    }
  }

  function saveLabel(index, value) {
    if (content.render.labels[index].date) setDate(value);
    else setOverrides(previous => ({ ...previous, [index]: value }));
  }

  function resetLabels() {
    setOverrides({});
    setDate('');
  }

  function removePhoto() {
    requestRef.current++;
    setPhoto(null);
    setFile(null);
    setMessage('initial');
  }

  function prepareStory() {
    if (photo) window.location.hash = 'story';
  }

  async function shareStory() {
    if (!file) return;
    if (!navigator.share || !navigator.canShare?.({ files: [file] })) {
      saveFile(file);
      setMessage('shareFallback');
      return;
    }
    try {
      await navigator.share({ files: [file] });
    } catch (error) {
      if (error.name !== 'AbortError') setMessage('shareError');
    }
  }

  return <div className="app">
    <Header page={page} />
    <main className="page-shell" key={page}>
      {page === 'home' && <HomePage />}
      {page === 'studio' && <StudioPage photo={photo} message={content.messages[message] || ''} dragging={dragging}
        setDragging={setDragging} loadFile={loadFile} removePhoto={removePhoto} prepareStory={prepareStory}
        editor={{ crop, setCrop, overrides, date, saveLabel, resetLabels }} />}
      {page === 'story' && <StoryPage photo={photo} ready={Boolean(file)} canvasRef={canvasRef}
        download={() => file && saveFile(file)} share={shareStory} message={content.messages[message] || ''} />}
    </main>
    <footer className="page-footer"><span>{content.brand.footer}</span><span>{content.brand.devotionalName}</span></footer>
  </div>;
}

createRoot(document.getElementById('root')).render(<LanguageProvider><App /></LanguageProvider>);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(error => console.error('Service worker registration failed:', error));
  });
}
