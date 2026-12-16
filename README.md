# Namma Uzhavargal website

A bilingual Tamil/English React + Vite website with Supabase registration storage and an admin dashboard.

## 1. Create the database
1. Create a project at https://supabase.com/.
2. Open **SQL Editor** in the Supabase dashboard.
3. Open `supabase/schema.sql` from this project, copy all SQL, paste it into SQL Editor, and click **Run**.
4. In **Authentication → Users**, create your administrator user.
5. Open that user's details and set the `app_metadata` JSON to include:
   `{"role":"admin"}`
   Preserve any existing app_metadata values. Do not use user_metadata for this role.
6. In **Authentication → URL Configuration**, add your local and deployed website URLs to the allowed redirect URLs if needed.

## 2. Configure the website
1. Install Node.js (LTS) from https://nodejs.org/.
2. Open this project folder in VS Code.
3. Copy `.env.example` and rename the copy to `.env`.
4. In Supabase, open **Project Settings → API**.
5. Copy the Project URL into `VITE_SUPABASE_URL`.
6. Copy the publishable key (or legacy anon key) into `VITE_SUPABASE_ANON_KEY`.
7. Never put the `service_role` key in this project or in a `VITE_` variable.
8. Open the VS Code terminal in this folder and run:
   ```bash
   npm install
   npm run dev
   ```
9. Open the local URL shown in the terminal.

## 3. Deploy to Vercel
1. Push this folder to a GitHub repository.
2. In Vercel choose **Add New → Project** and import that repository.
3. Framework: Vite. Build command: `npm run build`. Output directory: `dist`.
4. Add the same two environment variables from `.env` in Vercel Project Settings → Environment Variables.
5. Deploy. Add the deployed URL in Supabase Authentication URL Configuration.
6. The included `vercel.json` supports refreshing `/admin`.

## Security notes
- Public visitors can insert registrations but cannot read the table.
- Admin reads require an authenticated Supabase user whose `app_metadata.role` is `admin`.
- The unique database constraint prevents duplicate mobile numbers.
- Never expose a Supabase service-role/secret key in frontend code, GitHub, or Vercel `VITE_` variables.
- Do not create a public admin sign-up page. Create admin accounts yourself in Supabase.
