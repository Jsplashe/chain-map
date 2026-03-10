import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { getSupplierByIdForCurrentWorkspace } from "@/lib/supply/queries";
import { deleteSupplier, updateSupplier } from "../../suppliers/actions";

interface EditSupplierPageProps {
  params: { id: string };
}

export default async function EditSupplierPage({
  params,
}: EditSupplierPageProps) {
  const supplier = await getSupplierByIdForCurrentWorkspace(params.id);
  if (!supplier) {
    notFound();
  }

  return (
    <>
      <PageHeader
        title="Edit supplier"
        description="Update supplier details for this workspace."
      />
      <form
        action={updateSupplier.bind(null, supplier.id)}
        className="space-y-4 max-w-2xl"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-foreground">
              Supplier name
            </label>
            <input
              name="supplier_name"
              defaultValue={supplier.supplier_name}
              required
              className="mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground">
              Supplier country
            </label>
            <input
              name="supplier_country"
              defaultValue={supplier.supplier_country ?? ""}
              className="mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground">
              Origin port
            </label>
            <input
              name="origin_port"
              defaultValue={supplier.origin_port ?? ""}
              className="mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground">
              Destination port
            </label>
            <input
              name="destination_port"
              defaultValue={supplier.destination_port ?? ""}
              className="mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground">
              Lead time (days)
            </label>
            <input
              name="lead_time_days"
              type="number"
              min={0}
              defaultValue={supplier.lead_time_days ?? ""}
              className="mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <div className="flex items-center gap-2 pt-6">
            <input
              id="alternate_supplier_exists"
              name="alternate_supplier_exists"
              type="checkbox"
              defaultChecked={!!supplier.alternate_supplier_exists}
              className="h-4 w-4 rounded border-input text-primary focus:ring-ring"
            />
            <label
              htmlFor="alternate_supplier_exists"
              className="text-sm text-foreground"
            >
              Alternate supplier exists
            </label>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground">
              Annual spend
            </label>
            <input
              name="annual_spend"
              type="number"
              min={0}
              step="0.01"
              defaultValue={supplier.annual_spend ?? ""}
              className="mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground">
              Monthly order volume
            </label>
            <input
              name="monthly_order_volume"
              type="number"
              min={0}
              step="0.01"
              defaultValue={supplier.monthly_order_volume ?? ""}
              className="mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground">
            Notes
          </label>
          <textarea
            name="notes"
            rows={3}
            defaultValue={supplier.notes ?? ""}
            className="mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit">Save changes</Button>
          <form
            action={deleteSupplier.bind(null, supplier.id)}
            className="inline"
          >
            <Button type="submit" variant="destructive">
              Delete
            </Button>
          </form>
        </div>
      </form>
    </>
  );
}

