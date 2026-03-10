import { PageHeader } from "@/components/shared/PageHeader";

export default function UploadPage() {
  return (
    <>
      <PageHeader
        title="Upload"
        description="Import suppliers and products from CSV"
      />
      <p className="text-sm text-muted-foreground">
        CSV upload will be added in a later phase.
      </p>
    </>
  );
}
