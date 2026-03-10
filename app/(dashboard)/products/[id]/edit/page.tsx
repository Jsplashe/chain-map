import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import {
  getProductByIdForCurrentWorkspace,
  getSuppliersDropdownForCurrentWorkspace,
} from "@/lib/supply/queries";
import { deleteProduct, updateProduct } from "../../products/actions";

interface EditProductPageProps {
  params: { id: string };
}

export default async function EditProductPage({
  params,
}: EditProductPageProps) {
  const [product, suppliers] = await Promise.all([
    getProductByIdForCurrentWorkspace(params.id),
    getSuppliersDropdownForCurrentWorkspace(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <>
      <PageHeader
        title="Edit product"
        description="Update product details for this workspace."
      />
      <form
        action={updateProduct.bind(null, product.id)}
        className="space-y-4 max-w-2xl"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-foreground">
              Product name
            </label>
            <input
              name="product_name"
              required
              defaultValue={product.product_name}
              className="mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground">
              SKU
            </label>
            <input
              name="sku"
              defaultValue={product.sku ?? ""}
              className="mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground">
              Category
            </label>
            <input
              name="category"
              defaultValue={product.category ?? ""}
              className="mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground">
              Criticality level
            </label>
            <input
              name="criticality_level"
              defaultValue={product.criticality_level ?? ""}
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
              defaultValue={product.annual_spend ?? ""}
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
              defaultValue={product.supplier_id ?? ""}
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
          <Button type="submit">Save changes</Button>
          <form
            action={deleteProduct.bind(null, product.id)}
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

