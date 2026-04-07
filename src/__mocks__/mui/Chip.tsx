import React from 'react';
const Chip = ({ label, onDelete, size, ...p }: any) => (
  <button role="button" {...p}>
    {label}
    {onDelete && <span aria-label="delete" onClick={onDelete} />}
  </button>
);
export default Chip;
