import { createFileRoute } from "@tanstack/react-router";
import { ImportWorkspace } from "@/components/admin/ImportWorkspace";

export const Route = createFileRoute("/_site/_authed/admin/import/store")({
  head: () => ({ meta: [{ title: "Import by store — DawineStore admin" }] }),
  component: StoreImportPage,
});

function StoreImportPage() {
  return (
    <ImportWorkspace
      mode="store"
      title="Import by store"
      subtitle="Point Firecrawl at a store URL and queue 10–500 of its products for review."
    />
  );
}