import React from 'react';
const Button = ({ children, startIcon, ...p }: any) => <button {...p}>{startIcon}{children}</button>;
export default Button;
