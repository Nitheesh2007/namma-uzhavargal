-- Migration: Add Website Launch Details table, constraints, RLS policies, and indexes
-- Preserves all existing tables, policies, triggers, and community-media storage bucket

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
