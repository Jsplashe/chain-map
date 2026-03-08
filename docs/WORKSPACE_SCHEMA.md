# Workspace schema design

## Overview

Multi-tenant foundation: every authenticated user has a **profile** (1:1 with `auth.users`). Data is scoped by **workspaces**; **workspace_members** links users to workspaces and supports future roles/teams.

- **profiles**: Display name and avatar; one row per user after signup.
- **workspaces**: Tenant container (name, slug). Future: suppliers, products, routes, assessments belong to `workspace_id`.
- **workspace_members**: Join table (user ↔ workspace) with role. MVP: one workspace per user; structure allows multiple members per workspace later.

## Relationships

- `profiles.id` = `auth.users.id` (1:1).
- `workspace_members.workspace_id` → `workspaces.id`, `workspace_members.user_id` → `profiles.id`.
- Future tables (suppliers, products, etc.) will reference `workspaces.id`.

## RLS strategy

- **profiles**: Users can read/update their own row; insert is allowed for authenticated users (self).
- **workspaces**: Members can read; only members can update (owner role for future).
- **workspace_members**: Users can read rows where they are the user; insert allowed for authenticated (self-join as owner); delete restricted to self or workspace owner (future).

Run the migration in Supabase SQL Editor or via `supabase db push` if using Supabase CLI.
