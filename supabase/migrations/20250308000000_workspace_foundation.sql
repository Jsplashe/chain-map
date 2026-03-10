-- Workspace foundation: profiles, workspaces, workspace_members
-- Run in Supabase SQL Editor or via: supabase db push

-- =============================================================================
-- PROFILES (1:1 with auth.users)
-- =============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'User profile; one row per auth user.';

-- Index for lookups by id (primary key already gives this; optional for clarity)
create index if not exists profiles_id_idx on public.profiles (id);

-- =============================================================================
-- WORKSPACES
-- =============================================================================
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint workspaces_slug_format check (slug ~ '^[a-z0-9][a-z0-9-]*[a-z0-9]$' or slug ~ '^[a-z0-9]$')
);

comment on table public.workspaces is 'Tenant container; suppliers/products/assessments will reference workspace_id.';

create unique index if not exists workspaces_slug_key on public.workspaces (slug);

-- =============================================================================
-- WORKSPACE_MEMBERS (user <-> workspace; supports future team/roles)
-- =============================================================================
do $$
begin
  if not exists (
    select 1 from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'workspace_role'
  ) then
    create type public.workspace_role as enum ('owner', 'admin', 'member');
  end if;
end
$$ language plpgsql;

create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role workspace_role not null default 'owner',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);

comment on table public.workspace_members is 'Membership; one workspace per user in MVP, ready for multiple members later.';

create index if not exists workspace_members_workspace_id_idx on public.workspace_members (workspace_id);
create index if not exists workspace_members_user_id_idx on public.workspace_members (user_id);

-- =============================================================================
-- ROW-LEVEL SECURITY
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;

-- Profiles: drop if exists so migration is idempotent
drop policy if exists "Users can view own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;

create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- Workspaces
drop policy if exists "Creator or members can view workspace" on public.workspaces;
drop policy if exists "Members can update workspace" on public.workspaces;
drop policy if exists "Authenticated users can create workspace" on public.workspaces;

create policy "Creator or members can view workspace"
  on public.workspaces for select
  using (
    created_by = auth.uid()
    or exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = workspaces.id and wm.user_id = auth.uid()
    )
  );
create policy "Members can update workspace"
  on public.workspaces for update
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = workspaces.id and wm.user_id = auth.uid()
    )
  );
create policy "Authenticated users can create workspace"
  on public.workspaces for insert with check (auth.uid() = created_by);

-- Workspace_members
drop policy if exists "Members can view workspace_members" on public.workspace_members;
drop policy if exists "Users can join workspace as owner (first workspace)" on public.workspace_members;

create policy "Members can view workspace_members"
  on public.workspace_members for select
  using (
    workspace_id in (
      select wm.workspace_id from public.workspace_members wm where wm.user_id = auth.uid()
    )
  );
create policy "Users can join workspace as owner (first workspace)"
  on public.workspace_members for insert
  with check (auth.uid() = user_id and role = 'owner');

-- =============================================================================
-- HELPER: create profile on signup (optional trigger)
-- =============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
