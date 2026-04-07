import React from 'react';
const InputLabel = ({ children, id, ...p }: any) => <label htmlFor={id} {...p}>{children}</label>;
export default InputLabel;
