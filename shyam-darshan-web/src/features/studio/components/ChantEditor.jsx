import React, { useState } from 'react';
import { useLanguage } from '../../../app/LanguageProvider.jsx';
import { localDate } from '../../story/renderStory.js';

export function ChantEditor({ overrides, date, onSave, onReset }) {
  const { content } = useLanguage();
  const text = content.studio.customize;
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState('');

  function edit(index, label) {
    setEditing(index);
    setDraft(label.date ? date || localDate() : (overrides[index] ?? label.text));
  }

  function save() {
    if (editing === null) return;
    if (content.render.labels[editing].date && !draft) return;
    onSave(editing, draft);
    setEditing(null);
  }

  function reset() {
    onReset();
    setEditing(null);
  }

  return (
    <details className="studio-panel chant-editor">
      <summary>{text.title}</summary>
      <p>{text.hint}</p>
      <div className="chant-list">
        {content.render.labels.map((label, index) => (
          <div className="chant-row" key={index}>
            <div className="chant-heading">
              <div>
                <strong>{text.labels[index]}</strong>
                <small>{label.date ? date || localDate() : (overrides[index] ?? label.text)}</small>
              </div>
              {editing !== index && (
                <button className="pill compact" onClick={() => edit(index, label)}>
                  {text.edit}
                </button>
              )}
            </div>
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
      <button className="pill compact" onClick={reset}>
        {text.reset}
      </button>
    </details>
  );
}
