import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { getSuppliersDropdownForCurrentWorkspace } from "@/lib/supply/queries";
import { createProduct } from "../actions";

export default async function NewProductPage() {
  const suppliers = await getSuppliersDropdownForCurrentWorkspace();

  return (
    <>
      <PageHeader
        title="Add product"
        description="Create a new product in this workspace."
      />
      <form action={createProduct} className="space-y-4 max-w-2xl">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-foreground">
              Product name
            </label>
            <input
              name="product_name"
              required
              className="mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground">
              SKU
            </label>
            <input
              name="sku"
              className="mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground">
              Category
            </label>
            <input
              name="category"
              className="mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground">
              Criticality level
            </label>
            <input
              name="criticality_level"
              placeholder="e.g. High / Medium / Low"
              className="mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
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
              className="mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground">
              Supplier (optional)
            </label>
            <select
              name="supplier_id"
              className="mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
              defaultValue=""
            >
              <option value="">No supplier linked</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.supplier_name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex gap-2">
          <Button type="submit">Save product</Button>
        </div>
      </form>
    </>
  );
}

