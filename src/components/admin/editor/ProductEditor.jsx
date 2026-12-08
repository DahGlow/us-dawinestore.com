import { useMemo, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { AlertTriangle, CheckCircle2, Loader2, Save, ShieldCheck, Upload } from "lucide-react";
import { importProductToShopifyFn, saveImportProductFn, validateImportProductFn } from "@/lib/product-editor-fns";
import { DetailsTab } from "@/components/admin/editor/DetailsTab";
import { MediaTab } from "@/components/admin/editor/MediaTab";
import { VariantsTab } from "@/components/admin/editor/VariantsTab";
import { MetafieldsTab } from "@/components/admin/editor/MetafieldsTab";
import { ShopifyTab } from "@/components/admin/editor/ShopifyTab";

const TABS = [
  { key: "details", label: "Product details" },
  { key: "media", label: "Images & media" },
  { key: "variants", label: "Variants" },
  { key: "metafields", label: "Metafields" },
  { key: "shopify", label: "Shopify" },
];

const ACTION =
  "inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-[11px] font-bold uppercase tracking-[0.1em] transition-colors hover:border-foreground/40 disabled:opacity-40";

function draftFrom(product) {
  return {
    title: product.title || "",
    description: product.description || "",
    handle: product.handle || "",
    sku: product.sku || "",
    vendor: product.vendor || "",
    product_type: product.product_type || "",
    category: product.category || "",
    price: product.price ?? 0,
    compare_at: product.compare_at ?? null,
    seo_title: product.seo_title || "",
    seo_description: product.seo_description || "",
    tags: product.tags || [],
    images: product.images || [],
    sizes: product.sizes || [],
    colors: product.colors || [],
    variants: product.variants || [],
    metafields: product.metafields || [],
  };
}

export function ProductEditor({ product, job }) {
  const router = useRouter();
  const [tab, setTab] = useState("details");
  const [draft, setDraft] = useState(() => draftFrom(product));
  const [busy, setBusy] = useState("");
  const [check, setCheck] = useState(null);

  const save = useServerFn(saveImportProductFn);
  const validate = useServerFn(validateImportProductFn);
  const importToShopify = useServerFn(importProductToShopifyFn);

  const original = useMemo(() => draftFrom(product), [product]);
  const dirty = JSON.stringify(draft) !== JSON.stringify(original);

  const set = (key, value) => setDraft((current) => ({ ...current, [key]: value }));

  const persist = async () => {
    setBusy("save");
    try {
      const patch = {
        ...draft,
        price: Number(draft.price) || 0,
        compare_at: draft.compare_at === null || draft.compare_at === "" ? null : Number(draft.compare_at),
        seo_title: String(draft.seo_title || "").slice(0, 70),
        seo_description: String(draft.seo_description || "").slice(0, 320),
      };
      if (patch.compare_at === null) delete patch.compare_at;
      await save({ data: { id: product.id, patch } });
      await router.invalidate();
      toast.success("Product saved.");
      return true;
    } catch (error) {
      toast.error(error?.message || "Could not save the product.");
      return false;
    } finally {
      setBusy("");
    }
  };

  const runValidate = async () => {
    setBusy("validate");
    try {
      const result = await validate({ data: { id: product.id } });
      setCheck(result);
      if (result.valid) toast.success("Product is ready for Shopify.");
      else toast.error(result.errors[0]);
    } catch (error) {
      toast.error(error?.message || "Could not validate the product.");
    } finally {
      setBusy("");
    }
  };

  const pushToShopify = async () => {
    setBusy("import");
    try {
      const saved = await persist();
      if (!saved) return;
      const result = await importToShopify({ data: { id: product.id } });
      setCheck(null);
      await router.invalidate();
      toast.success(product.shopify_id ? "Shopify product updated." : "Product imported to Shopify.");
      if (result?.result?.warnings?.length) toast.warning(result.result.warnings[0]);
    } catch (error) {
      toast.error(error?.message || "Shopify import failed.");
    } finally {
      setBusy("");
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            {job ? `${job.method} import` : "Imported product"}
          </p>
          <h1 className="truncate text-[20px] font-black tracking-[-0.02em]">{product.title || "Untitled product"}</h1>
          <p className="truncate text-[11px] text-muted-foreground">{product.source_url}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={persist} disabled={busy === "save"} className={ACTION}>
            {busy === "save" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save draft
          </button>
          <button type="button" onClick={runValidate} disabled={busy === "validate"} className={ACTION}>
            {busy === "validate" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}
            Validate
          </button>
          <button
            type="button"
            onClick={pushToShopify}
            disabled={busy === "import"}
            className="inline-flex items-center gap-1.5 rounded-lg bg-foreground px-3 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-background disabled:opacity-40"
          >
            {busy === "import" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            {product.shopify_id ? "Update Shopify" : "Import to Shopify"}
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1 rounded-full border border-border bg-card p-1">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
              tab === item.key ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
        {dirty ? <span className="ml-auto pr-2 text-[10px] font-semibold text-amber-500">Unsaved changes</span> : null}
      </div>

      {check ? (
        <div className="mt-3 rounded-2xl border border-border bg-card p-3 text-[11px]">
          {check.errors.length ? (
            <ul className="space-y-1 text-price">
              {check.errors.map((message) => (
                <li key={message} className="flex items-start gap-1.5">
                  <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" /> {message}
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-1.5 text-emerald-500">
              <CheckCircle2 className="h-3 w-3" /> Ready for Shopify.
            </p>
          )}
          {check.warnings.length ? (
            <ul className="mt-2 space-y-1 text-amber-500">
              {check.warnings.map((message) => (
                <li key={message}>· {message}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <div className="mt-3 rounded-2xl border border-border bg-card p-4">
        {tab === "details" ? <DetailsTab draft={draft} set={set} /> : null}
        {tab === "media" ? <MediaTab draft={draft} set={set} /> : null}
        {tab === "variants" ? <VariantsTab draft={draft} set={set} /> : null}
        {tab === "metafields" ? <MetafieldsTab draft={draft} set={set} /> : null}
        {tab === "shopify" ? <ShopifyTab product={product} draft={draft} /> : null}
      </div>
    </div>
  );
}