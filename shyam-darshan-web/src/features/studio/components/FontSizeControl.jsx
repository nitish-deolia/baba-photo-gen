import React from 'react';

export function FontSizeControl({ label, value, max, onChange }) {
  return (
    <label className="font-size-control">
      <span>
        {label} <output>{value} px</output>
      </span>
      <input
        type="range"
        min="18"
        max={max}
        step="1"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}
