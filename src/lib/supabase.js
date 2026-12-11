import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSecretKeyMisused = Boolean(supabaseAnonKey?.startsWith('sb_secret_'));
export const isUrlInAnonKey = Boolean(
  supabaseAnonKey && /^https?:\/\//i.test(supabaseAnonKey)
);
export const isInvalidAnonKey = isSecretKeyMisused || isUrlInAnonKey;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    /^https?:\/\//i.test(supabaseUrl) &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-id') &&
    !supabaseAnonKey.includes('your-supabase-anon-key') &&
    !isInvalidAnonKey
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
