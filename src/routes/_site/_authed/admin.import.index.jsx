import { createFileRoute } from "@tanstack/react-router";
import { ImportWorkspace } from "@/components/admin/ImportWorkspace";

export const Route = createFileRoute("/_site/_authed/admin/import/")({
  component: BulkImportPage,
});

function BulkImportPage() {
  return (
    <ImportWorkspace
      mode="bulk"
      title="Import bulk products"
      subtitle="Paste 5–500 product URLs, one per line. Standard and .html product links both work."
    />
  );
}