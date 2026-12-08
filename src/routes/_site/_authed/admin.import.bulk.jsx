import { createFileRoute } from "@tanstack/react-router";
import { ImportWorkspace } from "@/components/admin/ImportWorkspace";

export const Route = createFileRoute("/_site/_authed/admin/import/bulk")({
  head: () => ({ meta: [{ title: "Import bulk products — DawineStore admin" }] }),
  component: BulkProductsPage,
});

function BulkProductsPage() {
  return (
    <ImportWorkspace
      mode="bulk"
      title="Import bulk products"
      subtitle="Paste 5–500 product URLs, one per line. Standard and .html product links both work."
    />
  );
}