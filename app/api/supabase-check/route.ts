import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

/**
 * GET /api/supabase-check
 * Verifies Supabase env and connection; confirms required tables exist.
 * Use for setup verification (not for production health checks).
 */
export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return NextResponse.json(
      {
        ok: false,
        error: "Missing env: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local",
      },
      { status: 503 }
    );
  }

  try {
    const supabase = await createClient();

    const [profilesRes, workspacesRes, membersRes] = await Promise.all([
      supabase.from("profiles").select("id").limit(1),
      supabase.from("workspaces").select("id").limit(1),
      supabase.from("workspace_members").select("id").limit(1),
    ]);

    function isMissingTable(err: { code?: string; message?: string } | null): boolean {
      if (!err) return false;
      return err.code === "42P01" || /relation .* does not exist/i.test(err.message ?? "");
    }

    const missing: string[] = [];
    if (isMissingTable(profilesRes.error)) missing.push("profiles");
    else if (profilesRes.error) missing.push(`profiles: ${profilesRes.error.message}`);
    if (isMissingTable(workspacesRes.error)) missing.push("workspaces");
    else if (workspacesRes.error) missing.push(`workspaces: ${workspacesRes.error.message}`);
    if (isMissingTable(membersRes.error)) missing.push("workspace_members");
    else if (membersRes.error) missing.push(`workspace_members: ${membersRes.error.message}`);

    if (missing.length > 0) {
      return NextResponse.json(
        {
          ok: false,
          error: "Tables missing or inaccessible. Run the workspace migration in Supabase SQL Editor.",
          missing,
          hint: "Run supabase/migrations/20250308000000_workspace_foundation.sql in Supabase Dashboard → SQL Editor",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "Supabase env and required tables (profiles, workspaces, workspace_members) are OK.",
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json(
      { ok: false, error: message },
      { status: 503 }
    );
  }
}
