import React from 'react';

function ActionIcon({ name }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="23"
      height="23"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === 'instagram' && (
        <>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.7" r="1" fill="currentColor" stroke="none" />
        </>
      )}
      {name === 'download' && (
        <>
          <path d="M12 3v12m-5-5 5 5 5-5" />
          <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
        </>
      )}
      {name === 'change' && (
        <>
          <rect x="6" y="3" width="15" height="15" rx="2" />
          <path d="M3 7v12a2 2 0 0 0 2 2h12" />
          <path d="m7 15 4-4 3 3 3-4 4 5" />
          <circle cx="11" cy="7.5" r="1.2" />
        </>
      )}
    </svg>
  );
}

export function StoryAction({ icon, label, onClick, href, disabled = false, primary = false }) {
  const className = `pill icon-action${primary ? ' primary' : ''}`;
  const iconElement = <ActionIcon name={icon} />;

  return (
    <span className="story-action">
      {href ? (
        <a className={className} href={href} aria-label={label}>
          {iconElement}
        </a>
      ) : (
        <button
          type="button"
          className={className}
          onClick={onClick}
          disabled={disabled}
          aria-label={label}
        >
          {iconElement}
        </button>
      )}
      <span className="story-action-tooltip" aria-hidden="true">
        {label}
      </span>
    </span>
  );
}
