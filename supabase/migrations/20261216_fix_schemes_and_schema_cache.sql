-- Verification & Schema-Cache Reload Migration for government_schemes, agriculture_updates, and community_events
-- Preserves farmer_registrations, existing admin authentication, and avoids duplicate RLS policies.

-- 1. Ensure clean, non-duplicate RLS policies and grants on public.government_schemes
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

-- 2. Ensure clean, non-duplicate RLS policies and grants on public.agriculture_updates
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

-- 3. Ensure clean, non-duplicate RLS policies and grants on public.community_events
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

-- 4. Reload PostgREST schema cache
notify pgrst, 'reload schema';
