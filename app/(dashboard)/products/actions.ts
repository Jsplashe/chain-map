"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentWorkspace } from "@/lib/workspace/context";

export async function createProduct(formData: FormData) {
  const workspaceCtx = await getCurrentWorkspace();
  if (!workspaceCtx) {
    redirect("/onboarding");
  }

  const supabase = await createClient();

  const product_name = String(formData.get("product_name") ?? "").trim();
  if (!product_name) {
    redirect("/products");
  }

  const parseNumber = (value: FormDataEntryValue | null) => {
    if (value === null) return null;
    const s = String(value).trim();
    if (!s) return null;
    const n = Number(s);
    return Number.isNaN(n) ? null : n;
  };

  const annual_spend = parseNumber(formData.get("annual_spend"));
  const supplier_id_raw = (formData.get("supplier_id") as string) || "";
  const supplier_id = supplier_id_raw ? supplier_id_raw : null;

  await supabase.from("products").insert({
    workspace_id: workspaceCtx.workspace.id,
    product_name,
    sku: (formData.get("sku") as string) || null,
    category: (formData.get("category") as string) || null,
    criticality_level: (formData.get("criticality_level") as string) || null,
    annual_spend,
    supplier_id,
  });

  redirect("/products");
}

export async function updateProduct(id: string, formData: FormData) {
  const workspaceCtx = await getCurrentWorkspace();
  if (!workspaceCtx) {
    redirect("/onboarding");
  }

  const supabase = await createClient();

  const product_name = String(formData.get("product_name") ?? "").trim();
  if (!product_name) {
    redirect("/products");
  }

  const parseNumber = (value: FormDataEntryValue | null) => {
    if (value === null) return null;
    const s = String(value).trim();
    if (!s) return null;
    const n = Number(s);
    return Number.isNaN(n) ? null : n;
  };

  const annual_spend = parseNumber(formData.get("annual_spend"));
  const supplier_id_raw = (formData.get("supplier_id") as string) || "";
  const supplier_id = supplier_id_raw ? supplier_id_raw : null;

  await supabase
    .from("products")
    .update({
      product_name,
      sku: (formData.get("sku") as string) || null,
      category: (formData.get("category") as string) || null,
      criticality_level: (formData.get("criticality_level") as string) || null,
      annual_spend,
      supplier_id,
    })
    .eq("id", id)
    .eq("workspace_id", workspaceCtx.workspace.id);

  redirect("/products");
}

export async function deleteProduct(id: string) {
  const workspaceCtx = await getCurrentWorkspace();
  if (!workspaceCtx) {
    redirect("/onboarding");
  }

  const supabase = await createClient();

  await supabase
    .from("products")
    .delete()
    .eq("id", id)
    .eq("workspace_id", workspaceCtx.workspace.id);

  redirect("/products");
}

