import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Serves Vercel-style /api/register during local `vite dev` so beginners can
 * run the full app with `npm run dev` without needing the Vercel CLI.
 */
function localApiPlugin() {
  return {
    name: 'local-api-plugin',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '');
      if (env.SUPABASE_URL && !process.env.SUPABASE_URL) {
        process.env.SUPABASE_URL = env.SUPABASE_URL;
      }
      if (env.VITE_SUPABASE_URL && !process.env.VITE_SUPABASE_URL) {
        process.env.VITE_SUPABASE_URL = env.VITE_SUPABASE_URL;
      }
      if (env.SUPABASE_SERVICE_ROLE_KEY && !process.env.SUPABASE_SERVICE_ROLE_KEY) {
        process.env.SUPABASE_SERVICE_ROLE_KEY = env.SUPABASE_SERVICE_ROLE_KEY;
      }

      server.middlewares.use('/api/register', async (req, res, next) => {
        if (!req.url || req.url === '/' || req.url.startsWith('/?')) {
          try {
            const chunks = [];
            for await (const chunk of req) {
              chunks.push(chunk);
            }
            const rawBody = Buffer.concat(chunks).toString('utf8');
            let parsedBody = {};
            if (rawBody) {
              try {
                parsedBody = JSON.parse(rawBody);
              } catch {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ code: 'INVALID_JSON', message: 'Invalid JSON request body' }));
                return;
              }
            }

            req.body = parsedBody;

            const vercelRes = {
              status(code) {
                res.statusCode = code;
                return this;
              },
              setHeader(name, value) {
                res.setHeader(name, value);
                return this;
              },
              json(payload) {
                if (!res.headersSent) {
                  res.setHeader('Content-Type', 'application/json');
                }
                res.end(JSON.stringify(payload));
                return this;
              },
              end(payload) {
                res.end(payload);
                return this;
              },
            };

            const { default: handler } = await server.ssrLoadModule('/api/register.js');
            await handler(req, vercelRes);
          } catch (err) {
            console.error('Local API error:', err);
            if (!res.headersSent) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ code: 'SERVER_ERROR', message: 'Internal server error' }));
            }
          }
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'supabase-vendor': ['@supabase/supabase-js'],
          'icons-vendor': ['lucide-react'],
        },
      },
    },
  },
});
