import React from 'react';
const Grid = ({ children, ...p }: any) => <div {...p}>{children}</div>;
export default Grid;
export const createGrid = () => Grid;
export const gridClasses = {};
