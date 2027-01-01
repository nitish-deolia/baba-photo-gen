import React, { useState } from 'react';
import { useLanguage } from '../../../app/LanguageProvider.jsx';
import { localDate } from '../../story/renderStory.js';
import { FontSizeControl } from './FontSizeControl.jsx';

export function ChantEditor({
  overrides,
  sizes,
  hidden,
  extra,
  date,
  onExtraChange,
  onVisibilityChange,
  onSave,
  onReset
}) {
  const { content } = useLanguage();
  const text = content.studio.customize;
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState('');
  const [draftSize, setDraftSize] = useState(0);

  function edit(index, label) {
    setEditing(index);
    setDraft(label.date ? date || localDate() : (overrides[index] ?? label.text));
    setDraftSize(sizes[index] || label.size);
  }

  function save() {
    if (editing === null || (content.render.labels[editing].date && !draft)) return;
    onSave(editing, draft, draftSize);
    setEditing(null);
  }

  function reset() {
    onReset();
    setEditing(null);
  }

  function updateExtra(changes) {
    onExtraChange((previous) => ({ ...previous, ...changes }));
  }

  return (
    <details className="studio-panel chant-editor">
      <summary>{text.title}</summary>
      <p>
        {text.hint} {text.fitHint}
      </p>
      <div className="chant-list">
        {content.render.labels.map((label, index) => (
          <div className="chant-row" key={index}>
            <div className="chant-heading">
              <div>
                <strong>{text.labels[index]}</strong>
                <small>{label.date ? date || localDate() : (overrides[index] ?? label.text)}</small>
              </div>
              <button className="pill compact" onClick={() => edit(index, label)}>
                {text.edit}
              </button>
            </div>
            <label className="chant-check">
              <input
                type="checkbox"
                checked={!hidden[index]}
                onChange={(event) => onVisibilityChange(index, event.target.checked)}
              />
              {text.show} · {text.labels[index]}
            </label>
            {editing === index && (
              <form
                className="chant-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  save();
                }}
              >
                <input
                  type={label.date ? 'date' : 'text'}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  aria-label={text.labels[index]}
                  maxLength={label.date ? undefined : 160}
                  required={label.date}
                />
                <FontSizeControl
                  label={text.fontSize}
                  value={draftSize}
                  max={label.maxSize}
                  onChange={setDraftSize}
                />
                <div className="actions">
                  <button className="pill primary compact" type="submit">
                    {text.save}
                  </button>
                  <button className="pill compact" type="button" onClick={() => setEditing(null)}>
                    {text.cancel}
                  </button>
                </div>
              </form>
            )}
          </div>
        ))}
      </div>
      <div className="chant-row extra-chant">
        <label className="chant-check">
          <input
            type="checkbox"
            checked={extra.enabled}
            onChange={(event) => updateExtra({ enabled: event.target.checked })}
          />
          <strong>{text.extraTitle}</strong>
        </label>
        <p>{text.extraHint}</p>
        {extra.enabled && (
          <div className="chant-form">
            <input
              type="text"
              value={extra.text}
              placeholder={text.extraPlaceholder}
              aria-label={text.extraLabel}
              maxLength={100}
              onChange={(event) => updateExtra({ text: event.target.value })}
            />
            <FontSizeControl
              label={text.fontSize}
              value={extra.size}
              max={content.render.extraChant.maxSize}
              onChange={(size) => updateExtra({ size })}
            />
          </div>
        )}
      </div>
      <button className="pill compact" onClick={reset}>
        {text.reset}
      </button>
    </details>
  );
}
