-- Migration: Add Agriculture Updates, Government Schemes, Community Events, and Media Storage
-- Preserves existing farmer_registrations, registration_stats, and get_registration_count()

create extension if not exists pgcrypto;
create schema if not exists private;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Agriculture Updates
create table if not exists public.agriculture_updates (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 2 and 200),
  description text not null check (char_length(trim(description)) >= 5),
  published_date date not null default current_date,
  image_url text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists agriculture_updates_set_updated_at on public.agriculture_updates;
create trigger agriculture_updates_set_updated_at
before update on public.agriculture_updates
for each row
execute function private.set_updated_at();

alter table public.agriculture_updates enable row level security;

drop policy if exists "Public can read published agriculture updates" on public.agriculture_updates;
create policy "Public can read published agriculture updates"
on public.agriculture_updates
for select
to anon
using (status = 'published');

drop policy if exists "Authenticated can read published or admin all agriculture updates" on public.agriculture_updates;
drop policy if exists "Admins can read all agriculture updates" on public.agriculture_updates;
create policy "Authenticated can read published or admin all agriculture updates"
on public.agriculture_updates
for select
to authenticated
using (
  status = 'published'
  or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
);

drop policy if exists "Admins can insert agriculture updates" on public.agriculture_updates;
create policy "Admins can insert agriculture updates"
on public.agriculture_updates
for insert
to authenticated
with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can update agriculture updates" on public.agriculture_updates;
create policy "Admins can update agriculture updates"
on public.agriculture_updates
for update
to authenticated
using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can delete agriculture updates" on public.agriculture_updates;
create policy "Admins can delete agriculture updates"
on public.agriculture_updates
for delete
to authenticated
using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

grant select on public.agriculture_updates to anon, authenticated;
grant insert, update, delete on public.agriculture_updates to authenticated;

create index if not exists agriculture_updates_status_date_idx
on public.agriculture_updates (status, published_date desc, created_at desc);

-- 2. Government Schemes
create table if not exists public.government_schemes (
  id uuid primary key default gen_random_uuid(),
  scheme_name text not null check (char_length(trim(scheme_name)) between 2 and 200),
  category text not null default 'central' check (category in ('central', 'state', 'welfare', 'subsidy', 'financial')),
  description text not null check (char_length(trim(description)) >= 5),
  eligibility text not null check (char_length(trim(eligibility)) >= 3),
  benefits text not null check (char_length(trim(benefits)) >= 3),
  official_link text not null check (official_link ~* '^https?://'),
  image_url text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists government_schemes_set_updated_at on public.government_schemes;
create trigger government_schemes_set_updated_at
before update on public.government_schemes
for each row
execute function private.set_updated_at();

alter table public.government_schemes enable row level security;

drop policy if exists "Public can read published government schemes" on public.government_schemes;
create policy "Public can read published government schemes"
on public.government_schemes
for select
to anon
using (status = 'published');

drop policy if exists "Authenticated can read published or admin all government schemes" on public.government_schemes;
drop policy if exists "Admins can read all government schemes" on public.government_schemes;
create policy "Authenticated can read published or admin all government schemes"
on public.government_schemes
for select
to authenticated
using (
  status = 'published'
  or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
);

drop policy if exists "Admins can insert government schemes" on public.government_schemes;
create policy "Admins can insert government schemes"
on public.government_schemes
for insert
to authenticated
with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can update government schemes" on public.government_schemes;
create policy "Admins can update government schemes"
on public.government_schemes
for update
to authenticated
using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can delete government schemes" on public.government_schemes;
create policy "Admins can delete government schemes"
on public.government_schemes
for delete
to authenticated
using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

grant select on public.government_schemes to anon, authenticated;
grant insert, update, delete on public.government_schemes to authenticated;

create index if not exists government_schemes_status_created_idx
on public.government_schemes (status, created_at desc);

-- 3. Community Events & Activities
create table if not exists public.community_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null check (char_length(trim(event_name)) between 2 and 200),
  event_date date not null,
  location text not null check (char_length(trim(location)) between 2 and 200),
  description text not null check (char_length(trim(description)) >= 5),
  image_url text,
  event_status text not null default 'upcoming' check (event_status in ('upcoming', 'completed')),
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists community_events_set_updated_at on public.community_events;
create trigger community_events_set_updated_at
before update on public.community_events
for each row
execute function private.set_updated_at();

alter table public.community_events enable row level security;

drop policy if exists "Public can read published community events" on public.community_events;
create policy "Public can read published community events"
on public.community_events
for select
to anon
using (status = 'published');

drop policy if exists "Authenticated can read published or admin all community events" on public.community_events;
drop policy if exists "Admins can read all community events" on public.community_events;
create policy "Authenticated can read published or admin all community events"
on public.community_events
for select
to authenticated
using (
  status = 'published'
  or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
);

drop policy if exists "Admins can insert community events" on public.community_events;
create policy "Admins can insert community events"
on public.community_events
for insert
to authenticated
with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can update community events" on public.community_events;
create policy "Admins can update community events"
on public.community_events
for update
to authenticated
using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can delete community events" on public.community_events;
create policy "Admins can delete community events"
on public.community_events
for delete
to authenticated
using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

grant select on public.community_events to anon, authenticated;
grant insert, update, delete on public.community_events to authenticated;

create index if not exists community_events_status_date_idx
on public.community_events (status, event_date desc, created_at desc);

-- 4. Storage Bucket for Optional Images
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'community-media',
  'community-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view community media" on storage.objects;
create policy "Public can view community media"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'community-media');

drop policy if exists "Admins can upload community media" on storage.objects;
create policy "Admins can upload community media"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'community-media'
  and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
);

drop policy if exists "Admins can update community media" on storage.objects;
create policy "Admins can update community media"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'community-media'
  and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
)
with check (
  bucket_id = 'community-media'
  and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
);

drop policy if exists "Admins can delete community media" on storage.objects;
create policy "Admins can delete community media"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'community-media'
  and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
);
