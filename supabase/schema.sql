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
