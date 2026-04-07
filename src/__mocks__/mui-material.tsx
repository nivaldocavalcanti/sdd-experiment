/**
 * Lightweight MUI component mocks for Jest/jsdom.
 * Used via moduleNameMapper in jest.config.js.
 */
import React from 'react';

export const Box = ({ children, ...p }: any) => <div {...p}>{children}</div>;
export const Button = ({ children, startIcon, ...p }: any) => <button {...p}>{startIcon}{children}</button>;
export const Divider = (p: any) => <hr {...p} />;
export const Typography = ({ children, ...p }: any) => <span {...p}>{children}</span>;
export const FormControl = ({ children, ...p }: any) => <div className="MuiFormControl-root" {...p}>{children}</div>;
export const InputLabel = ({ children, ...p }: any) => <label {...p}>{children}</label>;
export const MenuItem = ({ children, value, ...p }: any) => <option value={value} {...p}>{children}</option>;
export const IconButton = ({ children, ...p }: any) => <button {...p}>{children}</button>;

export const Select = ({ children, value, onChange, inputProps, label, labelId, ...p }: any) => (
  <select aria-label={inputProps?.['aria-label'] ?? label} value={value} onChange={onChange} {...p}>
    {children}
  </select>
);

export const TextField = ({ label, value, onChange, type, inputProps, ...p }: any) => (
  <input
    aria-label={inputProps?.['aria-label'] ?? label}
    type={type ?? 'text'}
    value={value}
    onChange={onChange}
  />
);

export const ToggleButtonGroup = ({ children, value, onChange, ...p }: any) => (
  <div {...p}>
    {React.Children.map(children, (child: any) =>
      React.isValidElement(child)
        ? React.cloneElement(child as React.ReactElement<any>, { _groupOnChange: onChange })
        : child
    )}
  </div>
);

export const ToggleButton = ({ children, value, _groupOnChange, ...p }: any) => (
  <button
    role="button"
    aria-label={p['aria-label'] ?? value}
    onClick={(e: any) => _groupOnChange?.(e, value)}
    {...p}
  >
    {children}
  </button>
);

export default {
  Box, Button, Divider, Typography, FormControl, InputLabel,
  MenuItem, IconButton, Select, TextField, ToggleButtonGroup, ToggleButton,
};
