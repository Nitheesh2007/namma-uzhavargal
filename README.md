# நம்ம உழவர்கள் (Namma Uzhavargal)

> **ஒன்றிணைவோம்! உழவர்களை உயர்த்துவோம்!**

A bilingual (Tamil & English) farmers community registration website and secure admin dashboard built with **React + Vite**, **Tailwind CSS**, **Supabase PostgreSQL & Auth**, and **Vercel Serverless Functions**.

---

## Features

- **Bilingual Support (Tamil default & English)**: Language toggle in the navigation bar persisted in `localStorage`. All navigation, hero content, form labels, validation errors, duplicate warnings, success screens, footer, and admin dashboard update seamlessly.
- **Public Registration & Duplicate Prevention**:
  - Validates required fields and 10-digit Indian mobile numbers (`[6-9]XXXXXXXXX`) on both the browser and the server.
  - Normalizes whitespace and mobile numbers before saving.
  - Enforces uniqueness with a pre-check + PostgreSQL `UNIQUE` constraint (`mobile_number`), safely handling concurrent submissions.
  - Displays a dedicated thank-you screen after successful registration without auto-resetting back to the form.
- **Secure Server-Side Registration API (`api/register.js`)**:
  - Runs as a Vercel Serverless Function in production and inside Vite dev middleware locally (`npm run dev`).
  - Uses `SUPABASE_SERVICE_ROLE_KEY` exclusively on the server; never exposed to browser JavaScript.
- **Protected Admin Dashboard (`/admin`)**:
  - Authenticated via Supabase Auth + `public.admin_users` allowlist + PostgreSQL Row Level Security (RLS).
  - No public admin sign-up page.
  - Real-time & refreshable statistics: **Total Registrations**, **Today's Registrations**, **This Month's Registrations**, and **Total Districts**.
  - **District-wise Summary** breakdown with interactive district filtering.
  - Search by name or mobile number, filter by district and registration date, sort newest/oldest, pagination, delete record with confirmation, and **UTF-8 BOM CSV export** (opens cleanly with Tamil text in Excel).

---

## Project Structure

```text
├── api/
│   └── register.js                 # Server-side registration API (Vercel Function)
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── AgricultureIllustration.jsx
│   │   ├── BrandLogo.jsx
│   │   ├── DistrictAutocomplete.jsx
│   │   ├── Footer.jsx
│   │   ├── Navbar.jsx
│   │   ├── RegistrationForm.jsx
│   │   └── SuccessScreen.jsx
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── LanguageContext.jsx
│   ├── lib/
│   │   └── supabase.js
│   ├── pages/
│   │   ├── AdminDashboard.jsx
│   │   ├── AdminLogin.jsx
│   │   └── Home.jsx
│   ├── utils/
│   │   ├── districts.js
│   │   ├── formatters.js
│   │   └── translations.js
│   │   └── validation.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── supabase/
│   └── schema.sql                  # Database table, indexes, RLS policies, admin_users
├── tests/
│   └── registration.test.mjs
├── .env.example
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

---

## 1. Supabase Configuration

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase Dashboard, paste the entire contents of [`supabase/schema.sql`](./supabase/schema.sql), and click **Run**.
   - This creates:
     - `public.farmer_registrations` (`id`, `full_name`, `mobile_number UNIQUE`, `district`, `created_at`)
     - Indexes on `full_name`, `mobile_number`, `district`, and `created_at`
     - `public.admin_users` and `public.is_admin()`
     - Strict Row Level Security policies so public users cannot read/edit/delete registrations, and only authorized admins can view or delete records.
3. **Create an Admin Account**:
   - In Supabase Dashboard, go to **Authentication → Users → Add user → Create new user**.
   - Enter the admin email and password (enable **Auto Confirm User**).
   - Recommended: In **Authentication → Sign In / Providers**, turn OFF **Allow new users to sign up** so only admins you create in the dashboard exist.
   - Authorize that admin email in the database by running in **SQL Editor**:
     ```sql
     INSERT INTO public.admin_users (email)
     VALUES ('your-admin@example.com');
     ```
4. Copy your project keys from **Project Settings → API**:
   - **Project URL** (`https://xxxx.supabase.co`)
   - **`anon` public key**
   - **`service_role` secret key** (keep private, server-side only!)

---

## 2. Environment Variables

Create a `.env` file in the project root (you can copy `.env.example`):

```env
# Public variables (used by frontend)
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key

# Server-side variables (NEVER prefix with VITE_)
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

> **Security Note:** Never add `VITE_` to `SUPABASE_SERVICE_ROLE_KEY`. Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are bundled into frontend code.

---

## 3. Running Locally in VS Code

Prerequisites: **Node.js 18+** (tested with Node 24) and npm.

```bash
# 1. Install dependencies
npm install

# 2. Create .env from .env.example and add your Supabase credentials
cp .env.example .env

# 3. Start the local dev server (includes /api/register middleware)
npm run dev
```

Open the URL printed in the terminal (usually `http://localhost:5173`):
- Public site: `http://localhost:5173/`
- Admin portal: `http://localhost:5173/admin`

### Run Tests & Production Build

```bash
# Run unit & API handler tests
npm test

# Build production bundle
npm run build
```

---

## 4. Deploying to Vercel

1. Push this project to a GitHub, GitLab, or Bitbucket repository.
2. Go to [vercel.com](https://vercel.com), click **Add New → Project**, and import your repository.
3. Keep the default **Vite** framework preset (`npm run build`, output directory `dist`).
4. Under **Environment Variables**, add all 4 variables from `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
5. Click **Deploy**.
   - `vercel.json` automatically routes `/api/register` to the serverless function and all client routes (`/`, `/admin`) to `index.html`.
6. After deployment, in **Supabase Dashboard → Authentication → URL Configuration**, add your Vercel URL (e.g. `https://namma-uzhavargal.vercel.app`) to **Site URL** and **Redirect URLs**.

---

## Verification Checklist

1. **Registration**: Submit a valid Tamil/English name, 10-digit Indian mobile number, and district (via type-to-suggest Tamil Nadu district autocomplete); verify the thank-you screen appears and persists in Supabase `farmer_registrations`.
2. **Duplicate Prevention**: Submit the same mobile number again (with or without spaces); verify the friendly duplicate error message appears and no duplicate row is created.
3. **Admin Auth**: Visit `/admin`, log in with your authorized admin account, and verify unauthorized users cannot access records.
4. **Dashboard Features**: Test search, district filter, date filter, newest/oldest sort, pagination, refresh, and CSV export.
5. **Bilingual & Responsive**: Switch between `தமிழ்` and `English` across pages, refresh to confirm `localStorage` persistence, and verify layout on mobile and desktop screens.
