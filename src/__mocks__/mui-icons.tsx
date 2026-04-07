/**
 * Lightweight MUI icon mocks for Jest/jsdom.
 * Used via moduleNameMapper in jest.config.js.
 */
import React from 'react';

const Icon = ({ fontSize, ...p }: any) => <span {...p} />;
export default Icon;
