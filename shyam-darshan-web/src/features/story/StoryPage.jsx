import React from 'react';
import { useLanguage } from '../../app/LanguageProvider.jsx';
import { PageHeading } from '../../components/layout/PageHeading.jsx';

export function StoryPage({ photo, ready, canvasRef, download, share, message }) {
  const { content } = useLanguage();
  const text = content.story;
  return (
    <section className="flow-card story-card">
      <PageHeading
        back={text.back}
        destination="#studio"
        eyebrow={text.eyebrow}
        title={text.title}
        accent={text.accent}
        description={text.description}
      />
      {photo ? (
        <>
          <div className="story-frame">
            {!ready && <div className="empty-state">{text.preparing}</div>}
            <canvas
              ref={canvasRef}
              width="1080"
              height="1920"
              hidden={!ready}
              aria-label={text.canvasLabel}
            />
          </div>
          <div className="actions flow-actions">
            <button className="pill primary" disabled={!ready} onClick={share}>
              {text.share}
            </button>
            <button className="pill" disabled={!ready} onClick={download}>
              {text.download}
            </button>
            <a className="pill" href="#studio">
              {text.change}
            </a>
          </div>
          <p className="privacy-note">{text.shareHint}</p>
          <p className="status" role="status">
            {message}
          </p>
        </>
      ) : (
        <div className="actions flow-actions">
          <a className="pill primary" href="#studio">
            {text.choose}
          </a>
        </div>
      )}
    </section>
  );
}
