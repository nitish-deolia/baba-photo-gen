import React from 'react';

export function GlassSwitch({ checked, onToggle, label, first, second, className = '' }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`glass-switch ${className}`}
      onClick={onToggle}
    >
      <span className="switch-thumb" aria-hidden="true" />
      <span className="switch-option" aria-hidden="true">
        {first}
      </span>
      <span className="switch-option" aria-hidden="true">
        {second}
      </span>
    </button>
  );
}
