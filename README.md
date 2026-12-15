# Gut & FODMAP Tracker

A React and Vite food tracker backed by Supabase. Food records are stored in the shared database, not in browser storage, so additions are available to signed-in users on other devices.

## Set up Supabase

1. Create a Supabase project.
2. In the Supabase Dashboard, open **SQL Editor**, paste in [`supabase/setup.sql`](./supabase/setup.sql), and run it. This creates the `foods` table, access policies, and the initial 30 fruit records.
3. In **Authentication → Providers**, enable Email sign-in.
4. In **Authentication → URL Configuration**, set the local Site URL to `http://localhost:5173` and add it to the allowed redirect URLs.
5. In **Project Settings → API**, copy the Project URL and the public anon/publishable key. Do not use the `service_role` or secret key in this app.
6. Copy `.env.example` to `.env.local` and fill in those values:

   ```powershell
   Copy-Item .env.example .env.local
   ```

   ```text
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-or-publishable-key
   ```

## Run locally

```powershell
npm install
npm run dev
```

Open the localhost URL printed by Vite, create an account, and sign in. Email confirmation may be required, depending on the Supabase Auth settings.

Foods are readable without signing in. Signed-in users can add foods and delete only their own additions. The initial fruit records are protected from deletion in the app. Updates made through the app are stored in Supabase; the setup SQL is for initializing a new project and can be run again without duplicating the seed records.
