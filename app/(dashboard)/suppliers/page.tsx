import Link from "next/link";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { getSuppliersForCurrentWorkspace } from "@/lib/supply/queries";

export default async function SuppliersPage() {
  const suppliers = await getSuppliersForCurrentWorkspace();

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <PageHeader
          title="Suppliers"
          description="Manage your suppliers in this workspace."
        />
        <Link href="/suppliers/new">
          <Button size="sm">Add supplier</Button>
        </Link>
      </div>

      {suppliers.length === 0 ? (
        <EmptyState
          title="No suppliers yet"
          description="Add your first supplier to start mapping your supply chain."
        >
          <Link href="/suppliers/new">
            <Button size="sm">Add supplier</Button>
          </Link>
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="px-4 py-2 font-medium text-foreground">Name</th>
                <th className="px-4 py-2 font-medium text-foreground">
                  Country
                </th>
                <th className="px-4 py-2 font-medium text-foreground">
                  Origin → Destination
                </th>
                <th className="px-4 py-2 font-medium text-foreground">
                  Lead time (days)
                </th>
                <th className="px-4 py-2 font-medium text-foreground">
                  Annual spend
                </th>
                <th className="px-4 py-2 font-medium text-foreground">
                  Alternate
                </th>
                <th className="px-4 py-2 font-medium text-foreground">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((s) => (
                <tr
                  key={s.id}
                  className="border-b border-border last:border-b-0 hover:bg-muted/40"
                >
                  <td className="px-4 py-2 text-sm text-foreground">
                    {s.supplier_name}
                  </td>
                  <td className="px-4 py-2 text-sm text-muted-foreground">
                    {s.supplier_country || "—"}
                  </td>
                  <td className="px-4 py-2 text-sm text-muted-foreground">
                    {s.origin_port || "—"}{" "}
                    <span className="text-xs text-muted-foreground">→</span>{" "}
                    {s.destination_port || "—"}
                  </td>
                  <td className="px-4 py-2 text-sm text-muted-foreground">
                    {s.lead_time_days ?? "—"}
                  </td>
                  <td className="px-4 py-2 text-sm text-muted-foreground">
                    {s.annual_spend ?? "—"}
                  </td>
                  <td className="px-4 py-2 text-sm text-muted-foreground">
                    {s.alternate_supplier_exists ? "Yes" : "No"}
                  </td>
                  <td className="px-4 py-2 text-sm">
                    <Link
                      href={`/suppliers/${s.id}/edit`}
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
