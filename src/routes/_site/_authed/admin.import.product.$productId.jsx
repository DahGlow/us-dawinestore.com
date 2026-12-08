import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { getImportProductFn } from "@/lib/product-editor-fns";
import { ProductEditor } from "@/components/admin/editor/ProductEditor";

export const Route = createFileRoute("/_site/_authed/admin/import/product/$productId")({
  head: () => ({ meta: [{ title: "Product editor — DawineStore admin" }] }),
  loader: ({ params }) => getImportProductFn({ data: { id: params.productId } }),
  component: ProductEditorPage,
});

function ProductEditorPage() {
  const { product, job } = Route.useLoaderData();

  return (
    <div>
      <Link
        to="/admin/import"
        className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to imports
      </Link>
      <div className="mt-2">
        <ProductEditor product={product} job={job} />
      </div>
    </div>
  );
}