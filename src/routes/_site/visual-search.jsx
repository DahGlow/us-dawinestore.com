import { useRef, useState } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { Camera, ChevronLeft, Loader2, RefreshCw } from "lucide-react";
import { Image } from "@/components/ui/image";
import { base44 } from "@/api/base44Client";
import { listProductsFn, visualSearchFn } from "@/lib/server-fns";
import { money } from "@/lib/format";

export const Route = createFileRoute("/_site/visual-search")({
  loader: () => listProductsFn({ data: { first: 9 } }),
  head: () => ({ meta: [{ title: "Visual search — DawineStore" }] }),
  component: VisualSearchPage,
});

function VisualSearchPage() {
  const { products } = Route.useLoaderData();
  const router = useRouter();
  const inputRef = useRef(null);
  const [phase, setPhase] = useState("idle");
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const run = async (file) => {
    if (!file) return;
    setError("");
    setPhase("scanning");
    setPreview(URL.createObjectURL(file));
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      const match = await visualSearchFn({ data: { fileUrl: file_url } });
      setResult(match);
      setPhase("done");
    } catch {
      setError("We couldn't read that photo. Try a clearer one.");
      setPhase("idle");
    }
  };

  const reset = () => {
    setResult(null);
    setPreview("");
    setPhase("idle");
  };

  return (
    <div className="min-h-screen bg-background pb-24 md:hidden">
      <div className="flex h-12 items-center px-3">
        <button type="button" onClick={() => router.history.back()} aria-label="Back">
          <ChevronLeft className="h-6 w-6" strokeWidth={1.8} />
        </button>
      </div>

      <div className="px-5 text-center">
        <h1 className="text-[20px] font-black tracking-[0.02em]">VISUAL SEARCH</h1>
        <p className="mt-2 text-[12px] text-muted-foreground">
          Take a photo or upload an image to find similar items.
        </p>
      </div>

      {phase === "idle" ? (
        <>
          <div className="px-5 pt-8">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex h-12 w-full items-center justify-center gap-2 bg-foreground text-[14px] font-bold text-background"
            >
              <Camera className="h-5 w-5" /> PHOTO / IMAGE
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(event) => run(event.target.files?.[0])}
            />
            {error ? <p className="mt-3 text-center text-[11px] text-price">{error}</p> : null}
          </div>

          <p className="mt-16 text-center text-[12px] text-muted-foreground">
            Don't have a photo? Try one from our gallery.
          </p>
          <div className="mt-3 grid grid-cols-3 gap-1.5 px-4">
            {products.slice(0, 3).map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={async () => {
                  try {
                    const response = await fetch(product.image);
                    const blob = await response.blob();
                    run(new File([blob], "gallery.jpg", { type: blob.type || "image/jpeg" }));
                  } catch {
                    setError("That sample could not load. Upload your own photo.");
                  }
                }}
                className="block overflow-hidden bg-muted"
              >
                <Image
                  src={product.image}
                  alt={product.title}
                  fittingType="fill"
                  className="aspect-[3/4] w-full object-cover"
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mx-auto mt-4 flex items-center gap-1.5 text-[12px] text-muted-foreground"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Change batch
          </button>
        </>
      ) : null}

      {phase !== "idle" ? (
        <div className="px-4 pt-5">
          <div className="relative mx-auto w-40 overflow-hidden rounded-lg bg-black">
            {preview ? <img src={preview} alt="Your photo" className="h-52 w-full object-cover opacity-80" /> : null}
            {phase === "scanning" ? <span className="scanline absolute inset-x-0 h-0.5 bg-emerald-400 shadow-[0_0_12px_2px_rgba(52,211,153,0.9)]" /> : null}
            {phase === "scanning" ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/40">
                <Loader2 className="h-6 w-6 animate-spin text-emerald-300" />
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-300">Scanning</p>
              </div>
            ) : null}
          </div>

          {phase === "done" && result ? (
            <>
              <p className="mt-4 text-center text-[12px] text-muted-foreground">
                {result.products.length} matches for “{result.keywords}”
              </p>
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {result.products.map((product) => (
                  <Link key={product.id} to="/product/$handle" params={{ handle: product.handle }} className="block min-w-0">
                    <span className="block overflow-hidden rounded-md bg-muted">
                      <Image
                        src={product.image}
                        alt={product.title}
                        fittingType="fill"
                        className="aspect-[3/4] w-full object-cover"
                      />
                    </span>
                    <span className="mt-1 block truncate text-[11px] font-bold text-price">
                      {money(product.price, product.currency)}
                    </span>
                  </Link>
                ))}
              </div>
              {result.products.length === 0 ? (
                <p className="py-10 text-center text-[12px] text-muted-foreground">
                  No similar products yet. Try another photo.
                </p>
              ) : null}
              <button
                type="button"
                onClick={reset}
                className="mx-auto mt-5 flex items-center gap-1.5 text-[12px] font-semibold"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Scan another photo
              </button>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}