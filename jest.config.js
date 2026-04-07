/** @type {import('jest').Config} */
export default {
    testEnvironment: 'jsdom',
    transform: {
        '^.+\\.[tj]sx?$': [
            'ts-jest',
            {
                isolatedModules: true,
                useESM: true,
                tsconfig: {
                    jsx: 'react-jsx',
                },
            },
        ],
    },
    extensionsToTreatAsEsm: ['.ts', '.tsx'],
    moduleNameMapper: {
        '^(\\.{1,2}/.*)\\.js$': '$1',
        '^@mui/material/Box$': '<rootDir>/src/__mocks__/mui/Box.tsx',
        '^@mui/material/Button$': '<rootDir>/src/__mocks__/mui/Button.tsx',
        '^@mui/material/Divider$': '<rootDir>/src/__mocks__/mui/Divider.tsx',
        '^@mui/material/Typography$': '<rootDir>/src/__mocks__/mui/Typography.tsx',
        '^@mui/material/FormControl$': '<rootDir>/src/__mocks__/mui/FormControl.tsx',
        '^@mui/material/InputLabel$': '<rootDir>/src/__mocks__/mui/InputLabel.tsx',
        '^@mui/material/Select$': '<rootDir>/src/__mocks__/mui/Select.tsx',
        '^@mui/material/MenuItem$': '<rootDir>/src/__mocks__/mui/MenuItem.tsx',
        '^@mui/material/TextField$': '<rootDir>/src/__mocks__/mui/TextField.tsx',
        '^@mui/material/IconButton$': '<rootDir>/src/__mocks__/mui/IconButton.tsx',
        '^@mui/material/ToggleButtonGroup$': '<rootDir>/src/__mocks__/mui/ToggleButtonGroup.tsx',
        '^@mui/material/ToggleButton$': '<rootDir>/src/__mocks__/mui/ToggleButton.tsx',
        '^@mui/material/Chip$': '<rootDir>/src/__mocks__/mui/Chip.tsx',
        '^@mui/material/Unstable_Grid2$': '<rootDir>/src/__mocks__/mui/Grid.tsx',
        '^@mui/material/Unstable_Grid2/(.*)$': '<rootDir>/src/__mocks__/mui/Grid.tsx',
        '^@mui/material/(.*)$': '<rootDir>/node_modules/@mui/material/node/$1',
        '^@mui/icons-material/(.*)$': '<rootDir>/src/__mocks__/mui/Icon.tsx',
        '^@mui/system/Unstable_Grid(.*)$': '<rootDir>/src/__mocks__/mui/Grid.tsx',
        '^@mui/system/Unstable_Grid$': '<rootDir>/node_modules/@mui/system/Grid/index.js',
        '^@mui/system/(.*)$': '<rootDir>/node_modules/@mui/system/$1',
        '^@mui/base/(.*)$': '<rootDir>/node_modules/@mui/base/$1',
    },
    testPathIgnorePatterns: ['/node_modules/', '/dist/'],
    testTimeout: 30000,
    setupFilesAfterEnv: ['<rootDir>/src/__mocks__/jest.setup.ts'],
};
