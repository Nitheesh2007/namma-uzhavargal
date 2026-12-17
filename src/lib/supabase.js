import { createClient } from '@supabase/supabase-js';

const ACTIVE_SUPABASE_URL = 'https://secmgvrhhpggialirgvm.supabase.co';
const ACTIVE_PUBLISHABLE_KEY = 'sb_publishable___hz1qZi0NNL7ik9BsvP9Q_dXHgvoNW';

const envUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

// Guard against stale deployment env vars pointing to the retired Supabase project
const isRetiredProject = envUrl.includes('lnvtfdbkuezufibqauln');

const resolvedUrl = !envUrl || isRetiredProject ? ACTIVE_SUPABASE_URL : envUrl;
const supabaseAnonKey = !envKey || isRetiredProject ? ACTIVE_PUBLISHABLE_KEY : envKey;

// Route browser traffic through the same-origin /sb proxy on deployed HTTPS origins
// so admin login and data calls are unaffected by third-party DNS/ISP blocks.
const useSameOriginProxy =
  typeof window !== 'undefined' &&
  resolvedUrl === ACTIVE_SUPABASE_URL &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1';

const supabaseUrl = useSameOriginProxy
  ? `${window.location.origin}/sb`
  : resolvedUrl;

export const isSupabaseConfigured = Boolean(resolvedUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
