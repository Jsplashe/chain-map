import { PageHeader } from "@/components/shared/PageHeader";

export default function RiskPage() {
  return (
    <>
      <PageHeader
        title="Risk"
        description="Rules-based risk scoring"
      />
      <p className="text-sm text-muted-foreground">
        Risk scoring will be added in a later phase.
      </p>
    </>
  );
}
