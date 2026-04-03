import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * https://vitejs.dev/config/
 * @type { import('vite').UserConfig }
 */
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: [
            {
                find: /^@mui\/icons-material\/(.*)/,
                replacement: '@mui/icons-material/esm/$1',
            },
        ],
    },
    server: {
        port: 8080,
        host: true,
    },
    define: { 'process.env': {} },
});
