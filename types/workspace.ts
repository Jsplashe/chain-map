/**
 * Workspace foundation types (profiles, workspaces, workspace_members).
 * Align with Supabase schema in supabase/migrations/20250308000000_workspace_foundation.sql
 */

export type WorkspaceRole = "owner" | "admin" | "member";

export interface Profile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceMember {
  id: string;
  workspace_id: string;
  user_id: string;
  role: WorkspaceRole;
  created_at: string;
  updated_at: string;
}

/** Workspace with optional member info for current user */
export interface WorkspaceWithMember extends Workspace {
  membership?: WorkspaceMember | null;
}
