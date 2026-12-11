-- ============================================================================
-- Namma Uzhavargal (நம்ம உழவர்கள்) - Supabase Database Schema
-- Run this entire script in your Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- Enable pgcrypto / uuid generation if not already enabled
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
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Helper function to verify if the current authenticated user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE lower(email) = lower(COALESCE(auth.jwt() ->> 'email', ''))
  );
$$;

-- 5. Strict Row Level Security (RLS)
ALTER TABLE public.farmer_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Remove all default privileges from public roles
REVOKE ALL ON public.farmer_registrations FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.admin_users FROM PUBLIC, anon, authenticated;

-- Grant only required table permissions to authenticated users (enforced further by RLS)
-- Public registrations are inserted strictly through the server-side API using service_role.
GRANT SELECT, DELETE ON public.farmer_registrations TO authenticated;
GRANT SELECT ON public.admin_users TO authenticated;

-- Drop existing policies cleanly if re-running script
DROP POLICY IF EXISTS "Admins can view farmer registrations" ON public.farmer_registrations;
DROP POLICY IF EXISTS "Admins can delete farmer registrations" ON public.farmer_registrations;
DROP POLICY IF EXISTS "Admin users can view their own admin record" ON public.admin_users;

-- Only authorized admins can read registration records
CREATE POLICY "Admins can view farmer registrations"
  ON public.farmer_registrations
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Only authorized admins can delete registration records
CREATE POLICY "Admins can delete farmer registrations"
  ON public.farmer_registrations
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Authenticated users can only check if their own email exists in admin_users
CREATE POLICY "Admin users can view their own admin record"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (lower(email) = lower(COALESCE(auth.jwt() ->> 'email', '')));

-- ============================================================================
-- AFTER RUNNING THIS SCRIPT:
-- 1. Create an admin user in Supabase Dashboard -> Authentication -> Users -> Add user
-- 2. Register that user's email as an authorized admin by running:
--    INSERT INTO public.admin_users (email) VALUES ('your-admin@example.com');
-- ============================================================================
