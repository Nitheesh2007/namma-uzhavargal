-- Migration: Authoritative server-side admin verification helper & unified RLS for
-- agriculture_updates, government_schemes, community_events, and community-media storage.
-- Preserves farmer_registrations, existing data, and existing admin authentication.

create schema if not exists private;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select auth.uid()) is not null
    and (
      coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin', false)
      or exists (
        select 1
        from auth.users u
        where u.id = (select auth.uid())
          and (u.raw_app_meta_data ->> 'role') = 'admin'
      )
    );
$$;

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

-- 1. agriculture_updates
alter table public.agriculture_updates enable row level security;

drop policy if exists "Public can read published agriculture updates" on public.agriculture_updates;
create policy "Public can read published agriculture updates"
on public.agriculture_updates
for select
to anon
using (status = 'published' and is_published = true);

drop policy if exists "Authenticated can read published or admin all agriculture updates" on public.agriculture_updates;
create policy "Authenticated can read published or admin all agriculture updates"
on public.agriculture_updates
for select
to authenticated
using (
  (status = 'published' and is_published = true)
  or (select private.is_admin())
);

drop policy if exists "Admins can insert agriculture updates" on public.agriculture_updates;
create policy "Admins can insert agriculture updates"
on public.agriculture_updates
for insert
to authenticated
with check ((select private.is_admin()));

drop policy if exists "Admins can update agriculture updates" on public.agriculture_updates;
create policy "Admins can update agriculture updates"
on public.agriculture_updates
for update
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists "Admins can delete agriculture updates" on public.agriculture_updates;
create policy "Admins can delete agriculture updates"
on public.agriculture_updates
for delete
to authenticated
using ((select private.is_admin()));

grant select on public.agriculture_updates to anon, authenticated;
grant insert, update, delete on public.agriculture_updates to authenticated;

-- 2. government_schemes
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
  or (select private.is_admin())
);

drop policy if exists "Admins can insert government schemes" on public.government_schemes;
create policy "Admins can insert government schemes"
on public.government_schemes
for insert
to authenticated
with check ((select private.is_admin()));

drop policy if exists "Admins can update government schemes" on public.government_schemes;
create policy "Admins can update government schemes"
on public.government_schemes
for update
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists "Admins can delete government schemes" on public.government_schemes;
create policy "Admins can delete government schemes"
on public.government_schemes
for delete
to authenticated
using ((select private.is_admin()));

grant select on public.government_schemes to anon, authenticated;
grant insert, update, delete on public.government_schemes to authenticated;

-- 3. community_events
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
  or (select private.is_admin())
);

drop policy if exists "Admins can insert community events" on public.community_events;
create policy "Admins can insert community events"
on public.community_events
for insert
to authenticated
with check ((select private.is_admin()));

drop policy if exists "Admins can update community events" on public.community_events;
create policy "Admins can update community events"
on public.community_events
for update
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists "Admins can delete community events" on public.community_events;
create policy "Admins can delete community events"
on public.community_events
for delete
to authenticated
using ((select private.is_admin()));

grant select on public.community_events to anon, authenticated;
grant insert, update, delete on public.community_events to authenticated;

-- 4. Storage policies (community-media)
drop policy if exists "Admins can upload community media" on storage.objects;
create policy "Admins can upload community media"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'community-media'
  and (select private.is_admin())
);

drop policy if exists "Admins can update community media" on storage.objects;
create policy "Admins can update community media"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'community-media'
  and (select private.is_admin())
)
with check (
  bucket_id = 'community-media'
  and (select private.is_admin())
);

drop policy if exists "Admins can delete community media" on storage.objects;
create policy "Admins can delete community media"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'community-media'
  and (select private.is_admin())
);

notify pgrst, 'reload schema';
