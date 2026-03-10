import { createClient } from "@/lib/supabase/server";
import { getCurrentWorkspace } from "@/lib/workspace/context";
import type { Supplier, Product } from "@/types/supply";

export async function getSuppliersForCurrentWorkspace(): Promise<Supplier[]> {
  const workspaceCtx = await getCurrentWorkspace();
  if (!workspaceCtx) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("suppliers")
    .select("*")
    .eq("workspace_id", workspaceCtx.workspace.id)
    .order("supplier_name", { ascending: true });

  if (error || !data) return [];
  return data as Supplier[];
}

export async function getSupplierByIdForCurrentWorkspace(
  id: string
): Promise<Supplier | null> {
  const workspaceCtx = await getCurrentWorkspace();
  if (!workspaceCtx) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("suppliers")
    .select("*")
    .eq("workspace_id", workspaceCtx.workspace.id)
    .eq("id", id)
    .single();

  if (error || !data) return null;
  return data as Supplier;
}

export async function getProductsForCurrentWorkspace(): Promise<Product[]> {
  const workspaceCtx = await getCurrentWorkspace();
  if (!workspaceCtx) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("workspace_id", workspaceCtx.workspace.id)
    .order("product_name", { ascending: true });

  if (error || !data) return [];
  return data as Product[];
}

export async function getProductByIdForCurrentWorkspace(
  id: string
): Promise<Product | null> {
  const workspaceCtx = await getCurrentWorkspace();
  if (!workspaceCtx) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("workspace_id", workspaceCtx.workspace.id)
    .eq("id", id)
    .single();

  if (error || !data) return null;
  return data as Product;
}

export async function getSuppliersDropdownForCurrentWorkspace(): Promise<
  Pick<Supplier, "id" | "supplier_name">[]
> {
  const workspaceCtx = await getCurrentWorkspace();
  if (!workspaceCtx) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("suppliers")
    .select("id,supplier_name")
    .eq("workspace_id", workspaceCtx.workspace.id)
    .order("supplier_name", { ascending: true });

  if (error || !data) return [];
  return data as Pick<Supplier, "id" | "supplier_name">[];
}

