import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import adminAuthHandler from './api/admin-auth';

function localApiPlugin(): Plugin {
  return {
    name: 'butmac-local-api',
    configureServer(server) {
      server.middlewares.use('/api/admin-auth', (req, res) => {
        void adminAuthHandler(req, res);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localApiPlugin()],
  base: './',
});
