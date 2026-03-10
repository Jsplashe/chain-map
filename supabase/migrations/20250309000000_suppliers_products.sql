-- Suppliers and products for Chain Map MVP
-- All rows are scoped to a workspace via workspace_id.

-- =============================================================================
-- SUPPLIERS
-- =============================================================================
create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  supplier_name text not null,
  supplier_country text,
  origin_port text,
  destination_port text,
  lead_time_days integer,
  alternate_supplier_exists boolean,
  annual_spend numeric,
  monthly_order_volume numeric,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.suppliers is 'Suppliers, scoped to a workspace.';

create index if not exists suppliers_workspace_id_idx on public.suppliers (workspace_id);
create index if not exists suppliers_supplier_name_idx on public.suppliers (supplier_name);

-- =============================================================================
-- PRODUCTS
-- =============================================================================
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  product_name text not null,
  sku text,
  category text,
  criticality_level text,
  annual_spend numeric,
  supplier_id uuid references public.suppliers (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.products is 'Products, scoped to a workspace. Optionally linked to a supplier.';

create index if not exists products_workspace_id_idx on public.products (workspace_id);
create index if not exists products_sku_idx on public.products (sku);
create index if not exists products_supplier_id_idx on public.products (supplier_id);

-- =============================================================================
-- ROW-LEVEL SECURITY
-- =============================================================================
alter table public.suppliers enable row level security;
alter table public.products enable row level security;

-- Drop existing policies so the migration is idempotent.
drop policy if exists "Workspace members manage suppliers" on public.suppliers;
drop policy if exists "Workspace members manage products" on public.products;

-- Members of a workspace can CRUD suppliers in that workspace.
create policy "Workspace members manage suppliers"
  on public.suppliers
  for all
  using (
    exists (
      select 1
      from public.workspace_members wm
      where wm.workspace_id = suppliers.workspace_id
        and wm.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.workspace_members wm
      where wm.workspace_id = suppliers.workspace_id
        and wm.user_id = auth.uid()
    )
  );

-- Members of a workspace can CRUD products in that workspace.
create policy "Workspace members manage products"
  on public.products
  for all
  using (
    exists (
      select 1
      from public.workspace_members wm
      where wm.workspace_id = products.workspace_id
        and wm.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.workspace_members wm
      where wm.workspace_id = products.workspace_id
        and wm.user_id = auth.uid()
    )
  );

