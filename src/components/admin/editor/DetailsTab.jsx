import { Field, TextArea, TextInput } from "@/components/admin/editor/fields";

export function DetailsTab({ draft, set }) {
  const tags = (draft.tags || []).join(", ");

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Field label="Title" className="lg:col-span-2">
        <TextInput value={draft.title || ""} onChange={(event) => set("title", event.target.value)} />
      </Field>

      <Field label="Description" className="lg:col-span-2">
        <TextArea value={draft.description || ""} onChange={(event) => set("description", event.target.value)} rows={7} />
      </Field>

      <Field label="Handle" hint="Shopify handle — keep the dawinestore- prefix.">
        <TextInput value={draft.handle || ""} onChange={(event) => set("handle", event.target.value)} />
      </Field>

      <Field label="SKU">
        <TextInput value={draft.sku || ""} onChange={(event) => set("sku", event.target.value)} />
      </Field>

      <Field label="Price">
        <TextInput
          type="number"
          step="0.01"
          value={draft.price ?? ""}
          onChange={(event) => set("price", Number(event.target.value))}
        />
      </Field>

      <Field label="Compare at price">
        <TextInput
          type="number"
          step="0.01"
          value={draft.compare_at ?? ""}
          onChange={(event) => set("compare_at", event.target.value === "" ? null : Number(event.target.value))}
        />
      </Field>

      <Field label="Vendor">
        <TextInput value={draft.vendor || ""} onChange={(event) => set("vendor", event.target.value)} />
      </Field>

      <Field label="Product type">
        <TextInput value={draft.product_type || ""} onChange={(event) => set("product_type", event.target.value)} />
      </Field>

      <Field label="Category">
        <TextInput value={draft.category || ""} onChange={(event) => set("category", event.target.value)} />
      </Field>

      <Field label="SEO title" hint={`${(draft.seo_title || "").length}/70 characters`}>
        <TextInput value={draft.seo_title || ""} onChange={(event) => set("seo_title", event.target.value)} />
      </Field>

      <Field label="SEO description" hint={`${(draft.seo_description || "").length}/320 characters`}>
        <TextArea
          rows={3}
          value={draft.seo_description || ""}
          onChange={(event) => set("seo_description", event.target.value)}
        />
      </Field>

      <Field label="Tags" hint="Comma separated." className="lg:col-span-2">
        <TextInput
          value={tags}
          onChange={(event) =>
            set(
              "tags",
              event.target.value
                .split(",")
                .map((tag) => tag.trim())
                .filter(Boolean),
            )
          }
        />
      </Field>

      <Field label="SEO title" hint="Up to 70 characters.">
        <TextInput value={draft.seo_title || ""} onChange={(event) => set("seo_title", event.target.value)} />
      </Field>

      <Field label="SEO description" hint="Up to 320 characters.">
        <TextArea
          rows={3}
          value={draft.seo_description || ""}
          onChange={(event) => set("seo_description", event.target.value)}
        />
      </Field>

      <Field label="Original source URL" hint="Preserved exactly as scraped — never overwritten.">
        <TextInput value={draft.source_url || ""} readOnly className="opacity-70" />
      </Field>

      <Field label="Shopify URL" hint={draft.shopify_url ? undefined : "Appears after the product is imported."}>
        {draft.shopify_url ? (
          <a
            href={draft.shopify_url}
            target="_blank"
            rel="noreferrer"
            className="block truncate rounded-lg border border-border px-2.5 py-2 text-[12px] text-sky-400 hover:underline"
          >
            {draft.shopify_url}
          </a>
        ) : (
          <p className="rounded-lg border border-dashed border-border px-2.5 py-2 text-[12px] text-muted-foreground">
            Not in Shopify yet
          </p>
        )}
      </Field>
    </div>
  );
}