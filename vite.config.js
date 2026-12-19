import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { handleOfficialSync } from './api/official-sync.js';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const targetUrl = (env.VITE_SUPABASE_URL || env.SUPABASE_URL || '')
    .trim()
    .replace(/\/+$/, '');

  const proxy = targetUrl
    ? {
        '/api/sb': {
          target: targetUrl,
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/api\/sb/, ''),
        },
      }
    : undefined;

  const officialSyncDevPlugin = {
    name: 'official-sync-dev-middleware',
    configureServer(server) {
      server.middlewares.use('/api/official-sync', (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'POST') return next();
        handleOfficialSync(req, res, env).catch((err) => {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: err?.message || 'Sync error' }));
        });
      });
    },
  };

  return {
    plugins: [react(), officialSyncDevPlugin],
    server: proxy ? { proxy } : undefined,
    preview: proxy ? { proxy } : undefined,
  };
});
