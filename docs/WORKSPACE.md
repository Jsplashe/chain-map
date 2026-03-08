# Workspace foundation (multi-tenant MVP)

## 1. Schema design

- **profiles**: One row per `auth.users`; holds `display_name`, `avatar_url`. Created by DB trigger on signup or upserted on first workspace creation.
- **workspaces**: Tenant container with `name`, `slug`, `created_by`. Future entities (suppliers, products, routes, assessments) will reference `workspace_id`.
- **workspace_members**: Join table (user ↔ workspace) with `role` (`owner` | `admin` | `member`). MVP: one workspace per user; structure supports multiple members per workspace later.

Relationships: `profiles.id` = `auth.users.id`; `workspace_members.workspace_id` → `workspaces.id`, `workspace_members.user_id` → `profiles.id`.

## 2. SQL

Run the migration in Supabase:

- **Path**: `supabase/migrations/20250308000000_workspace_foundation.sql`
- **Contents**: Tables `profiles`, `workspaces`, `workspace_members`; indexes and FKs; RLS policies; trigger `on_auth_user_created` for new users.

From Supabase Dashboard: SQL Editor → paste migration → Run. Or with Supabase CLI: `supabase db push`.

## 3. Indexes and foreign keys

- **profiles**: PK on `id` (FK to `auth.users.id` on delete cascade).
- **workspaces**: PK on `id`; unique index on `slug`; FK `created_by` → `profiles.id` (set null on delete).
- **workspace_members**: PK on `id`; unique `(workspace_id, user_id)`; indexes on `workspace_id` and `user_id`; FKs to `workspaces` and `profiles` with cascade/set null as in the migration.

## 4. Row-level security

- **profiles**: Select/update/insert own row only.
- **workspaces**: Select if creator or member; update if member; insert allowed with `created_by = auth.uid()`.
- **workspace_members**: Select if member of that workspace; insert allowed for self as owner.

## 5. TypeScript types

- **Path**: `types/workspace.ts`
- **Exports**: `WorkspaceRole`, `Profile`, `Workspace`, `WorkspaceMember`, `WorkspaceWithMember`.

## 6. Helper functions

- **Path**: `lib/workspace/context.ts`
- **Functions**:
  - `getCurrentProfile()`: Returns current user’s profile or null.
  - `getCurrentWorkspace()`: Returns `{ workspace, membership }` for the user’s first workspace, or null.
  - `getCurrentUserAndProfile()`: Returns `{ user, profile }` or null.

Use the server Supabase client (`createClient()` from `@/lib/supabase/server`) when calling these (e.g. in Server Components or Server Actions).

## 7. First-workspace onboarding flow

1. Authenticated user hits any dashboard route (e.g. `/dashboard`).
2. Dashboard layout calls `getCurrentWorkspace()`. If null and path is not `/onboarding`, redirect to `/onboarding`.
3. Onboarding page: form with workspace name; submit calls server action `createFirstWorkspace(name)`.
4. Action: ensure profile exists (upsert), create workspace with `created_by = user.id`, insert `workspace_members` (user as owner), then `redirect("/dashboard")`.
5. If user already has a workspace and visits `/onboarding`, layout redirects to `/dashboard`.

## 8. UI / pages

- **Onboarding**: `app/(dashboard)/onboarding/page.tsx` – minimal centered card with “Create your workspace” and name input. No AppShell (layout renders plain `children` for `/onboarding`).
- **Dashboard layout**: `app/(dashboard)/layout.tsx` – async; reads `x-next-pathname`; if onboarding path and no workspace, render children; if onboarding path and has workspace, redirect to `/dashboard`; if not onboarding and no workspace, redirect to `/onboarding`; otherwise render `AppShell` with children.

Middleware sets `x-next-pathname` and treats `/onboarding` as protected (authenticated only).

## 9. Files created or updated

| Action  | Path |
|---------|------|
| Created | `docs/WORKSPACE_SCHEMA.md` |
| Created | `docs/WORKSPACE.md` (this file) |
| Created | `supabase/migrations/20250308000000_workspace_foundation.sql` |
| Created | `types/workspace.ts` |
| Created | `lib/workspace/context.ts` |
| Created | `lib/workspace/utils.ts` |
| Created | `app/(dashboard)/onboarding/page.tsx` |
| Updated | `app/(dashboard)/layout.tsx` |
| Updated | `app/(dashboard)/actions.ts` (add `createFirstWorkspace`, profile upsert) |
| Updated | `lib/supabase/middleware.ts` (set `x-next-pathname`, protect `/onboarding`) |

## 10. Test instructions

1. **Apply migration**
   - In Supabase Dashboard → SQL Editor, run `supabase/migrations/20250308000000_workspace_foundation.sql`.
   - Confirm tables `profiles`, `workspaces`, `workspace_members` and trigger exist.

2. **New user**
   - Sign up a new user (or use one without a workspace).
   - After login you should be redirected to `/onboarding` (if you land on `/dashboard`, layout redirects to `/onboarding`).
   - Enter a workspace name and submit. You should be redirected to `/dashboard` and see the app shell.
   - Visit `/onboarding` again; you should be redirected to `/dashboard`.

3. **Existing user (no workspace)**
   - Use a user that has no row in `workspace_members`. Open `/dashboard` → should redirect to `/onboarding`. Create a workspace → redirect to `/dashboard`.

4. **Helper usage**
   - In a Server Component or Action: `const ctx = await getCurrentWorkspace();` then use `ctx.workspace` / `ctx.membership`. If `ctx` is null, user has no workspace (onboarding flow).

5. **RLS**
   - In Supabase Table Editor, confirm you can only see your own profile and workspaces you’re a member of (or created).
