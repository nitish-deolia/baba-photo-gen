import React from 'react';
import { useLanguage } from '../../app/LanguageProvider.jsx';
import { PageHeading } from '../../components/layout/PageHeading.jsx';
import { ChantEditor } from './components/ChantEditor.jsx';
import { PhotoCropEditor } from './components/PhotoCropEditor.jsx';

export function StudioPage({ photo, message, loadFile, removePhoto, prepareStory, editor }) {
  const { content } = useLanguage();
  const text = content.studio;
  const [dragging, setDragging] = React.useState(false);
  return (
    <section className="flow-card">
      <PageHeading
        back={text.back}
        destination="#home"
        eyebrow={text.eyebrow}
        title={text.title}
        accent={text.accent}
        description={text.description}
      />
      <label
        className={`dropzone${dragging ? ' dragover' : ''}`}
        htmlFor="photoInput"
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          loadFile(event.dataTransfer.files[0]);
        }}
      >
        <input
          id="photoInput"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => {
            loadFile(event.target.files[0]);
            event.target.value = '';
          }}
        />
        <span className="upload-symbol" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" focusable="false">
            <path
              d="M12 5v14M5 12h14"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <strong>{photo ? text.replace : text.choose}</strong>
        <span>{text.drop}</span>
        <small>{text.formats}</small>
      </label>
      {photo && (
        <div className="photo-meta">
          <span className="status-dot" />
          <span>{photo.name}</span>
          <button className="pill compact" onClick={removePhoto}>
            {text.remove}
          </button>
        </div>
      )}
      {photo && (
        <PhotoCropEditor image={photo.image} crop={editor.crop} onChange={editor.setCrop} />
      )}
      <ChantEditor
        overrides={editor.overrides}
        sizes={editor.sizes}
        hidden={editor.hidden}
        extra={editor.extra}
        onExtraChange={editor.setExtra}
        onVisibilityChange={editor.setLabelVisible}
        date={editor.date}
        onSave={editor.saveLabel}
        onReset={editor.resetLabels}
      />
      <div className="actions flow-actions">
        <button className="pill primary" disabled={!photo} onClick={prepareStory}>
          {text.preview} <span aria-hidden="true">→</span>
        </button>
      </div>
      <p className="status" role="status">
        {message}
      </p>
      <p className="privacy-note">{text.privacy}</p>
    </section>
  );
}
