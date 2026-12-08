import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { Image } from "@/components/ui/image";
import { ProductReviews } from "@/components/product/ProductReviews";
import { getProductFn } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/reviews/$handle")({
  loader: async ({ params }) => {
    const product = await getProductFn({ data: { handle: params.handle } });
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.product.title} reviews — DawineStore` : "Reviews — DawineStore" },
      { name: "description", content: "Read verified customer reviews and share how this piece fits." },
    ],
  }),
  component: ReviewsPage,
});

function ReviewsPage() {
  const { product } = Route.useLoaderData();

  return (
    <div className="mx-auto w-full max-w-[900px] px-4 py-5">
      <div className="flex items-center gap-2">
        <Link
          to="/product/$handle"
          params={{ handle: product.handle }}
          className="inline-flex items-center gap-1 text-[12px] font-semibold text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" /> Back to product
        </Link>
      </div>

      <div className="mt-3 flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
        {product.image ? (
          <Image src={product.image} alt={product.title} fittingType="fill" className="h-16 w-14 rounded-xl object-cover" />
        ) : null}
        <div className="min-w-0">
          <p className="truncate text-[14px] font-bold">{product.title}</p>
          <p className="text-[11px] text-muted-foreground">Customer reviews</p>
        </div>
      </div>

      <ProductReviews handle={product.handle} title={product.title} full />
    </div>
  );
}