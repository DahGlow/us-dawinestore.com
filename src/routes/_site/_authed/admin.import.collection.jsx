import { createFileRoute } from "@tanstack/react-router";
import { ImportWorkspace } from "@/components/admin/ImportWorkspace";

export const Route = createFileRoute("/_site/_authed/admin/import/collection")({
  head: () => ({ meta: [{ title: "Import by collection — DawineStore admin" }] }),
  component: CollectionImportPage,
});

function CollectionImportPage() {
  return (
    <ImportWorkspace
      mode="collection"
      title="Import by collection"
      subtitle="Paste one or more collection URLs and choose how many products to queue from them."
    />
  );
}