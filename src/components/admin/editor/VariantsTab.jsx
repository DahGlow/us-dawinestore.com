import { useState } from "react";
import { Copy, Plus, Trash, Wand2 } from "lucide-react";
import { Field, TextInput } from "@/components/admin/editor/fields";

const ACTION = "rounded-lg border border-border p-1.5 text-muted-foreground transition-colors hover:text-foreground";

function splitList(value) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function VariantsTab({ draft, set }) {
  const variants = draft.variants || [];
  const [sizes, setSizes] = useState((draft.sizes || []).join(", "));
  const [colors, setColors] = useState((draft.colors || []).join(", "));

  const replace = (next) => set("variants", next);

  const generate = () => {
    const sizeList = splitList(sizes);
    const colorList = splitList(colors);
    set("sizes", sizeList);
    set("colors", colorList);

    const next = [];
    if (sizeList.length === 0 && colorList.length === 0) return;
    const colorAxis = colorList.length ? colorList : [""];
    const sizeAxis = sizeList.length ? sizeList : [""];
    sizeAxis.forEach((size) => {
      colorAxis.forEach((color) => {
        next.push({
          size,
          color,
          price: Number(draft.price) || 0,
          compare_at: draft.compare_at ?? null,
          sku: "",
        });
      });
    });
    replace(next);
  };

  const update = (index, key, value) =>
    replace(variants.map((variant, position) => (position === index ? { ...variant, [key]: value } : variant)));

  const duplicate = (index) =>
    replace([...variants.slice(0, index + 1), { ...variants[index] }, ...variants.slice(index + 1)]);

  return (
    <div>
      <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-3">
        <Field label="Sizes" hint="Comma separated, e.g. S, M, L">
          <TextInput value={sizes} onChange={(event) => setSizes(event.target.value)} />
        </Field>
        <Field label="Colors" hint="Comma separated">
          <TextInput value={colors} onChange={(event) => setColors(event.target.value)} />
        </Field>
        <div className="flex items-end">
          <button
            type="button"
            onClick={generate}
            className="inline-flex h-9 w-full items-center justify-center gap-1 rounded-lg bg-foreground px-3 text-[11px] font-bold uppercase tracking-[0.1em] text-background"
          >
            <Wand2 className="h-3.5 w-3.5" /> Generate
          </button>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[640px] text-left">
          <thead>
            <tr className="border-b border-border text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              <th className="px-3 py-2 font-bold">Size</th>
              <th className="px-3 py-2 font-bold">Color</th>
              <th className="px-3 py-2 font-bold">Price</th>
              <th className="px-3 py-2 font-bold">Compare at</th>
              <th className="px-3 py-2 font-bold">SKU</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {variants.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-[11px] text-muted-foreground">
                  No variants yet. Generate them from sizes and colors, or add a row.
                </td>
              </tr>
            ) : (
              variants.map((variant, index) => (
                <tr key={`${variant.size}-${variant.color}-${index}`} className="text-[11px]">
                  <td className="px-3 py-2">
                    <TextInput value={variant.size || ""} onChange={(event) => update(index, "size", event.target.value)} />
                  </td>
                  <td className="px-3 py-2">
                    <TextInput value={variant.color || ""} onChange={(event) => update(index, "color", event.target.value)} />
                  </td>
                  <td className="px-3 py-2">
                    <TextInput
                      type="number"
                      step="0.01"
                      value={variant.price ?? ""}
                      onChange={(event) => update(index, "price", Number(event.target.value))}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <TextInput
                      type="number"
                      step="0.01"
                      value={variant.compare_at ?? ""}
                      onChange={(event) => update(index, "compare_at", event.target.value === "" ? null : Number(event.target.value))}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <TextInput value={variant.sku || ""} onChange={(event) => update(index, "sku", event.target.value)} />
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center justify-end gap-1">
                      <button type="button" title="Duplicate" onClick={() => duplicate(index)} className={ACTION}>
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Remove"
                        onClick={() => replace(variants.filter((_, position) => position !== index))}
                        className={`${ACTION} hover:text-price`}
                      >
                        <Trash className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <button
        type="button"
        onClick={() =>
          replace([...variants, { size: "", color: "", price: Number(draft.price) || 0, compare_at: draft.compare_at ?? null, sku: "" }])
        }
        className="mt-3 inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-[11px] font-semibold hover:border-foreground/40"
      >
        <Plus className="h-3.5 w-3.5" /> Add variant
      </button>
    </div>
  );
}