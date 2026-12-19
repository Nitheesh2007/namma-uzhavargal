# Namma Uzhavargal — Supabase Database Requirements Report

> **Important:** Per instructions, NO new database migrations were executed in this phase, and NO dummy records were inserted. The frontend has been prepared so every planned table degrades gracefully into an empty/unavailable state until these SQL objects are created and verified.

---

## 1. Existing Supabase Tables & Purpose (`krlewfjredhykxbzoipj`)

| Table Name | Purpose | Current RLS |
| :--- | :--- | :--- |
| `public.admin_users` | Stores authorized administrator UUIDs linked to Supabase Auth | Enabled (`private.is_admin()`) |
| `public.farmer_registrations` | Stores farmer/supporter registrations (`id`, `full_name`, `mobile_number` UNIQUE, `email`, `district`, `village`, `created_at`). **16 rows preserved.** | Public `INSERT`, Admin-only `SELECT` & `DELETE` |
| `public.registration_stats` | Maintains `total_count` synced securely via trigger & `get_registration_count()` RPC | Public `SELECT` |
| `public.contact_messages` | Captures Contact form submissions (`name`, `email`, `mobile`, `subject`, `message`, `is_read`, `created_at`) | Public `INSERT`, Admin `ALL` |
| `public.site_settings` | Stores key/value configuration JSON objects | Admin / Protected |
| `public.tn_districts` | Reference list of all 38 Tamil Nadu districts (`name_en`, `name_ta`, `region`, `primary_crops`, `aliases`) | Public `SELECT`, Admin write |
| `public.district_crop_prices` | 38-district reference rates for Turmeric, Sugarcane FRP & Banana | Public `SELECT`, Admin write |
| `public.crop_price_history` | Time-series history for district crop prices (`district`, `crop_name`, `market_name`, `arrival_date`) | Public `SELECT`, Admin write |
| `public.agriculture_updates` | Community agriculture updates (`status`, `is_published`, `published_date`, `image_url`) | Published `SELECT`, Admin write |
| `public.government_schemes` | Community government schemes (`scheme_name`, `category`, `eligibility`, `benefits`, `official_link`, `status`) | Published `SELECT`, Admin write |
| `public.community_events` | Events & activities (`event_name`, `event_date`, `location`, `event_status`, `status`, `image_url`) | Published `SELECT`, Admin write |
| `public.website_launch_details` | Official launch ceremony recognition (`inaugurated_by`, `photograph_url`, `is_published`) | Published `SELECT`, Admin write |
| `public.information_sources` | Official institutions (`IMD`, `NDMA SACHET`, `TNAU`, `ICAR`, `AGMARKNET`, `e-NAM`, `myScheme`, `RBI`, `JanSamarth`, `AIF`, etc.) | Public active `SELECT`, Admin write |
| `public.weather_observations` | Live IMD / SACHET weather observations & alerts linked via `source_id` | Published `SELECT`, Admin write |
| `public.farming_advisories` | Verified ICAR/KVK/TNAU farming advisories (`source_id`, `is_verified`, `is_published`) | Verified+Published `SELECT`, Admin write |
| `public.agriculture_market_prices` | Official AGMARKNET/e-NAM mandi price arrivals (`source_id`, `crop_name`, `market_name`, `minimum_price`, `maximum_price`, `modal_price`, `price_unit`, `arrival_date`) | Published `SELECT`, Admin write |
| `public.verified_agriculture_schemes` | Verified Central/State schemes with `required_documents`, `application_process`, `scheme_status` (`active`/`closed`/`unverified`) | Published `SELECT`, Admin write |
| `public.agriculture_news` | Verified ministry/TNAU news summaries & original `article_url` | Verified+Published `SELECT`, Admin write |
| `public.crop_loan_information` | Official KCC, TN PACCS, Commercial Bank & AIF loan guides (`source_id`, `lender_name`, `interest_info`, `repayment_info`, `official_link`) | Published `SELECT`, Admin write |
| `public.crop_calendar` | TNAU Agritech seasonal crop calendars (`crop_name`, `season_name`, `sowing_window`, `harvest_window`, `recommended_varieties`) | Published `SELECT`, Admin write |
| `public.pest_disease_alerts` | Verified TNAU IPM pest/disease alerts (`severity`, `symptoms`, `management_steps`, `source_url`) | Verified+Published `SELECT`, Admin write |
| `public.information_sync_logs` | Audit logs for official external API/feed synchronization jobs | Admin read/write |
| `public.email_broadcasts`, `email_campaigns`, `email_campaign_recipients` | Admin email broadcast history and campaign tracking | Admin `SELECT`/`INSERT`/`DELETE` |

---

## 2. New Columns Required on Existing Tables

### A. `public.district_crop_prices` (to cleanly separate GoI FRP vs Sugar Mill Procurement Rate)
- `mill_procurement_price numeric null` — Optional district sugar mill procurement rate (`₹ / Quintal` or `₹ / Tonne` with clear basis note).
- `sugar_mill_name text null` — Name of reporting cooperative/private sugar mill if applicable.
- `mill_price_unit text not null default '₹ / Quintal'`

### B. `public.government_schemes` (optional alignment with Section 4 if managed via `government_schemes` in addition to `verified_agriculture_schemes`)
- `required_documents text null`
- `application_procedure text null`
- `source_name text null`
- `last_verified_date date null`

### C. `public.community_events`
- `event_category text not null default 'meeting'` (`check (event_category in ('meeting', 'training', 'awareness', 'community'))`)

---

## 3. New Tables Required (Prepared on Frontend)

All tables below include `id bigint generated always as identity primary key`, `is_published boolean not null default false`, `created_at timestamptz not null default now()`, and `updated_at timestamptz not null default now()` (trigger `private.set_updated_at()`), plus `source_id bigint references public.information_sources(id) on delete set null`.

1. **`public.seed_fertilizer_centers`**
   - Columns: `district (text not null)`, `center_name (text not null)`, `center_type (text not null)`, `item_name (text not null)`, `stock_status (text not null check in ('available','limited','out_of_stock'))`, `quantity_note (text)`, `contact_number (text)`, `address (text)`, `source_name (text not null)`, `source_url (text)`, `source_id (bigint FK)`, `is_published`, `created_at`, `updated_at`.
   - Unique Constraint: `unique (district, center_name, item_name)`
   - Indexes: `(district, is_published)`, `(stock_status)`.

2. **`public.machinery_rental_centers`**
   - Columns: `district (text not null)`, `center_name (text not null)`, `machinery_name (text not null)`, `rental_rate_basis (text not null)`, `availability_note (text)`, `contact_number (text)`, `address (text)`, `source_name (text not null)`, `source_url (text)`, `source_id (bigint FK)`, `is_published`, `created_at`, `updated_at`.
   - Indexes: `(district, is_published)`.

3. **`public.agriculture_officers`**
   - Columns: `district (text not null)`, `officer_name (text not null)`, `designation (text not null)`, `department (text not null)`, `block_or_taluk (text)`, `office_phone (text)`, `office_email (text)`, `office_address (text)`, `source_name (text not null)`, `source_url (text)`, `source_id (bigint FK)`, `is_published`, `created_at`, `updated_at`.
   - Unique Constraint: `unique (district, designation, block_or_taluk, officer_name)`
   - Indexes: `(district, is_published)`.

4. **`public.soil_testing_centres`**
   - Columns: `district (text not null)`, `lab_name (text not null)`, `services_offered (text not null)`, `fee_note (text)`, `contact_number (text)`, `address (text)`, `source_name (text not null)`, `source_url (text)`, `source_id (bigint FK)`, `is_published`, `created_at`, `updated_at`.
   - Unique Constraint: `unique (district, lab_name)`
   - Indexes: `(district, is_published)`.

5. **`public.farmer_training_programmes`**
   - Columns: `district (text not null)`, `programme_title (text not null)`, `organizer (text not null)`, `training_date (date not null)`, `venue (text not null)`, `topics_covered (text)`, `registration_info (text)`, `source_url (text)`, `source_id (bigint FK)`, `is_published`, `created_at`, `updated_at`.
   - Indexes: `(district, training_date desc, is_published)`.

6. **`public.reservoir_water_levels`**
   - Columns: `district (text not null)`, `reservoir_name (text not null)`, `current_level_ft (text)`, `full_level_ft (text)`, `current_storage_note (text not null)`, `inflow_outflow_note (text)`, `observed_date (date not null)`, `source_name (text not null)`, `source_url (text not null)`, `source_id (bigint FK)`, `is_published`, `created_at`, `updated_at`.
   - Unique Constraint: `unique (reservoir_name, observed_date)`
   - Indexes: `(district, observed_date desc, is_published)`.

7. **`public.farmer_producer_organisations`**
   - Columns: `district (text not null)`, `fpo_name (text not null)`, `focus_crops (text not null)`, `supporting_agency (text)`, `services_summary (text)`, `contact_number (text)`, `address (text)`, `source_url (text)`, `source_id (bigint FK)`, `is_published`, `created_at`, `updated_at`.
   - Unique Constraint: `unique (district, fpo_name)`
   - Indexes: `(district, is_published)`.

8. **`public.organic_farming_resources`**
   - Columns: `district (text not null)`, `title (text not null)`, `category (text not null)`, `description (text not null)`, `contact_or_center (text)`, `source_name (text not null)`, `source_url (text not null)`, `source_id (bigint FK)`, `is_published`, `created_at`, `updated_at`.
   - Indexes: `(district, category, is_published)`.

9. **`public.community_stories`**
   - Columns: `title (text not null)`, `farmer_name (text not null)`, `district (text not null)`, `crop_or_practice (text)`, `story_summary (text not null)`, `image_url (text)`, `published_date (date not null default current_date)`, `is_published`, `created_at`, `updated_at`.
   - Indexes: `(is_published, published_date desc)`.

10. **`public.community_discussions`**
    - Columns: `title (text not null)`, `topic_category (text not null)`, `district (text not null)`, `content (text not null)`, `is_published`, `created_at`, `updated_at`.
    - Indexes: `(is_published, created_at desc)`.

---

## 4. Relationships & Foreign Keys
- Link `district` text columns optionally/cleanly via foreign key or normalized lookup against `public.tn_districts(name_en)` (allowing `'Statewide'` on `organic_farming_resources` and `community_discussions` via `CHECK` or nullable FK `district_id bigint references public.tn_districts(id)`).
- Link `source_id` on all official service/data tables to `public.information_sources(id) on delete set null`.

---

## 5. Security Permissions & Required RLS Policies

For **every new table** above:
1. Enable Row Level Security (`alter table public.<table_name> enable row level security;`).
2. **Revoke/Grant Principle of Least Privilege:**
   - `revoke all on public.<table_name> from public, anon, authenticated;`
   - `grant select on public.<table_name> to anon, authenticated;`
   - `grant insert, update, delete on public.<table_name> to authenticated;`
3. **Public Read Policy (`SELECT` for `anon`):**
   - `using (is_published = true)` — public visitors can NEVER read Draft/unpublished records.
4. **Authenticated Read Policy (`SELECT` for `authenticated`):**
   - `using (is_published = true or (select private.is_admin()))`
5. **Admin-Only Write Policies (`INSERT`, `UPDATE`, `DELETE` for `authenticated`):**
   - `INSERT`: `with check ((select private.is_admin()))`
   - `UPDATE`: `using ((select private.is_admin())) with check ((select private.is_admin()))`
   - `DELETE`: `using ((select private.is_admin()))`

---

## 6. Storage Buckets
- Existing bucket **`community-media`** (`public: true`, max `5242880` bytes / 5 MB, allowed MIME types `image/jpeg`, `image/png`, `image/webp`) handles Updates, Events, and Launch photographs cleanly.
- Optional reuse for Farmer Success Story photos under a `stories/` path inside `community-media` (admin-only upload/delete via `(select private.is_admin())` storage policies, public read). No separate bucket is strictly required.
