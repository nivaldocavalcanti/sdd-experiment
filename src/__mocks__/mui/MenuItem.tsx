import React from 'react';
const MenuItem = ({ children, value, ...p }: any) => <option value={value}>{children}</option>;
export default MenuItem;
