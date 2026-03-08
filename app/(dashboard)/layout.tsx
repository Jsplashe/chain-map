import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { getCurrentWorkspace } from "@/lib/workspace/context";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname =
    (await headers()).get("x-next-pathname") ?? "";
  const isOnboarding = pathname === "/onboarding" || pathname.startsWith("/onboarding/");

  const workspaceContext = await getCurrentWorkspace();

  if (isOnboarding) {
    if (workspaceContext) {
      redirect("/dashboard");
    }
    return <>{children}</>;
  }

  if (!workspaceContext) {
    redirect("/onboarding");
  }

  return <AppShell>{children}</AppShell>;
}
