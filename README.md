# SIBSA CONNECT

Private member portal for the Sanjivani Integrated B.Tech Students' Association (SIBSA).

## Technology

- Next.js 14 (App Router) + TypeScript
- Supabase Auth + PostgreSQL + Row Level Security
- Vercel hosting

> This repository is a Next.js application, not a plain HTML/CSS/JavaScript site. Keep the Next.js project structure when deploying.

## 1. Prepare Supabase

1. Create a project at https://supabase.com/dashboard.
2. Open **Project Settings → API** and copy the Project URL, anon/publishable key and service_role key.
3. Open **SQL Editor → New query**.
4. Paste the complete contents of `supabase/schema.sql` and run it.
5. In **Authentication → URL Configuration**, set the Site URL to your eventual Vercel URL. Add both the Vercel production URL and local URL (`http://localhost:3000/**`) to Redirect URLs.
6. Create the first administrator in **Authentication → Users → Add user**. Confirm the email, then copy that user's UUID.
7. In SQL Editor, insert the matching profile (replace the values):

```sql
insert into public.profiles (id, full_name, email, role, active)
values ('AUTH_USER_UUID', 'SIBSA President', 'president@example.com', 'President', true);
```

Use the exact same email as the Auth user. The first President can then create individual member accounts from Admin Panel. Never share the service_role key.

## 2. Run locally

Install Node.js 20 or later, then:

```bash
npm install
cp .env.example .env.local
```

Fill `.env.local` with the three values from Supabase. Then run:

```bash
npm run dev
```

Open http://localhost:3000.

For a production build check:

```bash
npm run build
```

## 3. Publish to GitHub

Create an empty GitHub repository named `sibsa-connect`. In this project folder run:

```bash
git init
git add .
git commit -m "Prepare SIBSA CONNECT for deployment"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/sibsa-connect.git
git push -u origin main
```

Do not commit `.env.local`, passwords, private keys, or member data. `.gitignore` excludes local environment files and build output.

## 4. Deploy on Vercel

1. Sign in at https://vercel.com and choose **Add New → Project**.
2. Import the `sibsa-connect` GitHub repository.
3. Keep the detected Next.js framework and default build settings (`npm run build`).
4. Add these Environment Variables for **Production**, **Preview**, and **Development** as needed:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
5. Deploy. Copy the resulting Vercel URL into Supabase **Authentication → URL Configuration** as the Site URL and add it to Redirect URLs.

## 5. Add official branding

Put the official image files here (the project archive contains empty placeholders only):

- `public/logos/sanjivani.png`
- `public/logos/sibsa.png`
- `public/photos/placeholder.png`

Member photos can be uploaded to a private Supabase Storage bucket after the storage policies and upload flow are configured. Do not upload confidential member records to the public GitHub repository.

## Important setup notes

- The archive did not include the official SIBSA Leadership Board document or its member list. No names have been invented or seeded. Add the verified members through Admin Panel after the first President account is ready.
- The current login form resolves PRN to email using a database RPC. The RPC is not an ideal public authentication design because it can disclose account email addresses; use email login until a rate-limited server-side PRN authentication flow is implemented. The SQL script restricts that lookup to authenticated users, so PRN login will not work for signed-out users in this version.
- The `sibsa-files` Storage bucket is private. Storage access policies and a complete file upload/download interface still need to be configured before using it for real member documents.
- Review every role and RLS policy with test accounts (President, Head, Executive, Member) before entering real member data or announcing the portal publicly.
- Never put `SUPABASE_SERVICE_ROLE_KEY` in client-side code or a `NEXT_PUBLIC_` variable.
