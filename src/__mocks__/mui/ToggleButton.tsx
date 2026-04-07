import React from 'react';
const ToggleButton = ({ children, value, _groupOnChange, ...p }: any) => (
  <button
    role="button"
    aria-label={p['aria-label'] ?? value}
    onClick={(e: any) => _groupOnChange?.(e, value)}
    {...p}
  >
    {children}
  </button>
);
export default ToggleButton;
