import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let preferProxy = false;

function getUrlString(input) {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.href;
  return input?.url || '';
}

function toProxyInput(input) {
  if (typeof window === 'undefined' || !supabaseUrl) return null;
  const raw = getUrlString(input);
  if (!raw.startsWith(supabaseUrl)) return null;
  const proxiedUrl = `${window.location.origin}/api/sb${raw.slice(supabaseUrl.length)}`;
  if (typeof input === 'string' || input instanceof URL) return proxiedUrl;
  return new Request(proxiedUrl, input);
}

async function resilientFetch(input, init) {
  if (preferProxy) {
    const proxied = toProxyInput(input);
    if (proxied) {
      return window.fetch(proxied, init);
    }
  }

  const backupRequest =
    typeof Request !== 'undefined' && input instanceof Request ? input.clone() : input;

  try {
    return await window.fetch(input, init);
  } catch (directError) {
    const proxied = toProxyInput(backupRequest);
    if (!proxied) throw directError;
    const proxyResponse = await window.fetch(proxied, init);
    const contentType = proxyResponse.headers.get('content-type') || '';
    if (proxyResponse.status === 404 && contentType.includes('text/html')) {
      throw directError;
    }
    preferProxy = true;
    return proxyResponse;
  }
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        fetch: (...args) => resilientFetch(...args),
      },
    })
  : null;
