-- ============================================================================
-- Namma Uzhavargal (நம்ம உழவர்கள்) - Supabase Database Schema
-- Run this script in Supabase SQL Editor or via Supabase migration.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Main registrations table
CREATE TABLE IF NOT EXISTS public.farmer_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  mobile_number TEXT UNIQUE NOT NULL,
  district TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT farmer_registrations_mobile_format_chk
    CHECK (mobile_number ~ '^[6-9][0-9]{9}$'),
  CONSTRAINT farmer_registrations_full_name_chk
    CHECK (char_length(btrim(full_name)) >= 2),
  CONSTRAINT farmer_registrations_district_chk
    CHECK (char_length(btrim(district)) >= 2)
);

-- If upgrading from an earlier schema that had a NOT NULL location column, relax it safely
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'farmer_registrations'
      AND column_name = 'location'
  ) THEN
    ALTER TABLE public.farmer_registrations DROP CONSTRAINT IF EXISTS farmer_registrations_location_chk;
    ALTER TABLE public.farmer_registrations ALTER COLUMN location DROP NOT NULL;
  END IF;
END $$;

-- 2. Indexes for fast search, filtering, and sorting in the Admin Dashboard
CREATE INDEX IF NOT EXISTS idx_farmer_registrations_full_name
  ON public.farmer_registrations USING btree (lower(full_name));

CREATE INDEX IF NOT EXISTS idx_farmer_registrations_mobile_number
  ON public.farmer_registrations USING btree (mobile_number);

CREATE INDEX IF NOT EXISTS idx_farmer_registrations_district
  ON public.farmer_registrations USING btree (district);

CREATE INDEX IF NOT EXISTS idx_farmer_registrations_created_at
  ON public.farmer_registrations USING btree (created_at DESC);

-- 3. Authorized Admin Accounts table
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT admin_users_email_chk
    CHECK (char_length(btrim(email)) >= 3)
);

CREATE INDEX IF NOT EXISTS idx_admin_users_lower_email
  ON public.admin_users USING btree (lower(email));

-- Clean up legacy helper if present (RLS uses inline (SELECT auth.jwt()) directly)
DROP FUNCTION IF EXISTS public.is_admin();

-- 4. Strict Row Level Security (RLS)
ALTER TABLE public.farmer_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Remove all default privileges from public roles
REVOKE ALL ON public.farmer_registrations FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.admin_users FROM PUBLIC, anon, authenticated;

-- Grant required table permissions:
-- - service_role needs full access for server-side registration API (/api/register)
-- - authenticated users only get SELECT/DELETE (enforced by RLS below)
GRANT ALL ON public.farmer_registrations TO service_role;
GRANT ALL ON public.admin_users TO service_role;
GRANT SELECT, DELETE ON public.farmer_registrations TO authenticated;
GRANT SELECT ON public.admin_users TO authenticated;

-- Drop existing policies cleanly if re-running script
DROP POLICY IF EXISTS "Admins can view farmer registrations" ON public.farmer_registrations;
DROP POLICY IF EXISTS "Admins can delete farmer registrations" ON public.farmer_registrations;
DROP POLICY IF EXISTS "Admin users can view their own admin record" ON public.admin_users;

-- Authenticated users can only check if their own non-anonymous verified email is in admin_users
CREATE POLICY "Admin users can view their own admin record"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (
    COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    AND NULLIF(btrim(COALESCE((SELECT auth.jwt()) ->> 'email', '')), '') IS NOT NULL
    AND lower(email) = lower((SELECT auth.jwt()) ->> 'email')
  );

-- Only authorized non-anonymous admins can read registration records
CREATE POLICY "Admins can view farmer registrations"
  ON public.farmer_registrations
  FOR SELECT
  TO authenticated
  USING (
    COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    AND NULLIF(btrim(COALESCE((SELECT auth.jwt()) ->> 'email', '')), '') IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.admin_users AS a
      WHERE lower(a.email) = lower((SELECT auth.jwt()) ->> 'email')
    )
  );

-- Only authorized non-anonymous admins can delete registration records
CREATE POLICY "Admins can delete farmer registrations"
  ON public.farmer_registrations
  FOR DELETE
  TO authenticated
  USING (
    COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    AND NULLIF(btrim(COALESCE((SELECT auth.jwt()) ->> 'email', '')), '') IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.admin_users AS a
      WHERE lower(a.email) = lower((SELECT auth.jwt()) ->> 'email')
    )
  );

-- 5. Enable Supabase Realtime on farmer_registrations (filtered by RLS for admins)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
     AND NOT EXISTS (
       SELECT 1
       FROM pg_publication_tables
       WHERE pubname = 'supabase_realtime'
         AND schemaname = 'public'
         AND tablename = 'farmer_registrations'
     ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.farmer_registrations;
  END IF;
END $$;
