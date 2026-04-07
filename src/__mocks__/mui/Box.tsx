import React from 'react';
const Box = ({ children, ...p }: any) => <div {...p}>{children}</div>;
export default Box;
