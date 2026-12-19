-- Migration: Add Daily District Crop Prices table (Turmeric, Sugarcane, Vaalai / Banana) across all 38 Tamil Nadu districts

create table if not exists public.district_crop_prices (
  id uuid primary key default gen_random_uuid(),
  district text not null unique check (char_length(trim(district)) between 2 and 80),
  price_date date not null default current_date,
  turmeric_min integer not null check (turmeric_min >= 0),
  turmeric_max integer not null check (turmeric_max >= turmeric_min),
  turmeric_market text not null default 'Regulated Market',
  sugarcane_rate integer not null check (sugarcane_rate >= 0),
  sugarcane_note text not null default 'GoI FRP (10.25% recovery)',
  banana_min integer not null check (banana_min >= 0),
  banana_max integer not null check (banana_max >= banana_min),
  banana_variety text not null default 'Poovan / Karpooravalli',
  banana_market text not null default 'Uzhavar Sandhai / Mandi',
  source_note text not null default 'Reference & Admin Daily Update (verify live on AGMARKNET / TN-AGRISNET)',
  updated_at timestamptz not null default now()
);

drop trigger if exists district_crop_prices_set_updated_at on public.district_crop_prices;
create trigger district_crop_prices_set_updated_at
before update on public.district_crop_prices
for each row
execute function private.set_updated_at();

alter table public.district_crop_prices enable row level security;

drop policy if exists "Public can read district crop prices" on public.district_crop_prices;
create policy "Public can read district crop prices"
on public.district_crop_prices
for select
to anon, authenticated
using (true);

drop policy if exists "Admins can insert district crop prices" on public.district_crop_prices;
create policy "Admins can insert district crop prices"
on public.district_crop_prices
for insert
to authenticated
with check ((select private.is_admin()));

drop policy if exists "Admins can update district crop prices" on public.district_crop_prices;
create policy "Admins can update district crop prices"
on public.district_crop_prices
for update
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists "Admins can delete district crop prices" on public.district_crop_prices;
create policy "Admins can delete district crop prices"
on public.district_crop_prices
for delete
to authenticated
using ((select private.is_admin()));

revoke all on public.district_crop_prices from public, anon, authenticated;
grant select on public.district_crop_prices to anon, authenticated;
grant insert, update, delete on public.district_crop_prices to authenticated;

create index if not exists district_crop_prices_district_idx
on public.district_crop_prices (district);

insert into public.district_crop_prices (
  district, price_date,
  turmeric_min, turmeric_max, turmeric_market,
  sugarcane_rate, sugarcane_note,
  banana_min, banana_max, banana_variety, banana_market,
  source_note
)
values
  ('Ariyalur', current_date, 18500, 20600, 'Ariyalur / Perambalur Hub', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3600, 5200, 'Poovan / Monthan', 'Ariyalur Uzhavar Sandhai', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Chengalpattu', current_date, 18800, 20900, 'Chengalpattu Market Yard', 365, 'GoI FRP 2026–27 (10.25% rec.)', 4000, 5800, 'Poovan / Karpooravalli', 'Chengalpattu Sandhai', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Chennai', current_date, 19200, 21500, 'Koyambedu Wholesale', 365, 'GoI FRP 2026–27 (10.25% rec.)', 4500, 6200, 'Poovan / Robusta / Yelakki', 'Koyambedu Fruit Market', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Coimbatore', current_date, 19200, 21800, 'Coimbatore / Pollachi Yard', 365, 'GoI FRP 2026–27 (10.25% rec.)', 4200, 6800, 'Nendran / Poovan / Kathali', 'Mettupalayam / Coimbatore Mandi', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Cuddalore', current_date, 18400, 20500, 'Cuddalore Regulated Market', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3600, 5400, 'Poovan / Karpooravalli', 'Panruti / Cuddalore Market', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Dharmapuri', current_date, 18900, 21400, 'Dharmapuri / Harur Market', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3800, 5600, 'Yelakki / Karpooravalli', 'Dharmapuri Uzhavar Sandhai', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Dindigul', current_date, 18700, 21000, 'Dindigul / Oddanchatram', 365, 'GoI FRP 2026–27 (10.25% rec.)', 4100, 6500, 'Hill Banana / Poovan / Rasthali', 'Sirumalai / Dindigul Mandi', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Erode', current_date, 19500, 22400, 'Erode Turmeric Market (Perundurai)', 365, 'GoI FRP 2026–27 (10.25% rec.)', 4000, 6000, 'Karpooravalli / Poovan / Nendran', 'Gobichettipalayam / Erode Mandi', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Kallakurichi', current_date, 18600, 20800, 'Kallakurichi / Ulundurpet', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3500, 5200, 'Poovan / Monthan', 'Kallakurichi Market', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Kancheepuram', current_date, 18700, 20900, 'Kancheepuram Regulated Market', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3900, 5600, 'Poovan / Karpooravalli', 'Kancheepuram Sandhai', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Kanniyakumari', current_date, 19000, 21200, 'Nagercoil / Marthandam', 365, 'GoI FRP 2026–27 (10.25% rec.)', 4800, 7600, 'Nendran / Red Banana / Matti', 'Marthandam / Vadasery Market', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Karur', current_date, 19000, 21500, 'Karur / Kulithalai Market', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3900, 5900, 'Poovan / Karpooravalli / Rasthali', 'Kulithalai Banana Hub', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Krishnagiri', current_date, 18800, 21100, 'Krishnagiri / Hosur Market', 365, 'GoI FRP 2026–27 (10.25% rec.)', 4200, 6400, 'Yelakki / Robusta', 'Hosur / Krishnagiri Mandi', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Madurai', current_date, 18900, 21200, 'Madurai Paravai Market', 365, 'GoI FRP 2026–27 (10.25% rec.)', 4100, 6100, 'Poovan / Karpooravalli / Red Banana', 'Paravai Central Market', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Mayiladuthurai', current_date, 18400, 20500, 'Mayiladuthurai Market', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3600, 5300, 'Poovan / Monthan', 'Mayiladuthurai Sandhai', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Nagapattinam', current_date, 18400, 20400, 'Nagapattinam Regulated Market', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3600, 5300, 'Poovan / Monthan', 'Nagapattinam Uzhavar Sandhai', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Namakkal', current_date, 19100, 21700, 'Namakkal / Rasipuram Yard', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3800, 5700, 'Rasthali / Karpooravalli / Poovan', 'Mohanur / Namakkal Mandi', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Nilgiris', current_date, 19100, 21400, 'Mettupalayam / Ooty Supply', 365, 'GoI FRP 2026–27 (10.25% rec.)', 4400, 6600, 'Nendran / Hill Varieties', 'Ooty / Coonoor Market', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Perambalur', current_date, 18600, 20800, 'Perambalur Regulated Market', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3600, 5200, 'Poovan / Karpooravalli', 'Perambalur Sandhai', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Pudukkottai', current_date, 18500, 20700, 'Pudukkottai Market Yard', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3700, 5400, 'Poovan / Rasthali', 'Pudukkottai Uzhavar Sandhai', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Ramanathapuram', current_date, 18500, 20600, 'Paramakudi / Ramnad Yard', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3800, 5500, 'Poovan / Karpooravalli', 'Ramnad Market', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Ranipet', current_date, 18700, 20900, 'Arcot / Ranipet Yard', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3700, 5500, 'Poovan / Robusta', 'Ranipet Sandhai', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Salem', current_date, 19300, 22000, 'Salem (Leigh Bazaar / Attur)', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3900, 5800, 'Karpooravalli / Rasthali / Poovan', 'Salem Banana Market', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Sivaganga', current_date, 18600, 20700, 'Karaikudi / Sivaganga Yard', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3800, 5600, 'Poovan / Monthan', 'Karaikudi Uzhavar Sandhai', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Tenkasi', current_date, 18700, 20900, 'Tenkasi / Sankarankoil', 365, 'GoI FRP 2026–27 (10.25% rec.)', 4300, 6700, 'Nendran / Red Banana / Poovan', 'Tenkasi / Courtallam Hub', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Thanjavur', current_date, 18500, 20800, 'Thanjavur / Kumbakonam Yard', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3700, 5500, 'Poovan / Karpooravalli / Monthan', 'Thiruvaiyaru / Thanjavur Mandi', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Theni', current_date, 18800, 21100, 'Theni / Bodinayakanur Market', 365, 'GoI FRP 2026–27 (10.25% rec.)', 4300, 6900, 'G9 Grand Naine / Red Banana / Poovan', 'Theni Banana Hub (Chinnamanur)', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Thoothukudi', current_date, 18600, 20800, 'Kovilpatti / Thoothukudi', 365, 'GoI FRP 2026–27 (10.25% rec.)', 4200, 6400, 'Nattu Vazhai / Poovan / Red Banana', 'Srivaikuntam / Eral Banana Mandi', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Tiruchirappalli', current_date, 18900, 21300, 'Trichy Gandhi Market', 365, 'GoI FRP 2026–27 (10.25% rec.)', 4000, 6200, 'Poovan / Rasthali / Karpooravalli', 'Trichy Banana Auction Hub', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Tirunelveli', current_date, 18700, 21000, 'Tirunelveli / Palayamkottai', 365, 'GoI FRP 2026–27 (10.25% rec.)', 4200, 6500, 'Nendran / Poovan / Karpooravalli', 'Nainarkulam / Tirunelveli Mandi', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Tirupathur', current_date, 18800, 21000, 'Tirupathur / Vaniyambadi', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3800, 5600, 'Yelakki / Poovan', 'Tirupathur Sandhai', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Tiruppur', current_date, 19200, 21900, 'Kangeyam / Udumalpet Yard', 365, 'GoI FRP 2026–27 (10.25% rec.)', 4100, 6300, 'Nendran / Karpooravalli / Kathali', 'Udumalpet / Tiruppur Mandi', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Tiruvallur', current_date, 18700, 20900, 'Tiruvallur Regulated Market', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3900, 5700, 'Poovan / Robusta', 'Tiruvallur Sandhai', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Tiruvannamalai', current_date, 18700, 21000, 'Tiruvannamalai / Polur', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3700, 5500, 'Poovan / Karpooravalli', 'Tiruvannamalai Mandi', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Tiruvarur', current_date, 18400, 20500, 'Tiruvarur / Mannargudi', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3600, 5300, 'Poovan / Monthan', 'Tiruvarur Sandhai', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Vellore', current_date, 18800, 21100, 'Vellore Nethaji Market', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3800, 5700, 'Poovan / Yelakki / Robusta', 'Vellore Mandi', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Viluppuram', current_date, 18600, 20800, 'Viluppuram / Tindivanam', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3600, 5400, 'Poovan / Karpooravalli', 'Viluppuram Sandhai', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)'),
  ('Virudhunagar', current_date, 18700, 20900, 'Virudhunagar / Rajapalayam', 365, 'GoI FRP 2026–27 (10.25% rec.)', 3900, 5800, 'Poovan / Karpooravalli', 'Rajapalayam / Virudhunagar Yard', 'Admin Daily Reference (verify AGMARKNET / TN-AGRISNET)')
on conflict (district) do nothing;

notify pgrst, 'reload schema';
