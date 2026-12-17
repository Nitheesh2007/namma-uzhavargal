create table if not exists public.email_broadcasts (
  id uuid primary key default gen_random_uuid(),
  subject text not null check (char_length(trim(subject)) between 2 and 160),
  message text not null check (char_length(trim(message)) between 2 and 10000),
  target_district text not null default 'all',
  recipient_count integer not null default 0 check (recipient_count >= 0),
  sent_count integer not null default 0 check (sent_count >= 0),
  failed_count integer not null default 0 check (failed_count >= 0),
  delivery_method text not null default 'resend' check (delivery_method in ('resend', 'mailto')),
  status text not null default 'sent' check (status in ('sent', 'partial', 'failed', 'composed')),
  error_summary text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);

alter table public.email_broadcasts enable row level security;

drop policy if exists "Admins can read email broadcasts" on public.email_broadcasts;
create policy "Admins can read email broadcasts"
on public.email_broadcasts
for select
to authenticated
using ((select private.is_admin()));

drop policy if exists "Admins can insert email broadcasts" on public.email_broadcasts;
create policy "Admins can insert email broadcasts"
on public.email_broadcasts
for insert
to authenticated
with check ((select private.is_admin()));

drop policy if exists "Admins can delete email broadcasts" on public.email_broadcasts;
create policy "Admins can delete email broadcasts"
on public.email_broadcasts
for delete
to authenticated
using ((select private.is_admin()));

revoke all on public.email_broadcasts from public;
grant select, insert, delete on public.email_broadcasts to authenticated;

create index if not exists email_broadcasts_created_at_idx
on public.email_broadcasts (created_at desc);
