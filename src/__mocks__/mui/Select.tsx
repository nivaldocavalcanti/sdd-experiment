import React from 'react';
const Select = ({ children, value, onChange, inputProps, label, labelId, size, sx, ...p }: any) => (
  <select aria-label={inputProps?.['aria-label'] ?? label} value={value} onChange={onChange} {...p}>
    {children}
  </select>
);
export default Select;
