import React from 'react';
const TextField = ({ label, value, onChange, type, inputProps, size, sx, ...p }: any) => (
  <input
    aria-label={inputProps?.['aria-label'] ?? label}
    type={type ?? 'text'}
    value={value}
    onChange={onChange}
  />
);
export default TextField;
