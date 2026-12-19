-- Verified Live Agriculture Information System
-- Reuses and hardens the 7 verified-source tables in public schema:
--   information_sources, weather_observations, farming_advisories,
--   agriculture_market_prices, verified_agriculture_schemes,
--   agriculture_news, information_sync_logs.
-- Note: Uses (select private.is_admin()) for all admin RLS checks.

alter table public.information_sources enable row level security;
drop policy if exists "Admin manages sources" on public.information_sources;
create policy "Admin manages sources"
on public.information_sources
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists "Public can view active sources" on public.information_sources;
create policy "Public can view active sources"
on public.information_sources
for select
to anon, authenticated
using (is_active = true);

revoke all on public.information_sources from public, anon, authenticated;
grant select on public.information_sources to anon, authenticated;
grant insert, update, delete on public.information_sources to authenticated;

alter table public.weather_observations enable row level security;
drop policy if exists "Admin manages weather" on public.weather_observations;
create policy "Admin manages weather"
on public.weather_observations
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists "Public can view weather" on public.weather_observations;
create policy "Public can view weather"
on public.weather_observations
for select
to anon, authenticated
using (is_published = true);

revoke all on public.weather_observations from public, anon, authenticated;
grant select on public.weather_observations to anon, authenticated;
grant insert, update, delete on public.weather_observations to authenticated;

create index if not exists weather_observations_district_idx
on public.weather_observations (district, fetched_at desc);

alter table public.farming_advisories enable row level security;
drop policy if exists "Admin manages advisories" on public.farming_advisories;
create policy "Admin manages advisories"
on public.farming_advisories
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists "Public can view verified advisories" on public.farming_advisories;
create policy "Public can view verified advisories"
on public.farming_advisories
for select
to anon, authenticated
using (is_verified = true and is_published = true);

revoke all on public.farming_advisories from public, anon, authenticated;
grant select on public.farming_advisories to anon, authenticated;
grant insert, update, delete on public.farming_advisories to authenticated;

drop trigger if exists farming_advisories_set_updated_at on public.farming_advisories;
create trigger farming_advisories_set_updated_at
before update on public.farming_advisories
for each row
execute function private.set_updated_at();

create index if not exists farming_advisories_pub_cat_idx
on public.farming_advisories (is_verified, is_published, category, published_date desc);

alter table public.agriculture_market_prices enable row level security;
drop policy if exists "Admin manages market prices" on public.agriculture_market_prices;
create policy "Admin manages market prices"
on public.agriculture_market_prices
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists "Public can view market prices" on public.agriculture_market_prices;
create policy "Public can view market prices"
on public.agriculture_market_prices
for select
to anon, authenticated
using (is_published = true);

revoke all on public.agriculture_market_prices from public, anon, authenticated;
grant select on public.agriculture_market_prices to anon, authenticated;
grant insert, update, delete on public.agriculture_market_prices to authenticated;

create index if not exists agriculture_market_prices_pub_date_idx
on public.agriculture_market_prices (is_published, arrival_date desc, district);

alter table public.verified_agriculture_schemes enable row level security;
drop policy if exists "Admin manages schemes" on public.verified_agriculture_schemes;
create policy "Admin manages schemes"
on public.verified_agriculture_schemes
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists "Public can view verified schemes" on public.verified_agriculture_schemes;
create policy "Public can view verified schemes"
on public.verified_agriculture_schemes
for select
to anon, authenticated
using (is_published = true and scheme_status in ('active', 'closed'));

revoke all on public.verified_agriculture_schemes from public, anon, authenticated;
grant select on public.verified_agriculture_schemes to anon, authenticated;
grant insert, update, delete on public.verified_agriculture_schemes to authenticated;

drop trigger if exists verified_agriculture_schemes_set_updated_at on public.verified_agriculture_schemes;
create trigger verified_agriculture_schemes_set_updated_at
before update on public.verified_agriculture_schemes
for each row
execute function private.set_updated_at();

alter table public.agriculture_news enable row level security;
drop policy if exists "Admin manages news" on public.agriculture_news;
create policy "Admin manages news"
on public.agriculture_news
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists "Public can view verified news" on public.agriculture_news;
create policy "Public can view verified news"
on public.agriculture_news
for select
to anon, authenticated
using (is_verified = true and is_published = true);

revoke all on public.agriculture_news from public, anon, authenticated;
grant select on public.agriculture_news to anon, authenticated;
grant insert, update, delete on public.agriculture_news to authenticated;

drop trigger if exists agriculture_news_set_updated_at on public.agriculture_news;
create trigger agriculture_news_set_updated_at
before update on public.agriculture_news
for each row
execute function private.set_updated_at();

alter table public.information_sync_logs enable row level security;
drop policy if exists "Admin views sync logs" on public.information_sync_logs;
create policy "Admin views sync logs"
on public.information_sync_logs
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

revoke all on public.information_sync_logs from public, anon, authenticated;
grant select, insert, update, delete on public.information_sync_logs to authenticated;

notify pgrst, 'reload schema';
