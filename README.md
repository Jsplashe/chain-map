This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Setup

### 1. Environment

Copy `.env.example` to `.env.local` and set your Supabase keys (Dashboard → Project Settings → API):

- `NEXT_PUBLIC_SUPABASE_URL` — project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — anon (publishable) key

### 2. Database tables (migration)

Create the required tables (profiles, workspaces, workspace_members) in your Supabase project.

**Option A – Run migration from the repo (recommended)**  
1. In Supabase Dashboard go to **Project Settings → Database** and copy the **Connection string** (URI, e.g. Transaction pooler).  
2. Add it to `.env.local` as `SUPABASE_DB_URL=postgresql://...` (paste the full URI, including password).  
3. From the project root run:
   ```bash
   npm install
   npm run db:migrate
   ```
   You should see: `Migration completed. Tables: profiles, workspaces, workspace_members.`

**Option B – Supabase Dashboard (no DB URL needed)**  
1. Open your project’s [SQL Editor](https://supabase.com/dashboard/project/tpvyurdcokvqfgwdzwwj/sql/new).  
2. Open `supabase/migrations/20250308000000_workspace_foundation.sql` in your repo, copy all of its contents, paste into the SQL Editor, and click **Run**.  
3. You should see “Success. No rows returned.” and the tables will exist.

**Option C – Supabase CLI**  
```bash
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

### 3. Verify link

With the dev server running, open [http://localhost:3000/api/supabase-check](http://localhost:3000/api/supabase-check). A successful response confirms env and tables are correct and the app is linked to the database.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
