import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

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

  return {
    plugins: [react()],
    server: proxy ? { proxy } : undefined,
    preview: proxy ? { proxy } : undefined,
  };
});
