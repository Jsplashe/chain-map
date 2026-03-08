"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { slugify } from "@/lib/workspace/utils";

/**
 * Signs out the current user and redirects to the homepage.
 */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export type CreateWorkspaceResult =
  | { ok: true }
  | { ok: false; error: string };

/**
 * Creates a workspace and adds the current user as owner (first-workspace flow).
 * Redirects to dashboard on success.
 */
export async function createFirstWorkspace(
  name: string
): Promise<CreateWorkspaceResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, error: "Not authenticated." };
  }

  await supabase.from("profiles").upsert(
    {
      id: user.id,
      display_name:
        (user.user_metadata?.full_name as string) ??
        (user.email?.split("@")[0] ?? "User"),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  const raw = (name ?? "").trim();
  if (!raw || raw.length > 100) {
    return { ok: false, error: "Name must be 1–100 characters." };
  }

  let slug = slugify(raw);
  if (slug.length > 60) slug = slug.slice(0, 60);

  const { data: existing } = await supabase
    .from("workspaces")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  if (existing) {
    slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
  }

  const { data: workspace, error: insertWorkspaceError } = await supabase
    .from("workspaces")
    .insert({
      name: raw,
      slug,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (insertWorkspaceError || !workspace) {
    return {
      ok: false,
      error: insertWorkspaceError?.message ?? "Failed to create workspace.",
    };
  }

  const { error: insertMemberError } = await supabase
    .from("workspace_members")
    .insert({
      workspace_id: workspace.id,
      user_id: user.id,
      role: "owner",
    });

  if (insertMemberError) {
    return {
      ok: false,
      error: insertMemberError.message ?? "Failed to add you to the workspace.",
    };
  }

  redirect("/dashboard");
}
