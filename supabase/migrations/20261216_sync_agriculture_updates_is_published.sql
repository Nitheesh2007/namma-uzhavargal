-- Migration: Add and synchronize is_published with status on public.agriculture_updates
-- Preserves existing rows and leaves farmer_registrations, government_schemes, and community_events untouched.

alter table public.agriculture_updates
  add column if not exists is_published boolean not null default false;

update public.agriculture_updates
set is_published = (status = 'published')
where is_published is distinct from (status = 'published');

create or replace function private.sync_agriculture_updates_publish_state()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.status = 'published' or new.is_published = true then
      new.status := 'published';
      new.is_published := true;
    else
      new.status := 'draft';
      new.is_published := false;
    end if;
    return new;
  end if;

  if new.status is distinct from old.status and new.is_published is not distinct from old.is_published then
    new.is_published := (new.status = 'published');
  elsif new.is_published is distinct from old.is_published and new.status is not distinct from old.status then
    new.status := case when new.is_published then 'published' else 'draft' end;
  else
    new.is_published := (new.status = 'published');
  end if;

  return new;
end;
$$;

drop trigger if exists agriculture_updates_sync_publish_state on public.agriculture_updates;
create trigger agriculture_updates_sync_publish_state
before insert or update on public.agriculture_updates
for each row
execute function private.sync_agriculture_updates_publish_state();

alter table public.agriculture_updates
  drop constraint if exists agriculture_updates_status_sync_check;

alter table public.agriculture_updates
  add constraint agriculture_updates_status_sync_check
  check (
    (status = 'published' and is_published = true)
    or (status = 'draft' and is_published = false)
  );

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
  or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
);

create index if not exists agriculture_updates_published_date_idx
on public.agriculture_updates (is_published, status, published_date desc, created_at desc);

notify pgrst, 'reload schema';
