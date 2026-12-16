create extension if not exists pgcrypto;

create schema if not exists private;

create table if not exists public.farmer_registrations (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) between 2 and 100),
  mobile_number text not null unique check (mobile_number ~ '^[6-9][0-9]{9}$'),
  email text check (
    email is null
    or (
      char_length(trim(email)) <= 254
      and trim(email) ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
    )
  ),
  district text not null check (char_length(trim(district)) between 2 and 80),
  village text not null check (char_length(trim(village)) between 2 and 100),
  created_at timestamptz not null default now()
);

alter table public.farmer_registrations
  add column if not exists email text;

alter table public.farmer_registrations
  drop constraint if exists farmer_registrations_email_check;

alter table public.farmer_registrations
  add constraint farmer_registrations_email_check
  check (
    email is null
    or (
      char_length(trim(email)) <= 254
      and trim(email) ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
    )
  );

alter table public.farmer_registrations enable row level security;

drop policy if exists "Public can submit registrations" on public.farmer_registrations;
create policy "Public can submit registrations"
on public.farmer_registrations
for insert
to anon, authenticated
with check (
  char_length(trim(full_name)) between 2 and 100
  and mobile_number ~ '^[6-9][0-9]{9}$'
  and char_length(trim(district)) between 2 and 80
  and char_length(trim(village)) between 2 and 100
  and (
    email is null
    or (
      char_length(trim(email)) <= 254
      and trim(email) ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
    )
  )
);

drop policy if exists "Admins can read registrations" on public.farmer_registrations;
create policy "Admins can read registrations"
on public.farmer_registrations
for select
to authenticated
using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can delete registrations" on public.farmer_registrations;
create policy "Admins can delete registrations"
on public.farmer_registrations
for delete
to authenticated
using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

grant insert on public.farmer_registrations to anon, authenticated;
grant select, delete on public.farmer_registrations to authenticated;

create table if not exists public.registration_stats (
  id boolean primary key default true check (id),
  total_count bigint not null default 0 check (total_count >= 0),
  updated_at timestamptz not null default now()
);

alter table public.registration_stats enable row level security;

drop policy if exists "Public can read registration stats" on public.registration_stats;
create policy "Public can read registration stats"
on public.registration_stats
for select
to anon, authenticated
using (true);

grant select on public.registration_stats to anon, authenticated;

insert into public.registration_stats (id, total_count, updated_at)
values (true, (select count(*)::bigint from public.farmer_registrations), now())
on conflict (id) do update
set total_count = excluded.total_count,
    updated_at = now();

create or replace function private.sync_registration_stats()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.registration_stats (id, total_count, updated_at)
  values (true, (select count(*)::bigint from public.farmer_registrations), now())
  on conflict (id) do update
  set total_count = excluded.total_count,
      updated_at = now();
  return null;
end;
$$;

drop trigger if exists sync_registration_stats_trigger on public.farmer_registrations;
create trigger sync_registration_stats_trigger
after insert or delete on public.farmer_registrations
for each statement
execute function private.sync_registration_stats();

create or replace function public.get_registration_count()
returns bigint
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce((select total_count from public.registration_stats where id = true), 0::bigint);
$$;

revoke all on function public.get_registration_count() from public;
grant execute on function public.get_registration_count() to anon, authenticated;

create index if not exists farmer_registrations_created_at_idx
on public.farmer_registrations (created_at desc);

create index if not exists farmer_registrations_district_idx
on public.farmer_registrations (district);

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

create table if not exists public.website_launch_details (
  id uuid primary key default gen_random_uuid(),
  website_name text not null default 'நம்ம உழவர்கள் | NAMMA UZHAVARGAL'
    check (char_length(trim(website_name)) between 2 and 200),
  launch_date date not null,
  inaugurated_by text not null check (char_length(trim(inaugurated_by)) between 2 and 160),
  designation text not null check (char_length(trim(designation)) between 2 and 160),
  organization text check (organization is null or char_length(trim(organization)) <= 200),
  launch_location text not null check (char_length(trim(launch_location)) between 2 and 200),
  description text not null check (char_length(trim(description)) >= 5),
  photograph_url text,
  additional_information text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint website_launch_details_published_photo_check check (
    not is_published
    or (photograph_url is not null and char_length(trim(photograph_url)) > 0)
  )
);

drop trigger if exists website_launch_details_set_updated_at on public.website_launch_details;
create trigger website_launch_details_set_updated_at
before update on public.website_launch_details
for each row
execute function private.set_updated_at();

alter table public.website_launch_details enable row level security;

drop policy if exists "Public can read published website launch details" on public.website_launch_details;
create policy "Public can read published website launch details"
on public.website_launch_details
for select
to anon
using (is_published = true);

drop policy if exists "Authenticated can read published or admin all website launch details" on public.website_launch_details;
create policy "Authenticated can read published or admin all website launch details"
on public.website_launch_details
for select
to authenticated
using (
  is_published = true
  or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
);

drop policy if exists "Admins can insert website launch details" on public.website_launch_details;
create policy "Admins can insert website launch details"
on public.website_launch_details
for insert
to authenticated
with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can update website launch details" on public.website_launch_details;
create policy "Admins can update website launch details"
on public.website_launch_details
for update
to authenticated
using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can delete website launch details" on public.website_launch_details;
create policy "Admins can delete website launch details"
on public.website_launch_details
for delete
to authenticated
using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

grant select on public.website_launch_details to anon, authenticated;
grant insert, update, delete on public.website_launch_details to authenticated;

create unique index if not exists website_launch_details_single_published_idx
on public.website_launch_details (is_published)
where (is_published = true);

create index if not exists website_launch_details_created_at_idx
on public.website_launch_details (created_at desc);
