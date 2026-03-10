"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentWorkspace } from "@/lib/workspace/context";

export async function createSupplier(formData: FormData) {
  const workspaceCtx = await getCurrentWorkspace();
  if (!workspaceCtx) {
    redirect("/onboarding");
  }

  const supabase = await createClient();

  const supplier_name = String(formData.get("supplier_name") ?? "").trim();
  if (!supplier_name) {
    // In a real app, you might use form states; for MVP just go back.
    redirect("/suppliers");
  }

  const parseNumber = (value: FormDataEntryValue | null) => {
    if (value === null) return null;
    const s = String(value).trim();
    if (!s) return null;
    const n = Number(s);
    return Number.isNaN(n) ? null : n;
  };

  const lead_time_days = parseNumber(formData.get("lead_time_days"));
  const annual_spend = parseNumber(formData.get("annual_spend"));
  const monthly_order_volume = parseNumber(formData.get("monthly_order_volume"));

  const alternate_supplier_exists_raw = formData.get("alternate_supplier_exists");
  const alternate_supplier_exists =
    alternate_supplier_exists_raw === "on" ? true : null;

  await supabase.from("suppliers").insert({
    workspace_id: workspaceCtx.workspace.id,
    supplier_name,
    supplier_country: (formData.get("supplier_country") as string) || null,
    origin_port: (formData.get("origin_port") as string) || null,
    destination_port: (formData.get("destination_port") as string) || null,
    lead_time_days,
    alternate_supplier_exists,
    annual_spend,
    monthly_order_volume,
    notes: (formData.get("notes") as string) || null,
  });

  redirect("/suppliers");
}

export async function updateSupplier(id: string, formData: FormData) {
  const workspaceCtx = await getCurrentWorkspace();
  if (!workspaceCtx) {
    redirect("/onboarding");
  }

  const supabase = await createClient();

  const supplier_name = String(formData.get("supplier_name") ?? "").trim();
  if (!supplier_name) {
    redirect("/suppliers");
  }

  const parseNumber = (value: FormDataEntryValue | null) => {
    if (value === null) return null;
    const s = String(value).trim();
    if (!s) return null;
    const n = Number(s);
    return Number.isNaN(n) ? null : n;
  };

  const lead_time_days = parseNumber(formData.get("lead_time_days"));
  const annual_spend = parseNumber(formData.get("annual_spend"));
  const monthly_order_volume = parseNumber(formData.get("monthly_order_volume"));

  const alternate_supplier_exists_raw = formData.get("alternate_supplier_exists");
  const alternate_supplier_exists =
    alternate_supplier_exists_raw === "on" ? true : null;

  await supabase
    .from("suppliers")
    .update({
      supplier_name,
      supplier_country: (formData.get("supplier_country") as string) || null,
      origin_port: (formData.get("origin_port") as string) || null,
      destination_port: (formData.get("destination_port") as string) || null,
      lead_time_days,
      alternate_supplier_exists,
      annual_spend,
      monthly_order_volume,
      notes: (formData.get("notes") as string) || null,
    })
    .eq("id", id)
    .eq("workspace_id", workspaceCtx.workspace.id);

  redirect("/suppliers");
}

export async function deleteSupplier(id: string) {
  const workspaceCtx = await getCurrentWorkspace();
  if (!workspaceCtx) {
    redirect("/onboarding");
  }

  const supabase = await createClient();

  await supabase
    .from("suppliers")
    .delete()
    .eq("id", id)
    .eq("workspace_id", workspaceCtx.workspace.id);

  redirect("/suppliers");
}

