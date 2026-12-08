import { useState } from "react";
import { ArrowDown, ArrowUp, ImageOff, Plus, Star, Trash2 } from "lucide-react";
import { Field, TextInput } from "@/components/admin/editor/fields";
import { Image } from "@/components/ui/image";

const ACTION = "rounded-lg border border-border p-1.5 text-muted-foreground transition-colors hover:text-foreground";

export function MediaTab({ draft, set }) {
  const images = draft.images || [];
  const [url, setUrl] = useState("");

  const replace = (next) => set("images", next);

  const add = () => {
    const value = url.trim();
    if (!value) return;
    if (images.includes(value)) {
      setUrl("");
      return;
    }
    replace([...images, value]);
    setUrl("");
  };

  const move = (index, offset) => {
    const next = [...images];
    const target = index + offset;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    replace(next);
  };

  return (
    <div>
      <div className="flex flex-wrap items-end gap-2">
        <Field label="Add image by URL" className="min-w-[240px] flex-1">
          <TextInput
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://…/image.avif"
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                add();
              }
            }}
          />
        </Field>
        <button
          type="button"
          onClick={add}
          className="inline-flex h-9 items-center gap-1 rounded-lg bg-foreground px-3 text-[11px] font-bold uppercase tracking-[0.1em] text-background"
        >
          <Plus className="h-3.5 w-3.5" /> Add
        </button>
      </div>

      {images.length === 0 ? (
        <div className="mt-4 flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border py-10 text-[11px] text-muted-foreground">
          <ImageOff className="h-5 w-5" />
          No images yet — add the highest-resolution source URLs.
        </div>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((src, index) => (
            <li key={`${src}-${index}`} className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className="relative aspect-square bg-muted">
                <Image src={src} alt={`Product image ${index + 1}`} className="h-full w-full object-cover" fittingType="fill" />
                {index === 0 ? (
                  <span className="absolute left-2 top-2 rounded-full bg-foreground px-2 py-0.5 text-[9px] font-bold uppercase text-background">
                    Main
                  </span>
                ) : null}
              </div>
              <div className="flex items-center justify-between gap-1 px-2 py-1.5">
                <p className="truncate text-[10px] text-muted-foreground">{src.split("/").pop()}</p>
                <div className="flex shrink-0 items-center gap-1">
                  {index !== 0 ? (
                    <button type="button" title="Set as main image" onClick={() => move(index, -index)} className={ACTION}>
                      <Star className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                  <button type="button" title="Move up" onClick={() => move(index, -1)} className={ACTION}>
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" title="Move down" onClick={() => move(index, 1)} className={ACTION}>
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Remove"
                    onClick={() => replace(images.filter((_, position) => position !== index))}
                    className={`${ACTION} hover:text-price`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-3 text-[10px] text-muted-foreground">
        Shopify receives these URLs as product media in this order. The first image becomes the featured image.
      </p>
    </div>
  );
}