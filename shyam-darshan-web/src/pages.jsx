import React from 'react';
import { useLanguage } from './LanguageProvider.jsx';
import { DarshanArtwork } from './DarshanArtwork.jsx';
import { ChantEditor } from './StudioEditor.jsx';
import { PhotoCropEditor } from './PhotoCropEditor.jsx';

export function HomePage() {
  const { content } = useLanguage();
  function showSteps() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
  }

  return <>
    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow">{content.home.eyebrow}</div>
        <h1>{content.home.title} <em>{content.home.accent}</em><br />{content.home.subtitle}</h1>
        <p>{content.home.description}</p>
        <div className="actions">
          <a className="pill primary" href="#studio">{content.home.open} <span aria-hidden="true">↗</span></a>
          <button className="pill" onClick={showSteps}>{content.home.how}</button>
        </div>
      </div>
      <div className="hero-art"><DarshanArtwork /></div>
      <div className="hero-caption">{content.brand.devotionalName}</div>
    </section>
    <section id="how-it-works" className="steps-strip" aria-label={content.home.stepsLabel}>
      {content.home.steps.map((step, index) => <div className="step-card" key={step.title}>
        <span className="step-number">{String(index + 1).padStart(2, '0')}</span>
        <div><strong>{step.title}</strong><small>{step.description}</small></div>
      </div>)}
    </section>
  </>;
}

function PageHeading({ back, destination, eyebrow, title, accent, description }) {
  return <>
    <a className="back-link" href={destination}><span aria-hidden="true">←</span> {back}</a>
    <div className="eyebrow">{eyebrow}</div>
    <h1>{title} <em>{accent}</em></h1>
    <p className="lead">{description}</p>
  </>;
}

export function StudioPage({ photo, message, dragging, setDragging, loadFile, removePhoto, prepareStory, editor }) {
  const { content } = useLanguage();
  const text = content.studio;
  return <section className="flow-card">
    <PageHeading back={text.back} destination="#home" eyebrow={text.eyebrow}
      title={text.title} accent={text.accent} description={text.description} />
    <label className={`dropzone${dragging ? ' dragover' : ''}`} htmlFor="photoInput"
      onDragOver={event => { event.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={event => { event.preventDefault(); setDragging(false); loadFile(event.dataTransfer.files[0]); }}>
      <input id="photoInput" type="file" accept="image/jpeg,image/png,image/webp"
        onChange={event => { loadFile(event.target.files[0]); event.target.value = ''; }} />
      <span className="upload-symbol" aria-hidden="true">＋</span>
      <strong>{photo ? text.replace : text.choose}</strong>
      <span>{text.drop}</span>
      <small>{text.formats}</small>
    </label>
    {photo && <div className="photo-meta">
      <span className="status-dot" /><span>{photo.name}</span>
      <button className="pill compact" onClick={removePhoto}>{text.remove}</button>
    </div>}
    {photo && <PhotoCropEditor image={photo.image} crop={editor.crop} onChange={editor.setCrop} />}
    <ChantEditor overrides={editor.overrides} date={editor.date} onSave={editor.saveLabel} onReset={editor.resetLabels} />
    <div className="actions flow-actions">
      <button className="pill primary" disabled={!photo} onClick={prepareStory}>{text.preview} <span aria-hidden="true">→</span></button>
    </div>
    <p className="status" role="status">{message}</p>
    <p className="privacy-note">{text.privacy}</p>
  </section>;
}

export function StoryPage({ photo, ready, canvasRef, download, share, message }) {
  const { content } = useLanguage();
  const text = content.story;
  return <section className="flow-card story-card">
    <PageHeading back={text.back} destination="#studio" eyebrow={text.eyebrow}
      title={text.title} accent={text.accent} description={text.description} />
    {photo ? <>
      <div className="story-frame">
        {!ready && <div className="empty-state">{text.preparing}</div>}
        <canvas ref={canvasRef} width="1080" height="1920" hidden={!ready} aria-label={text.canvasLabel} />
      </div>
      <div className="actions flow-actions">
        <button className="pill primary" disabled={!ready} onClick={share}>{text.share}</button>
        <button className="pill" disabled={!ready} onClick={download}>{text.download}</button>
        <a className="pill" href="#studio">{text.change}</a>
      </div>
      <p className="privacy-note">{text.shareHint}</p>
      <p className="status" role="status">{message}</p>
    </> : <div className="actions flow-actions"><a className="pill primary" href="#studio">{text.choose}</a></div>}
  </section>;
}
