import { PageHeader } from "@/components/shared/PageHeader";

export default function BillingPage() {
  return (
    <>
      <PageHeader
        title="Billing"
        description="Manage your subscription"
      />
      <p className="text-sm text-muted-foreground">
        Billing will be wired with Stripe in a later phase.
      </p>
    </>
  );
}
