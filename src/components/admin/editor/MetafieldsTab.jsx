import { Plus, Trash2 } from "lucide-react";
import { Field, Select, TextInput } from "@/components/admin/editor/fields";

const TYPES = [
  "single_line_text_field",
  "multi_line_text_field",
  "number_integer",
  "number_decimal",
  "boolean",
  "date",
  "date_time",
  "json",
  "url",
  "color",
  "weight",
  "dimension",
  "volume",
];

export function MetafieldsTab({ draft, set }) {
  const metafields = draft.metafields || [];

  const update = (index, key, value) =>
    set(
      "metafields",
      metafields.map((field, position) => (position === index ? { ...field, [key]: value } : field)),
    );

  const remove = (index) => set("metafields", metafields.filter((_, position) => position !== index));

  const add = () =>
    set("metafields", [...metafields, { namespace: "custom", key: "", type: TYPES[0], value: "" }]);

  return (
    <div>
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Metafields are written to Shopify with the product. Shopify validates each value against its type; a rejected value
        comes back as an error after the import.
      </p>

      {metafields.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-border py-8 text-center text-[11px] text-muted-foreground">
          No metafields on this product.
        </p>
      ) : (
        <div className="mt-3 space-y-3">
          {metafields.map((field, index) => (
            <div key={index} className="rounded-2xl border border-border p-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Namespace">
                  <TextInput
                    value={field.namespace || ""}
                    onChange={(event) => update(index, "namespace", event.target.value)}
                  />
                </Field>
                <Field label="Key">
                  <TextInput value={field.key || ""} onChange={(event) => update(index, "key", event.target.value)} />
                </Field>
                <Field label="Type">
                  <Select value={field.type || TYPES[0]} onChange={(event) => update(index, "type", event.target.value)}>
                    {TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <div className="mt-3 flex items-end gap-2">
                <Field label="Value" className="flex-1">
                  <TextInput
                    value={field.value ?? ""}
                    onChange={(event) => update(index, "value", event.target.value)}
                  />
                </Field>
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-[11px] font-semibold text-muted-foreground hover:text-price"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={add}
        className="mt-3 inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-[11px] font-semibold hover:border-foreground/40"
      >
        <Plus className="h-3.5 w-3.5" /> Add metafield
      </button>
    </div>
  );
}