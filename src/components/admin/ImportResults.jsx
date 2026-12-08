import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, ExternalLink, Loader2, Pencil, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Image } from "@/components/ui/image";
import { money } from "@/lib/format";
import { discardImportProductFn, exportToShopifyFn, updateImportProductFn } from "@/lib/import-review";

const STATUS_STYLE = {
  pending: "bg-muted text-foreground/70",
  fetched: "bg-amber-100 text-amber-900",
  ready: "bg-amber-100 text-amber-900",
  imported: "bg-emerald-100 text-emerald-800",
  failed: "bg-red-100 text-red-800",
  skipped: "bg-muted text-muted-foreground",
};

function csvFrom(products) {
  const rows = [["Handle", "Title", "Price", "Compare at", "Vendor", "Type", "Tags", "Source URL"]];
  products.forEach((product) => {
    rows.push([
      product.handle || "",
      product.title || "",
      product.price ?? "",
      product.compare_at ?? "",
      product.vendor || "",
      product.product_type || "",
      (product.tags || []).join(", "),
      product.source_url || "",
    ]);
  });
  return rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
}

function Field({ label, value, onChange }) {
  return (
    <label className="block">
      <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 h-8 w-full border border-border px-2 text-[12px] outline-none focus:border-foreground"
      />
    </label>
  );
}

export function ImportResults({ products = [], onChanged }) {
  const [selected, setSelected] = useState([]);
  const [editing, setEditing] = useState("");
  const [draft, setDraft] = useState({});
  const [busy, setBusy] = useState(false);

  const save = useServerFn(updateImportProductFn);
  const discard = useServerFn(discardImportProductFn);
  const exportProducts = useServerFn(exportToShopifyFn);

  const exportable = useMemo(
    () => products.filter((product) => product.status === "fetched" || product.status === "ready"),
    [products],
  );

  const toggle = (id) =>
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  const startEdit = (product) => {
    setEditing(product.id);
    setDraft({
      title: product.title || "",
      price: String(product.price ?? ""),
      compare_at: product.compare_at ? String(product.compare_at) : "",
      handle: product.handle || "",
      vendor: product.vendor || "",
      product_type: product.product_type || "",
      tags: (product.tags || []).join(", "),
    });
  };

  const commitEdit = async () => {
    try {
      await save({
        data: {
          id: editing,
          patch: {
            title: draft.title,
            price: Number(draft.price) || 0,
            compare_at: draft.compare_at || null,
            handle: draft.handle,
            vendor: draft.vendor,
            product_type: draft.product_type,
            seo_title: String(draft.title || "").slice(0, 70),
            tags: String(draft.tags || "")
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean),
          },
        },
      });
      setEditing("");
      await onChanged?.();
      toast.success("Product saved.");
    } catch (error) {
      toast.error(error?.message || "Could not save that product.");
    }
  };

  const runExport = async () => {
    const ids = (selected.length ? selected : exportable.map((product) => product.id)).slice(0, 50);
    if (!ids.length) {
      toast.error("Nothing ready to export yet.");
      return;
    }
    setBusy(true);
    try {
      const result = await exportProducts({ data: { product_ids: ids } });
      const list = result?.results || [];
      const ok = list.filter((item) => item.ok).length;
      const failed = list.filter((item) => !item.ok);
      if (ok) toast.success(`${ok} product${ok === 1 ? "" : "s"} created in Shopify.`);
      if (failed.length) toast.error(`${failed.length} failed — ${failed[0].message}`);
      setSelected([]);
      await onChanged?.();
    } catch (error) {
      toast.error(error?.message || "Shopify import failed.");
    } finally {
      setBusy(false);
    }
  };

  const removeProduct = async (id) => {
    try {
      await discard({ data: { id } });
      await onChanged?.();
    } catch (error) {
      toast.error(error?.message || "Could not discard that product.");
    }
  };

  if (!products.length) {
    return (
      <div className="border border-border bg-card px-4 py-10 text-center">
        <p className="text-[12px] text-muted-foreground">No products scraped yet. Start an import above.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelected(selected.length === exportable.length ? [] : exportable.map((p) => p.id))}
          className="border border-border px-2.5 py-1.5 text-[11px] font-semibold"
        >
          {selected.length && selected.length === exportable.length ? "Clear select" : "Select all"}
        </button>
        <button
          type="button"
          onClick={runExport}
          disabled={busy}
          className="inline-flex items-center gap-1.5 bg-foreground px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-background disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          Export to Shopify
        </button>
        <span className="text-[11px] text-muted-foreground">
          {exportable.length} ready · {selected.length} selected
        </span>
      </div>

      <ul className="space-y-2">
        {products.map((product) => (
          <li key={product.id} className="border border-border bg-card p-3">
            <div className="flex gap-3">
              <input
                type="checkbox"
                checked={selected.includes(product.id)}
                onChange={() => toggle(product.id)}
                aria-label={`Select ${product.title || "product"}`}
                className="mt-1 h-4 w-4"
              />
              <span className="h-16 w-14 shrink-0 overflow-hidden bg-muted">
                {product.images?.[0] ? (
                  <Image src={product.images[0]} alt={product.title || ""} fittingType="fill" className="h-full w-full object-cover" />
                ) : null}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold">{product.title || "Untitled"}</p>
                <p className="text-[11px] text-muted-foreground">
                  {money(product.price, product.currency)} · {product.source_store || "source"}
                  {product.sizes?.length ? ` · ${product.sizes.length} sizes` : ""}
                </p>
                <a
                  href={product.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-[10px] underline underline-offset-2"
                >
                  Source URL <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <span className={`h-fit px-2 py-0.5 text-[10px] font-bold uppercase ${STATUS_STYLE[product.status] || ""}`}>
                {product.status}
              </span>
              <div className="flex gap-1">
                <Link
                  to="/admin/import/product/$productId"
                  params={{ productId: product.id }}
                  aria-label="Open product editor"
                  title="Open product editor"
                  className="p-1"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <button type="button" onClick={() => startEdit(product)} aria-label="Edit product" className="p-1">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeProduct(product.id)}
                  aria-label="Discard product"
                  className="p-1 text-muted-foreground hover:text-price"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {product.error ? <p className="mt-2 text-[11px] text-price">{product.error}</p> : null}

            {editing === product.id ? (
              <div className="mt-3 grid gap-2 border-t border-border pt-3 sm:grid-cols-2">
                <Field label="Title" value={draft.title} onChange={(value) => setDraft((d) => ({ ...d, title: value }))} />
                <Field label="Price" value={draft.price} onChange={(value) => setDraft((d) => ({ ...d, price: value }))} />
                <Field
                  label="Compare at"
                  value={draft.compare_at}
                  onChange={(value) => setDraft((d) => ({ ...d, compare_at: value }))}
                />
                <Field label="Handle" value={draft.handle} onChange={(value) => setDraft((d) => ({ ...d, handle: value }))} />
                <Field label="Vendor" value={draft.vendor} onChange={(value) => setDraft((d) => ({ ...d, vendor: value }))} />
                <Field
                  label="Product type"
                  value={draft.product_type}
                  onChange={(value) => setDraft((d) => ({ ...d, product_type: value }))}
                />
                <Field label="Tags" value={draft.tags} onChange={(value) => setDraft((d) => ({ ...d, tags: value }))} />
                <div className="flex items-end gap-2">
                  <button
                    type="button"
                    onClick={commitEdit}
                    className="bg-foreground px-4 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-background"
                  >
                    Save
                  </button>
                  <button type="button" onClick={() => setEditing("")} className="border border-border px-4 py-2 text-[11px]">
                    Cancel
                  </button>
                </div>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}