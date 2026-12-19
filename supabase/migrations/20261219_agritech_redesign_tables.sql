-- Migration: AgriTech Redesign Tables (TN Districts, Crop Loan Info, Crop Calendar, Pest & Disease Alerts, Price History & RLS fixes)

create extension if not exists pgcrypto;

-- 1. Ensure official information sources include RBI, JanSamarth, and MoA&FW AIF
insert into public.information_sources (source_name, source_url, source_type, description, is_active, last_checked_at)
select v.source_name, v.source_url, v.source_type, v.description, true, now()
from (
  values
    ('Reserve Bank of India (RBI) — Priority Sector & MISS', 'https://www.rbi.org.in/', 'government', 'Official RBI Master Directions on Kisan Credit Card and Modified Interest Subvention Scheme.'),
    ('JanSamarth Portal — Government Credit', 'https://www.jansamarth.in/', 'government', 'National Portal for Credit Linked Government Schemes including Kisan Credit Card.'),
    ('Agriculture Infrastructure Fund (MoA&FW)', 'https://agriinfra.dac.gov.in/', 'government', 'Ministry of Agriculture & Farmers Welfare official AIF financing portal.')
) as v(source_name, source_url, source_type, description)
where not exists (
  select 1 from public.information_sources s where s.source_url = v.source_url
);

-- 2. Tamil Nadu Districts Reference Table (38 districts)
create table if not exists public.tn_districts (
  id bigint generated always as identity primary key,
  name_en text not null unique check (char_length(trim(name_en)) between 2 and 80),
  name_ta text not null check (char_length(trim(name_ta)) between 2 and 100),
  region text not null default 'Tamil Nadu',
  primary_crops text[] not null default '{}',
  aliases text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists tn_districts_set_updated_at on public.tn_districts;
create trigger tn_districts_set_updated_at
before update on public.tn_districts
for each row execute function private.set_updated_at();

alter table public.tn_districts enable row level security;

drop policy if exists "Public can read tn districts" on public.tn_districts;
create policy "Public can read tn districts"
on public.tn_districts for select to anon, authenticated
using (true);

drop policy if exists "Admins can insert tn districts" on public.tn_districts;
create policy "Admins can insert tn districts"
on public.tn_districts for insert to authenticated
with check ((select private.is_admin()));

drop policy if exists "Admins can update tn districts" on public.tn_districts;
create policy "Admins can update tn districts"
on public.tn_districts for update to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists "Admins can delete tn districts" on public.tn_districts;
create policy "Admins can delete tn districts"
on public.tn_districts for delete to authenticated
using ((select private.is_admin()));

revoke all on public.tn_districts from public, anon, authenticated;
grant select on public.tn_districts to anon, authenticated;
grant insert, update, delete on public.tn_districts to authenticated;

insert into public.tn_districts (name_en, name_ta, region, primary_crops)
values
  ('Ariyalur', 'அரியலூர்', 'Central', array['Paddy', 'Sugarcane', 'Cotton', 'Cashew']),
  ('Chengalpattu', 'செங்கல்பட்டு', 'Northern', array['Paddy', 'Groundnut', 'Banana']),
  ('Chennai', 'சென்னை', 'Northern', array['Urban Agri Market Hub']),
  ('Coimbatore', 'கோயம்புத்தூர்', 'Western', array['Coconut', 'Banana', 'Turmeric', 'Vegetables']),
  ('Cuddalore', 'கடலூர்', 'Northern', array['Paddy', 'Sugarcane', 'Cashew', 'Banana']),
  ('Dharmapuri', 'தர்மபுரி', 'North-Western', array['Millets', 'Mango', 'Turmeric', 'Sugarcane']),
  ('Dindigul', 'திண்டுக்கல்', 'Southern', array['Vegetables', 'Banana', 'Coffee', 'Maize']),
  ('Erode', 'ஈரோடு', 'Western', array['Turmeric', 'Sugarcane', 'Banana', 'Coconut']),
  ('Kallakurichi', 'கள்ளக்குறிச்சி', 'Northern', array['Sugarcane', 'Paddy', 'Maize']),
  ('Kanchipuram', 'காஞ்சிபுரம்', 'Northern', array['Paddy', 'Groundnut', 'Pulses']),
  ('Kanyakumari', 'கன்னியாகுமரி', 'Southern', array['Banana', 'Coconut', 'Rubber', 'Spices']),
  ('Karur', 'கரூர்', 'Central', array['Banana', 'Sugarcane', 'Betelvine', 'Drumstick']),
  ('Krishnagiri', 'கிருஷ்ணகிரி', 'North-Western', array['Mango', 'Vegetables', 'Ragi', 'Flowers']),
  ('Madurai', 'மதுரை', 'Southern', array['Paddy', 'Banana', 'Jasmine', 'Cotton']),
  ('Mayiladuthurai', 'மயிலாடுதுறை', 'Cauvery Delta', array['Paddy', 'Blackgram', 'Coconut']),
  ('Nagapattinam', 'நாகப்பட்டினம்', 'Cauvery Delta', array['Paddy', 'Blackgram', 'Coconut']),
  ('Namakkal', 'நாமக்கல்', 'Western', array['Turmeric', 'Sugarcane', 'Tapioca', 'Maize']),
  ('Nilgiris', 'நீலகிரி', 'Western Ghats', array['Tea', 'Vegetables', 'Potato', 'Carrot']),
  ('Perambalur', 'பெரம்பலூர்', 'Central', array['Maize', 'Onion', 'Cotton', 'Turmeric']),
  ('Pudukkottai', 'புதுக்கோட்டை', 'Central', array['Paddy', 'Groundnut', 'Banana']),
  ('Ramanathapuram', 'ராமநாதபுரம்', 'Southern', array['Chilli', 'Paddy', 'Cotton']),
  ('Ranipet', 'ராணிப்பேட்டை', 'Northern', array['Paddy', 'Groundnut', 'Sugarcane']),
  ('Salem', 'சேலம்', 'Western', array['Turmeric', 'Tapioca', 'Mango', 'Sugarcane']),
  ('Sivaganga', 'சிவகங்கை', 'Southern', array['Paddy', 'Groundnut', 'Coconut']),
  ('Tenkasi', 'தென்காசி', 'Southern', array['Paddy', 'Banana', 'Vegetables', 'Coconut']),
  ('Thanjavur', 'தஞ்சாவூர்', 'Cauvery Delta', array['Paddy', 'Coconut', 'Banana', 'Sugarcane']),
  ('Theni', 'தேனி', 'Southern', array['Banana', 'Grapes', 'Cardamom', 'Coconut']),
  ('Thoothukudi', 'தூத்துக்குடி', 'Southern', array['Banana', 'Chilli', 'Blackgram', 'Cotton']),
  ('Tiruchirappalli', 'திருச்சிராப்பள்ளி', 'Cauvery Delta', array['Banana', 'Paddy', 'Sugarcane', 'Onion']),
  ('Tirunelveli', 'திருநெல்வேலி', 'Southern', array['Paddy', 'Banana', 'Coconut']),
  ('Tirupathur', 'திருப்பத்தூர்', 'Northern', array['Coconut', 'Sugarcane', 'Mango']),
  ('Tiruppur', 'திருப்பூர்', 'Western', array['Coconut', 'Vegetables', 'Banana', 'Maize']),
  ('Tiruvallur', 'திருவள்ளூர்', 'Northern', array['Paddy', 'Groundnut', 'Vegetables']),
  ('Tiruvannamalai', 'திருவண்ணாமலை', 'Northern', array['Paddy', 'Groundnut', 'Sugarcane']),
  ('Tiruvarur', 'திருவாரூர்', 'Cauvery Delta', array['Paddy', 'Blackgram', 'Cotton']),
  ('Vellore', 'வேலூர்', 'Northern', array['Coconut', 'Sugarcane', 'Banana', 'Mango']),
  ('Viluppuram', 'விழுப்புரம்', 'Northern', array['Paddy', 'Sugarcane', 'Groundnut']),
  ('Virudhunagar', 'விருதுநகர்', 'Southern', array['Cotton', 'Chilli', 'Pulses', 'Millets'])
on conflict (name_en) do update
set name_ta = excluded.name_ta,
    region = excluded.region,
    primary_crops = excluded.primary_crops,
    updated_at = now();

-- 3. Extend district_crop_prices safely & add genuine crop_price_history
alter table public.district_crop_prices
  add column if not exists turmeric_modal integer,
  add column if not exists turmeric_unit text not null default '₹ / Quintal',
  add column if not exists sugarcane_unit text not null default '₹ / Quintal (GoI FRP 10.25%)',
  add column if not exists banana_modal integer,
  add column if not exists banana_unit text not null default '₹ / Quintal',
  add column if not exists source_url text not null default 'https://agmarknet.gov.in/',
  add column if not exists is_verified boolean not null default false;

create table if not exists public.crop_price_history (
  id bigint generated always as identity primary key,
  district text not null check (char_length(trim(district)) between 2 and 80),
  crop_name text not null check (char_length(trim(crop_name)) between 2 and 80),
  market_name text not null default 'Regulated Market',
  minimum_price numeric,
  maximum_price numeric,
  modal_price numeric,
  price_unit text not null default '₹ / Quintal',
  arrival_date date not null,
  source_name text not null default 'AGMARKNET / Admin Verified Entry',
  source_url text not null default 'https://agmarknet.gov.in/',
  is_verified boolean not null default false,
  recorded_at timestamptz not null default now()
);

create unique index if not exists crop_price_history_unique_idx
on public.crop_price_history (district, crop_name, market_name, arrival_date);

create index if not exists crop_price_history_lookup_idx
on public.crop_price_history (district, crop_name, arrival_date desc);

alter table public.crop_price_history enable row level security;

drop policy if exists "Public can read crop price history" on public.crop_price_history;
create policy "Public can read crop price history"
on public.crop_price_history for select to anon, authenticated
using (true);

drop policy if exists "Admins can insert crop price history" on public.crop_price_history;
create policy "Admins can insert crop price history"
on public.crop_price_history for insert to authenticated
with check ((select private.is_admin()));

drop policy if exists "Admins can update crop price history" on public.crop_price_history;
create policy "Admins can update crop price history"
on public.crop_price_history for update to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists "Admins can delete crop price history" on public.crop_price_history;
create policy "Admins can delete crop price history"
on public.crop_price_history for delete to authenticated
using ((select private.is_admin()));

revoke all on public.crop_price_history from public, anon, authenticated;
grant select on public.crop_price_history to anon, authenticated;
grant insert, update, delete on public.crop_price_history to authenticated;

-- 4. Crop Loan Information Centre
create table if not exists public.crop_loan_information (
  id bigint generated always as identity primary key,
  source_id bigint references public.information_sources(id) on delete set null,
  lender_name text not null check (char_length(trim(lender_name)) between 2 and 180),
  lender_name_ta text,
  scheme_title text not null check (char_length(trim(scheme_title)) between 2 and 220),
  scheme_title_ta text,
  loan_category text not null check (loan_category in ('kcc', 'government_credit', 'cooperative_bank', 'commercial_bank', 'infrastructure')),
  eligibility text not null,
  eligibility_ta text,
  documents text not null,
  documents_ta text,
  interest_info text not null,
  interest_info_ta text,
  repayment_info text not null,
  repayment_info_ta text,
  application_steps text not null,
  application_steps_ta text,
  official_link text not null check (official_link ~* '^https?://'),
  source_name text not null,
  source_url text not null check (source_url ~* '^https?://'),
  last_verified_at timestamptz not null default now(),
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists crop_loan_information_set_updated_at on public.crop_loan_information;
create trigger crop_loan_information_set_updated_at
before update on public.crop_loan_information
for each row execute function private.set_updated_at();

alter table public.crop_loan_information enable row level security;

drop policy if exists "Public can read published crop loans" on public.crop_loan_information;
create policy "Public can read published crop loans"
on public.crop_loan_information for select to anon
using (is_published = true);

drop policy if exists "Authenticated can read published or admin all crop loans" on public.crop_loan_information;
create policy "Authenticated can read published or admin all crop loans"
on public.crop_loan_information for select to authenticated
using (is_published = true or (select private.is_admin()));

drop policy if exists "Admins can insert crop loans" on public.crop_loan_information;
create policy "Admins can insert crop loans"
on public.crop_loan_information for insert to authenticated
with check ((select private.is_admin()));

drop policy if exists "Admins can update crop loans" on public.crop_loan_information;
create policy "Admins can update crop loans"
on public.crop_loan_information for update to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists "Admins can delete crop loans" on public.crop_loan_information;
create policy "Admins can delete crop loans"
on public.crop_loan_information for delete to authenticated
using ((select private.is_admin()));

revoke all on public.crop_loan_information from public, anon, authenticated;
grant select on public.crop_loan_information to anon, authenticated;
grant insert, update, delete on public.crop_loan_information to authenticated;

insert into public.crop_loan_information (
  source_id,
  lender_name,
  lender_name_ta,
  scheme_title,
  scheme_title_ta,
  loan_category,
  eligibility,
  eligibility_ta,
  documents,
  documents_ta,
  interest_info,
  interest_info_ta,
  repayment_info,
  repayment_info_ta,
  application_steps,
  application_steps_ta,
  official_link,
  source_name,
  source_url,
  last_verified_at,
  is_published
)
select
  (select id from public.information_sources where source_url = v.source_url limit 1),
  v.lender_name, v.lender_name_ta, v.scheme_title, v.scheme_title_ta, v.loan_category,
  v.eligibility, v.eligibility_ta, v.documents, v.documents_ta,
  v.interest_info, v.interest_info_ta, v.repayment_info, v.repayment_info_ta,
  v.application_steps, v.application_steps_ta, v.official_link, v.source_name, v.source_url,
  now(), true
from (
  values
    (
      'Public Sector, Private Rural/Semi-Urban Branches, RRBs & Co-op Banks (RBI MISS)',
      'பொதுத்துறை வங்கிகள், கிராமிய வங்கிகள் மற்றும் கூட்டுறவு வங்கிகள் (RBI MISS)',
      'Kisan Credit Card (KCC) — Modified Interest Subvention Scheme',
      'கிசான் கிரெடிட் கார்டு (KCC) — வட்டி மானியத் திட்டம்',
      'kcc',
      'Owner cultivators, tenant farmers, oral lessees, sharecroppers, SHGs and JLGs engaged in agriculture or allied activities.',
      'சொந்த நில விவசாயிகள், குத்தகை விவசாயிகள், பங்கு விவசாயிகள், சுய உதவிக்குழுக்கள் மற்றும் இணை பொறுப்புக்குழுக்கள்.',
      'Aadhaar Card, Chitta / Patta / Adangal (land record) or lease agreement, passport-size photos, and bank KYC details.',
      'ஆதார் அட்டை, சிட்டா / பட்டா / அடங்கல் அல்லது குத்தகை ஒப்பந்தம், புகைப்படம் மற்றும் வங்கி KYC விவரங்கள்.',
      'RBI MISS prescribes short-term crop loans up to Rs 3 lakh at 7% p.a.; borrowers repaying within 1 year get an additional 3% Prompt Repayment Incentive (effective 4% p.a.). Collateral-free limit notified up to Rs 2 lakh by RBI. Subject to bank verification.',
      'ரூ. 3 லட்சம் வரையிலான குறுகிய கால பயிர்க் கடனுக்கு ஆண்டுக்கு 7% வட்டி; ஓராண்டிற்குள் தவணையின்றித் திருப்பிச் செலுத்துவோருக்கு 3% கூடுதல் சலுகையுடன் 4% நிகர வட்டி. ரூ. 2 லட்சம் வரை பிணையில்லாக் கடன் (RBI விதிப்படி).',
      'Aligned to crop harvest / marketing cycle, typically within 12 months from disbursement to qualify for Prompt Repayment Incentive.',
      'அறுவடை மற்றும் சந்தைப்படுத்தும் காலத்திற்கு ஏற்ப, வழக்கமாக 12 மாதங்களுக்குள் திருப்பிச் செலுத்த வேண்டும்.',
      'Apply online via JanSamarth portal or submit KCC application with Chitta/Adangal and KYC at the nearest bank branch.',
      'JanSamarth இணையதளம் வழியாக அல்லது அருகிலுள்ள வங்கிக் கிளையில் சிட்டா/அடங்கல் மற்றும் KYC ஆவணங்களுடன் விண்ணப்பிக்கவும்.',
      'https://www.jansamarth.in/',
      'Reserve Bank of India (RBI) & JanSamarth',
      'https://www.rbi.org.in/'
    ),
    (
      'Tamil Nadu Primary Agricultural Cooperative Credit Societies (PACCS / DCCB)',
      'தமிழ்நாடு தொடக்க வேளாண்மைக் கூட்டுறவு கடன் சங்கங்கள் (PACCS)',
      'Tamil Nadu Cooperative Interest-Free Crop Loan Scheme',
      'தமிழ்நாடு கூட்டுறவு வட்டியில்லாப் பயிர்க் கடன் திட்டம்',
      'cooperative_bank',
      'Farmers enrolled as members of Tamil Nadu PACCS cultivating notified crops as per VAO crop adangal and Scale of Finance.',
      'தமிழ்நாடு PACCS உறுப்பினர் விவசாயிகள் (கிராம நிர்வாக அலுவலர் அடங்கல் மற்றும் நிதி அளவுகோல் அடிப்படையில்).',
      'Cooperative society membership ID, Aadhaar Card, computerized Chitta & Adangal (e-Adangal), Ration Card, and bank passbook.',
      'கூட்டுறவு சங்க உறுப்பினர் அட்டை, ஆதார் அட்டை, கணினி சிட்டா & அடங்கல், குடும்ப அட்டை மற்றும் வங்கிப் புத்தகம்.',
      'Tamil Nadu Cooperation Department notifies 0% effective interest on short-term cooperative crop loans repaid on or before the due date under State interest subvention. Sanction strictly follows district Scale of Finance.',
      'குறிப்பிட்ட கெடு தேதிக்குள் முழுமையாகத் திருப்பிச் செலுத்தும் தமிழ்நாடு கூட்டுறவு பயிர்க் கடனுக்கு மாநில வட்டி மானியத்தின் கீழ் 0% வட்டி. மாவட்ட நிதி அளவுகோல் படி கடன் வழங்கப்படும்.',
      'Due date fixed per crop season (Kuruvai / Samba / Navarai / Annual). Timely repayment qualifies for State 0% interest waiver.',
      'பயிர் பருவத்திற்கு ஏற்ப (குறுவை / சம்பா / நவரை) நிர்ணயிக்கப்பட்ட தேதிக்குள் செலுத்தினால் 0% வட்டிச் சலுகை கிடைக்கும்.',
      'Apply through nearest PACCS office with VAO certified e-Adangal or submit preliminary request on TN Cooperation portal.',
      'VAO சான்றளித்த இ-அடங்கல் ஆவணத்துடன் அருகிலுள்ள PACCS அலுவலகத்தில் விண்ணப்பிக்கவும்.',
      'https://kooturavu.tn.gov.in/',
      'Tamil Nadu Cooperative & Agriculture Portals',
      'https://kooturavu.tn.gov.in/'
    ),
    (
      'Scheduled Commercial Banks & Regional Rural Banks (PSBs / Private / RRBs)',
      'தேசியமயமாக்கப்பட்ட வணிக வங்கிகள் மற்றும் கிராமிய வங்கிகள்',
      'Commercial Bank Agricultural Crop & Scale-of-Finance Credit',
      'வணிக வங்கி வேளாண் பயிர்க் கடன்',
      'commercial_bank',
      'Individual farmers, joint borrowers, and SHGs holding valid cultivation records in the bank service area.',
      'வங்கி சேவைப் பகுதியில் சாகுபடி சான்று வைத்திருக்கும் தனிநபர் விவசாயிகள் மற்றும் கூட்டு விவசாயிகள்.',
      'KYC identity & address proof, land ownership/tenancy documents, cropping pattern certificate, and loan application form.',
      'அடையாள மற்றும் முகவரி சான்று, நில உரிமை / குத்தகை ஆவணங்கள், பயிர் சாகுபடி சான்று மற்றும் விண்ணப்பம்.',
      'Up to Rs 3 lakh short-term crop credit follows RBI MISS (7% p.a., 4% p.a. with prompt repayment). Loans above Rs 3 lakh carry bank MCLR/EBLR-linked agricultural rates published by the respective bank.',
      'ரூ. 3 லட்சம் வரை RBI MISS (7%, உரிய நேரத் திரும்பலுக்கு 4%) பொருந்தும்; ரூ. 3 லட்சத்திற்கு மேல் அந்தந்த வங்கியின் MCLR/EBLR அடிப்படையிலான வேளாண் வட்டி விகிதம் பொருந்தும்.',
      'Annual renewal or cash-credit review based on crop harvesting cycle and prompt interest/principal servicing.',
      'பயிர் அறுவடை காலத்தை ஒட்டி ஆண்டுதோறும் புதுப்பித்தல் அல்லது கடன் கணக்கு ஆய்வு செய்யப்படும்.',
      'Visit your local nationalized/commercial bank agricultural officer with land records or initiate via JanSamarth / myScheme.',
      'அருகிலுள்ள தேசியமயமாக்கப்பட்ட வங்கியின் வேளாண் அதிகாரியைத் தொடர்பு கொள்ளவும் அல்லது JanSamarth மூலம் விண்ணப்பிக்கவும்.',
      'https://www.myscheme.gov.in/schemes/kcc',
      'myScheme — Government of India',
      'https://www.myscheme.gov.in/'
    ),
    (
      'MoA&FW Scheduled Lending Institutions under AIF',
      'மத்திய வேளாண் அமைச்சகம் — வேளாண் உள்கட்டமைப்பு நிதி (AIF)',
      'Agriculture Infrastructure Fund (AIF) Term Loan Subvention',
      'வேளாண் உள்கட்டமைப்பு நிதி (AIF) காலக்கடன் வட்டி மானியம்',
      'infrastructure',
      'Farmers, FPOs, PACS, agri-entrepreneurs, SHGs and cooperatives setting up post-harvest infrastructure or community farming assets.',
      'விவசாயிகள், FPOக்கள், PACS, வேளாண் தொழில்முனைவோர் மற்றும் கூட்டுறவு அமைப்புகள் (அறுவடைக்குப் பிந்தைய உள்கட்டமைப்பு திட்டங்களுக்கு).',
      'DPR (Detailed Project Report), land/lease deed, KYC / registration certificate (FPO/PACS), and cost estimates.',
      'விரிவான திட்ட அறிக்கை (DPR), நிலம்/குத்தகை ஆவணம், KYC / FPO பதிவுச் சான்று மற்றும் மதிப்பீட்டு அறிக்கை.',
      'Central Sector Scheme providing 3% per annum interest subvention on term loans up to Rs 2 crore per project for up to 7 years, with CGTMSE credit guarantee coverage up to Rs 2 crore.',
      'ரூ. 2 கோடி வரையிலான திட்டக் கடனுக்கு அதிகபட்சம் 7 ஆண்டுகளுக்கு ஆண்டுக்கு 3% வட்டி மானியம் மற்றும் CGTMSE கடன் உத்தரவாதம்.',
      'Term loan repayment with up to 2 years moratorium permissible depending on project cashflow.',
      'திட்ட வருமானத்திற்கு ஏற்ப அதிகபட்சம் 2 ஆண்டுகள் சலுகைக் காலத்துடன் தவணை முறையில் திருப்பிச் செலுத்தலாம்.',
      'Register project and upload DPR online on the official Agri Infra portal; lending bank appraises technical and financial viability.',
      'அதிகாரப்பூர்வ Agri Infra இணையதளத்தில் பதிவு செய்து DPR பதிவேற்றவும்; தொடர்புடைய வங்கி திட்டத்தை மதிப்பீடு செய்து ஒப்புதல் அளிக்கும்.',
      'https://agriinfra.dac.gov.in/',
      'Agriculture Infrastructure Fund (MoA&FW)',
      'https://agriinfra.dac.gov.in/'
    )
) as v(
  lender_name, lender_name_ta, scheme_title, scheme_title_ta, loan_category,
  eligibility, eligibility_ta, documents, documents_ta,
  interest_info, interest_info_ta, repayment_info, repayment_info_ta,
  application_steps, application_steps_ta, official_link, source_name, source_url
)
where not exists (
  select 1 from public.crop_loan_information c where c.scheme_title = v.scheme_title
);

-- 5. Crop Calendar Table (Verified TNAU Agritech Portal Schedules)
create table if not exists public.crop_calendar (
  id bigint generated always as identity primary key,
  source_id bigint references public.information_sources(id) on delete set null,
  crop_name text not null,
  crop_name_ta text,
  season_name text not null,
  season_name_ta text,
  sowing_window text not null,
  sowing_window_ta text,
  harvest_window text not null,
  duration_days text not null,
  key_districts text not null,
  recommended_varieties text not null,
  cultivation_notes text not null,
  cultivation_notes_ta text,
  source_name text not null,
  source_url text not null check (source_url ~* '^https?://'),
  last_verified_at timestamptz not null default now(),
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists crop_calendar_set_updated_at on public.crop_calendar;
create trigger crop_calendar_set_updated_at
before update on public.crop_calendar
for each row execute function private.set_updated_at();

alter table public.crop_calendar enable row level security;

drop policy if exists "Public can read published crop calendar" on public.crop_calendar;
create policy "Public can read published crop calendar"
on public.crop_calendar for select to anon
using (is_published = true);

drop policy if exists "Authenticated can read published or admin all crop calendar" on public.crop_calendar;
create policy "Authenticated can read published or admin all crop calendar"
on public.crop_calendar for select to authenticated
using (is_published = true or (select private.is_admin()));

drop policy if exists "Admins can insert crop calendar" on public.crop_calendar;
create policy "Admins can insert crop calendar"
on public.crop_calendar for insert to authenticated
with check ((select private.is_admin()));

drop policy if exists "Admins can update crop calendar" on public.crop_calendar;
create policy "Admins can update crop calendar"
on public.crop_calendar for update to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists "Admins can delete crop calendar" on public.crop_calendar;
create policy "Admins can delete crop calendar"
on public.crop_calendar for delete to authenticated
using ((select private.is_admin()));

revoke all on public.crop_calendar from public, anon, authenticated;
grant select on public.crop_calendar to anon, authenticated;
grant insert, update, delete on public.crop_calendar to authenticated;

insert into public.crop_calendar (
  source_id, crop_name, crop_name_ta, season_name, season_name_ta,
  sowing_window, sowing_window_ta, harvest_window, duration_days,
  key_districts, recommended_varieties, cultivation_notes, cultivation_notes_ta,
  source_name, source_url, last_verified_at, is_published
)
select
  (select id from public.information_sources where source_url = 'https://agritech.tnau.ac.in/' limit 1),
  v.crop_name, v.crop_name_ta, v.season_name, v.season_name_ta,
  v.sowing_window, v.sowing_window_ta, v.harvest_window, v.duration_days,
  v.key_districts, v.recommended_varieties, v.cultivation_notes, v.cultivation_notes_ta,
  'TNAU Agritech Portal', 'https://agritech.tnau.ac.in/', now(), true
from (
  values
    (
      'Paddy (Kuruvai)', 'நெல் (குறுவை)', 'Kuruvai (SW Monsoon / Canal)', 'குறுவை பருவம்',
      'June – July', 'ஜூன் – ஜூலை', 'September – October', '< 120 days (105–115 days)',
      'Thanjavur, Tiruvarur, Nagapattinam, Trichy, Perambalur, Karur, Pudukkottai, Erode',
      'ADT 36, ADT 37, ADT 43, ADT 45, CO 47, CO 51, CO 55, ASD 16, MDU 6',
      'Short-duration high-yielding varieties suited to Mettur canal release and tank/borewell areas per TNAU Agritech schedule.',
      'மேட்டூர் அணை நீர் மற்றும் கிணற்றுப் பாசனப் பகுதிகளுக்கு ஏற்ற குறுகிய கால அதிக மகசூல் ரகங்கள் (TNAU பரிந்துரை).',
      'TNAU'
    ),
    (
      'Paddy (Samba / Thaladi)', 'நெல் (சம்பா / தாளடி)', 'Samba (Main NE Monsoon)', 'சம்பா பருவம்',
      'August (Early July–Aug)', 'ஆகஸ்ட்', 'December – January', '130 – 150+ days',
      'All Cauvery Delta, Northern and Southern Rice Districts of Tamil Nadu',
      'White Ponni, CR 1009 (Ponmani), CO 43, CO 59, ADT 38, ADT 39, BPT 5204, IR 20',
      'Medium-to-long duration varieties planned to complete flowering after heavy North-East monsoon rains subside.',
      'வடகிழக்குப் பருவமழையைப் பயன்படுத்தி சாகுபடி செய்யப்படும் மத்திய மற்றும் நீண்ட கால சம்பா ரகங்கள்.',
      'TNAU'
    ),
    (
      'Paddy (Navarai)', 'நெல் (நவரை)', 'Navarai (Irrigated Summer)', 'நவரை பருவம்',
      'December – January', 'டிசம்பர் – ஜனவரி', 'March – April', '< 120 days',
      'Tiruvallur, Vellore, Tiruvannamalai, Cuddalore, Viluppuram, Erode, Salem, Madurai, Theni',
      'ADT 36, ADT 37, ADT 42, ADT 43, ASD 16, ASD 20, CO 47, CO 55, MDU 5',
      'Short-duration irrigated varieties suitable for filter-point, well and command irrigation with alternate wetting & drying.',
      'டிசம்பர்–ஜனவரி மாதங்களில் இறவைப் பாசனத்தில் சாகுபடி செய்ய ஏற்ற குறுகிய கால நெல் ரகங்கள்.',
      'TNAU'
    ),
    (
      'Turmeric (Manjal)', 'மஞ்சள்', 'Annual Planting (Vaikasi / Aani)', 'வைகாசி – ஆனி நடவு',
      'May – June', 'மே – ஜூன்', 'January – March', '240 – 270 days (8–9 months)',
      'Erode, Salem, Namakkal, Coimbatore, Dharmapuri',
      'BSR 1, BSR 2, CO 2, Erode Local',
      'Well-drained red loamy ridges/furrows; treat seed rhizomes with Pseudomonas fluorescens + Trichoderma viride before planting.',
      'நல்ல வடிகால் வசதியுள்ள செம்மண் பார்-சால் முறையில் விதைக்கிழங்கு நேர்த்தியுடன் மே–ஜூன் மாதங்களில் நடவு செய்யவும்.',
      'TNAU'
    )
) as v(crop_name, crop_name_ta, season_name, season_name_ta, sowing_window, sowing_window_ta, harvest_window, duration_days, key_districts, recommended_varieties, cultivation_notes, cultivation_notes_ta, tag)
where not exists (
  select 1 from public.crop_calendar c where c.crop_name = v.crop_name and c.season_name = v.season_name
);

-- 6. Pest and Disease Alerts Table (Verified TNAU Agritech Portal IPM Advisories)
create table if not exists public.pest_disease_alerts (
  id bigint generated always as identity primary key,
  source_id bigint references public.information_sources(id) on delete set null,
  title text not null,
  title_ta text,
  crop_name text not null,
  pest_or_disease text not null,
  severity text not null default 'moderate' check (severity in ('low', 'moderate', 'high', 'advisory')),
  applicable_regions text not null,
  symptoms text not null,
  symptoms_ta text,
  management_steps text not null,
  management_steps_ta text,
  source_name text not null,
  source_url text not null check (source_url ~* '^https?://'),
  published_date date not null default current_date,
  last_verified_at timestamptz not null default now(),
  is_verified boolean not null default true,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists pest_disease_alerts_set_updated_at on public.pest_disease_alerts;
create trigger pest_disease_alerts_set_updated_at
before update on public.pest_disease_alerts
for each row execute function private.set_updated_at();

alter table public.pest_disease_alerts enable row level security;

drop policy if exists "Public can read published pest alerts" on public.pest_disease_alerts;
create policy "Public can read published pest alerts"
on public.pest_disease_alerts for select to anon
using (is_published = true and is_verified = true);

drop policy if exists "Authenticated can read published or admin all pest alerts" on public.pest_disease_alerts;
create policy "Authenticated can read published or admin all pest alerts"
on public.pest_disease_alerts for select to authenticated
using ((is_published = true and is_verified = true) or (select private.is_admin()));

drop policy if exists "Admins can insert pest alerts" on public.pest_disease_alerts;
create policy "Admins can insert pest alerts"
on public.pest_disease_alerts for insert to authenticated
with check ((select private.is_admin()));

drop policy if exists "Admins can update pest alerts" on public.pest_disease_alerts;
create policy "Admins can update pest alerts"
on public.pest_disease_alerts for update to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists "Admins can delete pest alerts" on public.pest_disease_alerts;
create policy "Admins can delete pest alerts"
on public.pest_disease_alerts for delete to authenticated
using ((select private.is_admin()));

revoke all on public.pest_disease_alerts from public, anon, authenticated;
grant select on public.pest_disease_alerts to anon, authenticated;
grant insert, update, delete on public.pest_disease_alerts to authenticated;

insert into public.pest_disease_alerts (
  source_id, title, title_ta, crop_name, pest_or_disease, severity, applicable_regions,
  symptoms, symptoms_ta, management_steps, management_steps_ta,
  source_name, source_url, published_date, last_verified_at, is_verified, is_published
)
select
  (select id from public.information_sources where source_url = 'https://agritech.tnau.ac.in/' limit 1),
  v.title, v.title_ta, v.crop_name, v.pest_or_disease, v.severity, v.applicable_regions,
  v.symptoms, v.symptoms_ta, v.management_steps, v.management_steps_ta,
  'TNAU Agritech Portal', 'https://agritech.tnau.ac.in/', current_date, now(), true, true
from (
  values
    (
      'Coconut Rhinoceros Beetle — IPM Field Protocol',
      'தென்னை காண்டாமிருக வண்டு — ஒருங்கிணைந்த பூச்சி மேலாண்மை',
      'Coconut', 'Oryctes rhinoceros (Beetle)', 'high',
      'Coimbatore, Pollachi, Tiruppur, Thanjavur, Erode & Coastal TN',
      'Characteristic V-shaped or diamond-shaped geometric cuts on newly emerged coconut fronds; bored holes chewed with fibrous frass on the central spindle.',
      'புதிதாக வெளிவரும் தென்னை ஓலைகளில் V அல்லது வைர வடிவ வெட்டுகள்; குருத்துப் பகுதியில் துளைகள் மற்றும் நார் கழிவுகள்.',
      'Hook out beetles from crown; treat manure pits with Metarhizium anisopliae; install Rhinolure pheromone traps (1 per 0.5 ha); apply neem seed kernel powder + sand (1:2 ratio @ 150 g/palm) at innermost leaf axils.',
      'தென்னை மட்டையிலிருந்து வண்டுகளை கொக்கி கொண்டு எடுக்கவும்; எருக்குழிகளில் மெட்டாரைசியம் பூஞ்சணம் இடவும்; 0.5 எக்டருக்கு 1 ரைனோலூர் இனக்கவர்ச்சிப் பொறி வைக்கவும்; வேப்பங்கொட்டைத் தூள் + மணல் (1:2, மரத்திற்கு 150 கிராம்) குருத்தில் இடவும்.'
    ),
    (
      'Rice Yellow Stem Borer — Vegetative & Flowering Surveillance',
      'நெல் மஞ்சள் தண்டுத் துளைப்பான் — கண்காணிப்பு & கட்டுப்பாடு',
      'Paddy', 'Scirpophaga incertulas', 'moderate',
      'Cauvery Delta, Cuddalore, Viluppuram, Tiruvannamalai & Madurai',
      'Drying of central shoot (Dead Heart) during vegetative stage and completely chaffy whitish panicles (White Ear) during reproductive/panicle emergence stage.',
      'வளர்ச்சிப் பருவத்தில் நடுக்குருத்து காய்தல் (Dead Heart) மற்றும் கதிர் பருவத்தில் பதரான வெண்கதிர் தோன்றுதல்.',
      'Clip seedling tips before transplanting; install pheromone traps (5/acre); release egg parasitoid Trichogramma japonicum @ 2 cc/acre; spray NSKE 5% or TNAU-recommended ETL intervention only if >10% Dead Heart or >2% White Ear.',
      'நாற்று நடும் முன் நுனிகளைக் கிள்ளி நடவும்; ஏக்கருக்கு 5 இனக்கவர்ச்சிப் பொறிகள் அமைக்கவும்; டிரைக்கோகிரம்மா ஒட்டுண்ணி (2 cc/ஏக்கர்) விடவும்; 10% நடுக்குருத்து அல்லது 2% வெண்கதிர் பொருளாதார சேத நிலையைத் தாண்டினால் TNAU பரிந்துரைப்படி நடவடிக்கை எடுக்கவும்.'
    ),
    (
      'Turmeric Rhizome Rot — Drainage & Bio-Control Preventive Advisory',
      'மஞ்சள் கிழங்கு அழுகல் நோய் — வடிகால் & உயிரியல் பாதுகாப்பு',
      'Turmeric', 'Pythium aphanidermatum', 'high',
      'Erode, Salem, Namakkal & Dharmapuri',
      'Water-soaked softening at the collar region, progressive yellowing of lower foliage, and brownish foul-smelling decay inside infected rhizomes.',
      'தண்டின் அடிப்பகுதி நீர்க்கசிவுடன் மென்மையாதல், கீழ் இலைகள் மஞ்சளாதல் மற்றும் கிழங்கின் உட்பகுதி பழுப்பாகி அழுகுதல்.',
      'Avoid water stagnation using raised beds/good drainage; select healthy seed rhizomes and treat with Pseudomonas fluorescens + Trichoderma viride (4–10 g/kg seed); drench affected patches with 1% Bordeaux mixture or Copper Oxychloride per TNAU norms.',
      'தண்ணீர் தேங்காமல் நல்ல வடிகால் அமைக்கவும்; விதைக்கிழங்குகளை சூடோமோனாஸ் + டிரைக்கோடெர்மா விரிடி (4-10 கிராம்/கிலோ) கொண்டு நேர்த்தி செய்யவும்; நோய் கண்ட பகுதிகளில் 1% போர்டோ கலவை ஊற்றவும்.'
    )
) as v(title, title_ta, crop_name, pest_or_disease, severity, applicable_regions, symptoms, symptoms_ta, management_steps, management_steps_ta)
where not exists (
  select 1 from public.pest_disease_alerts p where p.title = v.title
);

-- 7. Security Fix: Update email_campaigns & email_campaign_recipients policies to use (select private.is_admin())
drop policy if exists "Admin manages email campaigns" on public.email_campaigns;
create policy "Admin manages email campaigns"
on public.email_campaigns
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

drop policy if exists "Admin manages email recipients" on public.email_campaign_recipients;
create policy "Admin manages email recipients"
on public.email_campaign_recipients
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));
