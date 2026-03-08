import { createClient } from "@/lib/supabase/server";
import type { Profile, Workspace, WorkspaceMember } from "@/types/workspace";

/**
 * Fetches the current user's profile (requires auth).
 * Returns null if not authenticated or profile row missing.
 */
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error || !data) return null;
  return data as Profile;
}

/**
 * Fetches the current user's first workspace (MVP: one workspace per user).
 * Returns the workspace and the user's membership, or null if none.
 */
export async function getCurrentWorkspace(): Promise<{
  workspace: Workspace;
  membership: WorkspaceMember;
} | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("*")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (memberError || !member) return null;

  const { data: workspace, error: workspaceError } = await supabase
    .from("workspaces")
    .select("*")
    .eq("id", member.workspace_id)
    .single();

  if (workspaceError || !workspace) return null;

  return {
    workspace: workspace as Workspace,
    membership: member as WorkspaceMember,
  };
}

/**
 * Returns the current user and profile, or null.
 * Useful when you need both auth user and profile in one place.
 */
export async function getCurrentUserAndProfile(): Promise<{
  user: { id: string; email?: string };
  profile: Profile | null;
} | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return {
    user: { id: user.id, email: user.email ?? undefined },
    profile: (profile as Profile) ?? null,
  };
}
