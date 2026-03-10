# Supabase auth implementation

## 1. Auth implementation plan

- **Supabase Auth** via `@supabase/supabase-js` and `@supabase/ssr`.
- **Browser client** (`lib/supabase/client.ts`): used in Client Components for sign in, sign up, sign out.
- **Server client** (`lib/supabase/server.ts`): used in Server Components, Server Actions, and Route Handlers; reads/writes session via cookies.
- **Middleware** (`middleware.ts` + `lib/supabase/middleware.ts`): runs on every request; refreshes session cookies and enforces route protection.
- **Protected routes**: any path under `/dashboard`, `/suppliers`, `/products`, `/upload`, `/risk`, `/summaries`, `/settings`. Unauthenticated users are redirected to `/login?next=<path>`.
- **Auth routes**: `/login`, `/signup`. Authenticated users are redirected to `/dashboard`.
- **Auth callback** (`/api/auth/callback`): exchanges code for session (email confirmation links, OAuth). Redirects to `next` or `/dashboard`.
- **Logout**: Server Action in dashboard layout; Header exposes “Sign out” that submits the form.

No database tables or RLS are required for this minimal auth flow; only Supabase Auth is used.

---

## 2. Files created or updated

| Action   | Path |
|----------|------|
| Updated  | `package.json` (added `@supabase/ssr`, `@supabase/supabase-js`) |
| Created  | `.env.example` |
| Replaced | `lib/supabase/client.ts` |
| Replaced | `lib/supabase/server.ts` |
| Replaced | `lib/supabase/middleware.ts` |
| Created  | `middleware.ts` (root) |
| Replaced | `app/(auth)/login/page.tsx` |
| Replaced | `app/(auth)/signup/page.tsx` |
| Replaced | `app/api/auth/callback/route.ts` |
| Created  | `app/(dashboard)/actions.ts` (signOut) |
| Updated  | `components/layout/Header.tsx` (Sign out button) |

---

## 3. Environment variables

Create `.env.local` (and optionally copy from `.env.example`):

```bash
# Required for Supabase auth
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

- **NEXT_PUBLIC_SUPABASE_URL**: Project URL from Supabase Dashboard → Project Settings → API.
- **NEXT_PUBLIC_SUPABASE_ANON_KEY**: Project anon (public) key from the same page. Supabase also supports `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (new key format); the code accepts either.

---

## 4. Supabase browser client helper

**File:** `lib/supabase/client.ts`

- Exports `createClient()` that returns a Supabase client for the browser.
- Use in Client Components for `signInWithPassword`, `signUp`, `signOut`, and any client-side Supabase calls.
- Throws if `NEXT_PUBLIC_SUPABASE_URL` or the anon/publishable key is missing.

---

## 5. Supabase server client helper

**File:** `lib/supabase/server.ts`

- Exports async `createClient()` that returns a Supabase client for the server.
- Uses `next/headers` `cookies()` for getAll/setAll; safe for Server Components, Server Actions, and Route Handlers.
- Use for reading the current user or performing server-only Supabase calls.

---

## 6. Login page implementation

**File:** `app/(auth)/login/page.tsx`

- Client Component with email + password form.
- On submit: `createClient().auth.signInWithPassword({ email, password })`.
- On success: `router.push(next)` (from `?next=`) or `/dashboard`, then `router.refresh()`.
- On error: show `error.message` in the UI.

---

## 7. Signup page implementation

**File:** `app/(auth)/signup/page.tsx`

- Client Component with email + password form.
- On submit: `createClient().auth.signUp({ email, password, options: { emailRedirectTo: origin + '/api/auth/callback' } })`.
- If email confirmation is disabled in Supabase: redirect to `/dashboard` and refresh.
- If email confirmation is enabled: show “Check your email to confirm your account, then sign in.”
- Handles “user already exists” (e.g. no identities) with a clear message.

---

## 8. Logout mechanism

- **Server Action:** `app/(dashboard)/actions.ts` exports `signOut()`.
- `signOut()`: `createClient()` (server) → `supabase.auth.signOut()` → `redirect("/")`.
- **Header:** `components/layout/Header.tsx` renders a form that submits to `signOut`, so “Sign out” clears the session and sends the user to the homepage.

---

## 9. Route protection (dashboard and app routes)

- **Middleware** (`middleware.ts`): runs for all matching requests; calls `updateSession(request)` from `lib/supabase/middleware.ts`.
- **updateSession:**  
  - Creates a Supabase server client in Edge with request/response cookie access.  
  - Calls `getUser()` to refresh the session and update cookies.  
  - If path is protected and there is no user → redirect to `/login?next=<current path>`.  
  - If path is `/login` or `/signup` and user exists → redirect to `/dashboard`.  
  - Otherwise returns the response (with updated cookies).
- Protected path prefixes: `/dashboard`, `/suppliers`, `/products`, `/upload`, `/risk`, `/summaries`, `/settings`.
- No extra auth check is required inside dashboard layout for this minimal setup; middleware is the single place that denies access.

---

## 10. Test instructions (local development)

1. **Install and env**
   ```bash
   npm install
   cp .env.example .env.local
   ```
   Edit `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from your Supabase project (Dashboard → Project Settings → API).

2. **Supabase Dashboard**
   - Authentication → URL Configuration: set **Site URL** to `http://localhost:3000` (or your dev URL).
   - Add **Redirect URL**: `http://localhost:3000/api/auth/callback`.
   - If you want to skip email confirmation during dev: Authentication → Providers → Email → disable “Confirm email”.

3. **Run the app**
   ```bash
   npm run dev
   ```

4. **Manual checks**
   - **Homepage** (`/`): “Sign in” and “Sign up” links work; “Go to app” goes to `/dashboard` and, when logged out, redirects to `/login?next=/dashboard`.
   - **Sign up**: Submit email + password. If confirmation is off, you land on `/dashboard`; if on, you see the “Check your email” message. Use the confirmation link (it should hit `/api/auth/callback` and then redirect).
   - **Sign in**: Submit credentials; you should land on `/dashboard` (or `next` if present).
   - **Protected route while logged out**: Visit `/dashboard` (or any protected path); you should be redirected to `/login?next=/dashboard`.
   - **Auth route while logged in**: Visit `/login` or `/signup`; you should be redirected to `/dashboard`.
   - **Logout**: On any dashboard page, click “Sign out”; you should end up on `/` and be unable to open `/dashboard` without logging in again.

5. **Optional**
   - In Supabase Dashboard → Authentication → Users, confirm the test user appears after signup.
