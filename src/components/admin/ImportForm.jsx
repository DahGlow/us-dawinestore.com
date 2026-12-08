import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";

const COUNTS = [10, 25, 50, 100, 250, 500];

const COPY = {
  bulk: {
    placeholder: "https://store.com/products/dress or …/…-p-511839410.html",
    listPlaceholder:
      "One product URL per line (5 minimum)\nhttps://store.com/…-p-511839410.html\nhttps://store.com/products/tee",
    hint: "Paste 5–500 product URLs, one per line. HTML product links are supported.",
    action: "Queue products",
  },
  store: {
    placeholder: "https://another-store.com",
    hint: "Firecrawl maps the store and queues its product pages, 10–500 at a time.",
    action: "Discover products",
  },
  collection: {
    placeholder: "https://another-store.com/collections/dresses",
    listPlaceholder: "https://another-store.com/collections/dresses\nhttps://another-store.com/collections/tees",
    hint: "Paste one or more collection URLs, one per line, then choose how many products to queue.",
    action: "Queue collection",
  },
};

const inputClass =
  "h-10 w-full rounded-xl border border-input bg-transparent px-3 text-[12px] outline-none transition-colors focus:border-foreground";

export function ImportForm({ mode = "store", onSubmit, busy = false }) {
  const copy = COPY[mode] || COPY.store;
  const [scope, setScope] = useState("bulk");
  const [storeUrl, setStoreUrl] = useState("");
  const [collectionUrl, setCollectionUrl] = useState("");
  const [singleUrl, setSingleUrl] = useState("");
  const [bulkUrls, setBulkUrls] = useState("");
  const [count, setCount] = useState(25);
  const [error, setError] = useState("");

  const submit = () => {
    setError("");

    if (mode === "bulk") {
      if (scope === "bulk") {
        const urls = bulkUrls
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);
        if (urls.length < 5) {
          setError("Paste at least 5 product URLs, one per line.");
          return;
        }
        if (urls.length > 500) {
          setError("500 URLs is the maximum for one import.");
          return;
        }
        onSubmit({ method: "bulk", sourceUrl: urls[0], urls, count: urls.length });
        return;
      }
      if (!singleUrl.trim()) {
        setError("Enter a product URL.");
        return;
      }
      onSubmit({ method: "product", sourceUrl: singleUrl.trim(), urls: [], count: 1 });
      return;
    }

    if (mode === "collection") {
      const urls = collectionUrl
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
      if (!urls.length) {
        setError("Enter a collection URL first.");
        return;
      }
      onSubmit({ method: "collection", sourceUrl: urls[0], urls, count });
      return;
    }

    if (!storeUrl.trim()) {
      setError("Enter the store URL first.");
      return;
    }
    onSubmit({ method: "store", sourceUrl: storeUrl.trim(), urls: [], count });
  };

  const showCount = mode !== "bulk";

  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <div className="space-y-3">
        {mode === "bulk" ? (
          <>
            <div className="flex gap-1.5">
              {[
                { id: "single", label: "Single product" },
                { id: "bulk", label: "Bulk URLs" },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setScope(option.id)}
                  className={`rounded-lg px-3 py-1.5 text-[11px] transition-colors ${
                    scope === option.id
                      ? "bg-secondary font-semibold text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            {scope === "single" ? (
              <input
                value={singleUrl}
                onChange={(event) => setSingleUrl(event.target.value)}
                placeholder={copy.placeholder}
                className={inputClass}
              />
            ) : (
              <textarea
                value={bulkUrls}
                onChange={(event) => setBulkUrls(event.target.value)}
                rows={7}
                placeholder={copy.listPlaceholder}
                className="w-full rounded-xl border border-input bg-transparent p-3 text-[12px] outline-none transition-colors focus:border-foreground"
              />
            )}
          </>
        ) : null}

        {mode === "store" ? (
          <input
            value={storeUrl}
            onChange={(event) => setStoreUrl(event.target.value)}
            placeholder={copy.placeholder}
            className={inputClass}
          />
        ) : null}

        {mode === "collection" ? (
          <textarea
            value={collectionUrl}
            onChange={(event) => setCollectionUrl(event.target.value)}
            rows={3}
            placeholder={copy.listPlaceholder}
            className="w-full rounded-xl border border-input bg-transparent p-3 text-[12px] outline-none transition-colors focus:border-foreground"
          />
        ) : null}

        {showCount ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-muted-foreground">Products</span>
            <select
              value={count}
              onChange={(event) => setCount(Number(event.target.value))}
              aria-label="How many products"
              className="h-8 rounded-lg border border-border bg-transparent px-2 text-[11px]"
            >
              {COUNTS.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={10}
              max={500}
              value={count}
              onChange={(event) => setCount(Math.max(10, Math.min(500, Number(event.target.value) || 10)))}
              aria-label="Custom quantity"
              className="h-8 w-20 rounded-lg border border-input bg-transparent px-2 text-[11px] outline-none"
            />
          </div>
        ) : null}

        <p className="text-[11px] text-muted-foreground">{copy.hint}</p>

        {error ? <p className="text-[11px] text-price">{error}</p> : null}

        <button
          type="button"
          onClick={submit}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-foreground px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-background transition-transform hover:scale-[1.01] disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
          {copy.action}
        </button>
      </div>
    </section>
  );
}