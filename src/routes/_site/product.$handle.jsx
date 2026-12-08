import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Heart, Loader2, Minus, Plus, ShieldCheck, Truck } from "lucide-react";
import { Image } from "@/components/ui/image";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductReviews } from "@/components/product/ProductReviews";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getProductFn, listProductsFn } from "@/lib/server-fns";
import { money, discountPercent } from "@/lib/format";
import { useCart } from "@/lib/cart-store";
import { useWishlist } from "@/lib/wishlist-store";

export const Route = createFileRoute("/_site/product/$handle")({
  loader: async ({ params }) => {
    const product = await getProductFn({ data: { handle: params.handle } });
    if (!product) throw notFound();
    const related = await listProductsFn({ data: { first: 6 } });
    return { product, related: related.products.filter((item) => item.handle !== product.handle).slice(0, 5) };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.product.title} — DawineStore` : "Product — DawineStore" },
      { name: "description", content: loaderData?.product?.description?.slice(0, 155) || "Shop DawineStore." },
    ],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { product, related } = Route.useLoaderData();
  const { add, busy } = useCart();
  const { has, toggle } = useWishlist();
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selected, setSelected] = useState(() => {
    const firstAvailable = product.variants.find((variant) => variant.available) ?? product.variants[0];
    return Object.fromEntries((firstAvailable?.options ?? []).map((option) => [option.name, option.value]));
  });

  const variant = useMemo(() => {
    return (
      product.variants.find((candidate) =>
        candidate.options.every((option) => selected[option.name] === option.value),
      ) ?? product.variants[0]
    );
  }, [product.variants, selected]);

  const off = discountPercent(variant?.price ?? product.price, variant?.compareAt ?? product.compareAt);
  const images = product.images.length ? product.images : product.image ? [{ url: product.image, alt: product.title }] : [];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-4">
      <nav className="mb-3 flex flex-wrap items-center gap-1 text-[11px] text-muted-foreground">
        <Link to="/" className="hover:text-foreground">
          Home
        </Link>
        <span>/</span>
        <Link to="/shop" search={product.type ? { type: product.type } : {}} className="hover:text-foreground">
          {product.type || "Shop"}
        </Link>
        <span>/</span>
        <span className="line-clamp-1 text-foreground">{product.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <div className="flex gap-3">
          <div className="hidden w-16 shrink-0 flex-col gap-2 sm:flex">
            {images.map((image, index) => (
              <button
                key={image.url}
                type="button"
                onClick={() => setActiveImage(index)}
                className={`aspect-[3/4] overflow-hidden rounded-lg border ${index === activeImage ? "border-foreground" : "border-border"}`}
              >
                <Image src={image.url} alt={image.alt} fittingType="fill" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
          <div className="min-w-0 flex-1 overflow-hidden rounded-xl bg-muted">
            {images[activeImage] ? (
              <Image
                src={images[activeImage].url}
                alt={images[activeImage].alt}
                fittingType="fill"
                className="aspect-[3/4] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[3/4] items-center justify-center text-[11px] uppercase tracking-widest text-muted-foreground">
                No image
              </div>
            )}
          </div>
          </div>

        </div>

        <div className="lg:sticky lg:top-[150px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <h1 className="text-[20px] font-bold leading-snug tracking-[-0.01em]">{product.title}</h1>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="price-tag text-[22px] font-bold">{money(variant?.price ?? product.price, product.currency)}</span>
            {off ? (
              <>
                <span className="text-[13px] text-muted-foreground line-through">
                  {money(variant?.compareAt ?? product.compareAt, product.currency)}
                </span>
                <span className="bg-price px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">{off}% off</span>
              </>
            ) : null}
          </div>

          {product.options.map((option) => (
            <div key={option.name} className="mt-4">
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.12em]">
                {option.name}: <span className="font-medium normal-case tracking-normal text-muted-foreground">{selected[option.name]}</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {option.values.map((value) => {
                  const active = selected[option.name] === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setSelected((current) => ({ ...current, [option.name]: value }))}
                      className={`min-w-10 border px-2.5 py-1.5 text-[11px] font-semibold uppercase transition-colors ${
                        active ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"
                      }`}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="mt-5 flex items-center gap-3">
            <div className="flex h-11 items-center border border-border">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="px-3">
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-8 text-center text-[13px] font-semibold">{quantity}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((value) => Math.min(20, value + 1))} className="px-3">
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => toggle(product)}
              aria-label="Save to wishlist"
              className="flex h-11 w-11 items-center justify-center border border-border hover:border-foreground"
            >
              <Heart className={`h-4 w-4 ${has(product.handle) ? "fill-price text-price" : ""}`} />
            </button>
          </div>

          <button
            type="button"
            disabled={busy || !variant?.available}
            onClick={() => add(variant?.id, quantity)}
            className="mt-3 flex h-12 w-full items-center justify-center bg-foreground text-[12px] font-bold uppercase tracking-[0.16em] text-background disabled:opacity-40"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : variant?.available ? "Add to bag" : "Sold out"}
          </button>

          <div className="mt-4 space-y-2 border-y border-border py-3 text-[11px] text-muted-foreground">
            <p className="flex items-center gap-2">
              <Truck className="h-3.5 w-3.5" /> Free US shipping over $75 · ships in 1–2 days
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5" /> Secure checkout by Shopify · 30-day returns
            </p>
          </div>

          <Accordion type="single" collapsible className="mt-1">
            <AccordionItem value="details">
              <AccordionTrigger className="text-[12px] font-bold uppercase tracking-[0.1em]">Product details</AccordionTrigger>
              <AccordionContent>
                <div
                  className="space-y-2 text-[12px] leading-relaxed text-muted-foreground [&_li]:ml-4 [&_li]:list-disc"
                  dangerouslySetInnerHTML={{ __html: product.descriptionHtml || `<p>${product.description || "No description yet."}</p>` }}
                />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="shipping">
              <AccordionTrigger className="text-[12px] font-bold uppercase tracking-[0.1em]">Shipping & returns</AccordionTrigger>
              <AccordionContent>
                <p className="text-[12px] leading-relaxed text-muted-foreground">
                  Orders ship from the US within 1–2 business days. Free standard shipping on orders over $75, flat rate
                  below. Returns accepted within 30 days of delivery — start a return from your order confirmation.
                </p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          <ProductReviews handle={product.handle} title={product.title} />
        </div>
      </div>

      {related.length ? (
        <section className="mt-12">
          <h2 className="mb-4 text-[13px] font-bold uppercase tracking-[0.2em]">You might also like</h2>
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} wishlisted={has(item.handle)} onWishlist={toggle} onAdd={(entry) => add(entry.variantId)} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}