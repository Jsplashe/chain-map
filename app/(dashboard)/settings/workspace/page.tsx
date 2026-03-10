import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentWorkspace } from "@/lib/workspace/context";

export default async function WorkspacePage() {
  const ctx = await getCurrentWorkspace();

  return (
    <>
      <PageHeader
        title="Workspace"
        description="View your current workspace. Team features will be added later."
      />
      {!ctx ? (
        <p className="text-sm text-muted-foreground">
          No workspace found. You will be guided through creating one the next
          time you visit the dashboard.
        </p>
      ) : (
        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle>{ctx.workspace.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <div>
              <span className="font-medium text-foreground">Slug: </span>
              <code className="rounded bg-muted px-1">
                {ctx.workspace.slug}
              </code>
            </div>
            <div>
              <span className="font-medium text-foreground">Your role: </span>
              <span>{ctx.membership.role}</span>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
