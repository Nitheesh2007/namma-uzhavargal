import { createClient } from '@supabase/supabase-js';
import { validateRegistrationInput } from '../src/utils/validation.js';

function getServerSupabaseClient() {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return null;
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export function createRegistrationHandler(clientFactory = getServerSupabaseClient) {
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');

    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }

    if (req.method !== 'POST') {
      return res.status(405).json({
        code: 'METHOD_NOT_ALLOWED',
        message: 'Only POST requests are allowed.',
      });
    }

    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({
          code: 'INVALID_JSON',
          message: 'Invalid JSON payload.',
        });
      }
    }

    const { isValid, errors, data } = validateRegistrationInput(body || {});
    if (!isValid) {
      return res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: 'Please check the submitted registration details.',
        errors,
      });
    }

    const supabase = clientFactory();
    if (!supabase) {
      return res.status(500).json({
        code: 'SERVER_CONFIG_ERROR',
        message:
          'Server database configuration is missing. Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.',
      });
    }

    try {
      // Explicit pre-check before insert (race conditions are still safely handled by UNIQUE constraint below)
      const { data: existing, error: lookupError } = await supabase
        .from('farmer_registrations')
        .select('id')
        .eq('mobile_number', data.mobile_number)
        .maybeSingle();

      if (lookupError) {
        console.error('Duplicate check error:', lookupError);
        if (lookupError.code === 'PGRST205' || lookupError.code === '42P01') {
          return res.status(500).json({
            code: 'TABLE_NOT_FOUND',
            message:
              'Database table farmer_registrations does not exist yet. Run supabase/schema.sql in Supabase SQL Editor.',
          });
        }
        return res.status(500).json({
          code: 'DATABASE_ERROR',
          message: 'Unable to verify registration at the moment. Please try again.',
        });
      }

      if (existing) {
        return res.status(409).json({
          code: 'DUPLICATE_MOBILE',
          message: 'This mobile number is already registered. Thank you for your support!',
        });
      }

      // Atomic insert protected by PostgreSQL UNIQUE constraint on mobile_number
      const { data: created, error: insertError } = await supabase
        .from('farmer_registrations')
        .insert([
          {
            full_name: data.full_name,
            mobile_number: data.mobile_number,
            district: data.district,
          },
        ])
        .select('id, created_at')
        .single();

      if (insertError) {
        // 23505 = unique_violation (handles simultaneous concurrent registration attempts safely)
        if (insertError.code === '23505') {
          return res.status(409).json({
            code: 'DUPLICATE_MOBILE',
            message: 'This mobile number is already registered. Thank you for your support!',
          });
        }

        console.error('Insert error:', insertError);
        return res.status(500).json({
          code: 'DATABASE_ERROR',
          message: 'Unable to save registration. Please try again.',
        });
      }

      return res.status(201).json({
        code: 'REGISTERED',
        registration: {
          id: created.id,
          created_at: created.created_at,
        },
      });
    } catch (err) {
      console.error('Unexpected registration error:', err);
      return res.status(500).json({
        code: 'SERVER_ERROR',
        message: 'An unexpected error occurred. Please try again.',
      });
    }
  };
}

export default createRegistrationHandler();
