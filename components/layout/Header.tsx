import Link from "next/link";
import { signOut } from "@/app/(dashboard)/actions";
import { Button } from "@/components/ui/button";
import { getCurrentWorkspace } from "@/lib/workspace/context";

export async function Header() {
  const workspaceContext = await getCurrentWorkspace();

  return (
    <header className="flex h-14 shrink-0 items-center border-b border-border bg-card px-6">
      <div className="flex flex-1 items-center gap-2">
        <span className="text-sm font-medium text-foreground">Chain Map</span>
        {workspaceContext && (
          <>
            <span className="text-xs text-muted-foreground">/</span>
            <Link
              href="/settings/workspace"
              className="truncate text-sm text-muted-foreground hover:text-foreground"
              title="View workspace settings"
            >
              {workspaceContext.workspace.name}
            </Link>
          </>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Link
          href="/settings/workspace"
          className="text-xs text-muted-foreground hover:text-foreground md:hidden"
        >
          Workspace
        </Link>
        <form action={signOut}>
          <Button type="submit" variant="ghost" size="sm">
            Sign out
          </Button>
        </form>
      </div>
    </header>
  );
}
