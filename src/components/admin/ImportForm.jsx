import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";

const TABS = [
  { id: "store", label: "Import by store" },
  { id: "collection", label: "Import by collection" },
  { id: "product", label: "Single & bulk product" },
];

const COUNTS = [10, 25, 50, 100, 250, 500];

export function ImportForm({ onSubmit, busy = false }) {
  const [tab, setTab] = useState("store");
  const [mode, setMode] = useState("single");
  const [storeUrl, setStoreUrl] = useState("");
  const [collectionUrl, setCollectionUrl] = useState("");
  const [singleUrl, setSingleUrl] = useState("");
  const [bulkUrls, setBulkUrls] = useState("");
  const [count, setCount] = useState(25);
  const [error, setError] = useState("");

  const submit = () => {
    setError("");
    if (tab === "product" && mode === "bulk") {
      const urls = bulkUrls
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
      if (urls.length < 5) {
        setError("Paste at least 5 product URLs, one per line.");
        return;
      }
      onSubmit({ method: "bulk", sourceUrl: urls[0], urls, count: urls.length });
      return;
    }
    const sourceUrl = tab === "store" ? storeUrl : tab === "collection" ? collectionUrl : singleUrl;
    if (!sourceUrl.trim()) {
      setError("Enter a URL first.");
      return;
    }
    onSubmit({ method: tab, sourceUrl: sourceUrl.trim(), urls: [], count });
  };

  return (
    <section className="border border-border bg-card">
      <div className="flex flex-wrap gap-1 border-b border-border p-2">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] ${
              tab === item.id ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="space-y-3 p-4">
        {tab === "product" ? (
          <>
            <div className="flex gap-1.5">
              {[
                { id: "single", label: "Single product" },
                { id: "bulk", label: "Bulk URLs" },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setMode(option.id)}
                  className={`border px-3 py-1.5 text-[11px] ${
                    mode === option.id ? "border-foreground font-semibold" : "border-border text-muted-foreground"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {mode === "single" ? (
              <input
                value={singleUrl}
                onChange={(event) => setSingleUrl(event.target.value)}
                placeholder="https://store.com/products/dress or …/…-p-511839410.html"
                className="h-10 w-full border border-input px-3 text-[12px] outline-none focus:border-foreground"
              />
            ) : (
              <textarea
                value={bulkUrls}
                onChange={(event) => setBulkUrls(event.target.value)}
                rows={6}
                placeholder={"One product URL per line (5 minimum)\nhttps://store.com/…-p-511839410.html\nhttps://store.com/products/tee"}
                className="w-full border border-input p-3 text-[12px] outline-none focus:border-foreground"
              />
            )}
          </>
        ) : (
          <>
            <input
              value={tab === "store" ? storeUrl : collectionUrl}
              onChange={(event) =>
                tab === "store" ? setStoreUrl(event.target.value) : setCollectionUrl(event.target.value)
              }
              placeholder={tab === "store" ? "https://another-store.com" : "https://another-store.com/collections/dresses"}
              className="h-10 w-full border border-input px-3 text-[12px] outline-none focus:border-foreground"
            />
            <p className="text-[11px] text-muted-foreground">
              {tab === "store"
                ? "Firecrawl maps the store and queues its product pages."
                : "Paste a collection URL; its product pages are queued."}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-muted-foreground">Products</span>
              <select
                value={count}
                onChange={(event) => setCount(Number(event.target.value))}
                aria-label="How many products"
                className="h-8 border border-border px-2 text-[11px]"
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
                className="h-8 w-20 border border-input px-2 text-[11px] outline-none"
              />
            </div>
          </>
        )}

        {error ? <p className="text-[11px] text-price">{error}</p> : null}

        <button
          type="button"
          onClick={submit}
          disabled={busy}
          className="inline-flex items-center gap-2 bg-foreground px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-background disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
          Start scraping
        </button>
      </div>
    </section>
  );
}