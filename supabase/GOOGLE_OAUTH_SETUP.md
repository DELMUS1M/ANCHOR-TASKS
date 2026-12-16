# Supabase + Google OAuth + Vercel Setup

## 1. Run SQL Migration
1. Create a Supabase project.
2. Open **SQL Editor -> New Query**.
3. Paste `supabase/migrations/001_initial_schema.sql` and click **Run**.

## 2. Configure Google Cloud Console (Client ID & Secret)
1. Go to https://console.cloud.google.com/ -> **APIs & Services -> Credentials**.
2. Configure **OAuth consent screen** (External, App Name: `Anchor`, add your support email).
3. Click **Create Credentials -> OAuth client ID -> Web application**.
4. Under **Authorized JavaScript origins**, add:
   - `http://localhost:3000`
   - `https://YOUR-APP.vercel.app`
5. Under **Authorized redirect URIs**, add your Supabase callback URL:
   - `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
6. Copy the **Client ID** and **Client Secret**.

## 3. Enable Google Provider in Supabase
1. Go to **Supabase Dashboard -> Authentication -> Providers -> Google**.
2. Toggle **Enable Sign in with Google** ON.
3. Paste your **Client ID** and **Client Secret**, then Save.

## 4. Configure Redirect URLs in Supabase
1. Go to **Authentication -> URL Configuration**.
2. Set **Site URL** to `https://YOUR-APP.vercel.app` (or `http://localhost:3000` during local dev).
3. Add **Redirect URLs**:
   - `http://localhost:3000/auth/callback`
   - `https://YOUR-APP.vercel.app/auth/callback`
4. Optional for family/friends testing: under **Authentication -> Providers -> Email**, you can disable **Confirm email** for instant signups without hitting Supabase's default email rate limit.

## 5. Deploy to Vercel
1. Push this repo to GitHub.
2. Import into Vercel.
3. Add Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy.
