import Link from "next/link";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { getProductsForCurrentWorkspace } from "@/lib/supply/queries";

export default async function ProductsPage() {
  const products = await getProductsForCurrentWorkspace();

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <PageHeader
          title="Products"
          description="Manage your products in this workspace."
        />
        <Link href="/products/new">
          <Button size="sm">Add product</Button>
        </Link>
      </div>

      {products.length === 0 ? (
        <EmptyState
          title="No products yet"
          description="Add your first product to start mapping your supply chain."
        >
          <Link href="/products/new">
            <Button size="sm">Add product</Button>
          </Link>
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="px-4 py-2 font-medium text-foreground">Name</th>
                <th className="px-4 py-2 font-medium text-foreground">SKU</th>
                <th className="px-4 py-2 font-medium text-foreground">
                  Category
                </th>
                <th className="px-4 py-2 font-medium text-foreground">
                  Criticality
                </th>
                <th className="px-4 py-2 font-medium text-foreground">
                  Annual spend
                </th>
                <th className="px-4 py-2 font-medium text-foreground">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr
                  key={p.id}
                  className="border-b border-border last:border-b-0 hover:bg-muted/40"
                >
                  <td className="px-4 py-2 text-sm text-foreground">
                    {p.product_name}
                  </td>
                  <td className="px-4 py-2 text-sm text-muted-foreground">
                    {p.sku || "—"}
                  </td>
                  <td className="px-4 py-2 text-sm text-muted-foreground">
                    {p.category || "—"}
                  </td>
                  <td className="px-4 py-2 text-sm text-muted-foreground">
                    {p.criticality_level || "—"}
                  </td>
                  <td className="px-4 py-2 text-sm text-muted-foreground">
                    {p.annual_spend ?? "—"}
                  </td>
                  <td className="px-4 py-2 text-sm">
                    <Link
                      href={`/products/${p.id}/edit`}
                      className="text-xs text-primary underline-offset-4 hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
