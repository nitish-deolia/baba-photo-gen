import React from 'react';
import { useLanguage } from '../../app/LanguageProvider.jsx';
import { PageHeading } from '../../components/layout/PageHeading.jsx';
import { StoryAction } from './StoryAction.jsx';

export function StoryPage({
  photo,
  ready,
  canvasRef,
  download,
  downloadFile,
  share,
  canSaveToPhotos,
  photoShareFailed,
  message
}) {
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
          <div className="actions flow-actions story-actions">
            <StoryAction
              icon="instagram"
              label={text.share}
              onClick={share}
              disabled={!ready}
              primary
            />
            <StoryAction
              icon="download"
              label={canSaveToPhotos ? text.saveToPhotos : text.download}
              onClick={download}
              disabled={!ready}
            />
            <StoryAction icon="change" label={text.change} href="#studio" />
          </div>
          {canSaveToPhotos && <p className="privacy-note">{text.photoSaveHint}</p>}
          <p className="privacy-note">{text.shareHint}</p>
          <p className="status" role="status">
            {message}
          </p>
          {photoShareFailed && (
            <button className="pill compact" type="button" onClick={downloadFile}>
              {text.download}
            </button>
          )}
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
