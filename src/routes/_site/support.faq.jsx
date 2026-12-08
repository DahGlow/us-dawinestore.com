import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, ChevronRight, Search } from "lucide-react";
import { SupportShell } from "@/components/support/SupportShell";
import { Image } from "@/components/ui/image";
import { FAQ_CATEGORIES, FAQ_HERO_IMAGE } from "@/lib/faq-content";

const str = (value) => (typeof value === "string" && value ? value : undefined);

export const Route = createFileRoute("/_site/support/faq")({
  validateSearch: (search) => ({ q: str(search.q) }),
  head: () => ({
    meta: [
      { title: "FAQ — DawineStore" },
      { name: "description", content: "Answers about shipping, returns, payments, sizing and your DawineStore account." },
    ],
  }),
  component: FaqPage,
});

function FaqPage() {
  const { q } = Route.useSearch();
  const [query, setQuery] = useState(q || "");
  const [category, setCategory] = useState(0);
  const [open, setOpen] = useState(null);

  const term = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!term) return FAQ_CATEGORIES[category].questions;
    return FAQ_CATEGORIES.flatMap((group) => group.questions).filter((item) =>
      `${item.q} ${item.a}`.toLowerCase().includes(term),
    );
  }, [term, category]);

  return (
    <SupportShell active="/support/faq">
      <div className="relative overflow-hidden rounded-2xl border border-border">
        <Image src={FAQ_HERO_IMAGE} alt="" fittingType="fill" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-background/60" />
        <div className="relative px-5 py-10 text-center">
          <p className="text-[17px] font-black tracking-[-0.01em]">We&apos;re Here to Help!</p>
          <form
            onSubmit={(event) => event.preventDefault()}
            className="mx-auto mt-4 flex h-11 max-w-[560px] items-center gap-2 rounded-xl border border-border bg-background px-3"
          >
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Popular Searches: Refund, Return, Shipping"
              aria-label="Search the FAQ"
              className="min-w-0 flex-1 bg-transparent text-[12.5px] outline-none placeholder:text-muted-foreground"
            />
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground text-background">
              <Search className="h-4 w-4" />
            </span>
          </form>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-border bg-card p-2">
          {FAQ_CATEGORIES.map((group, index) => (
            <button
              key={group.title}
              type="button"
              onClick={() => {
                setCategory(index);
                setOpen(null);
                setQuery("");
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[12px] transition-colors ${
                !term && category === index
                  ? "bg-secondary font-bold text-foreground"
                  : "text-muted-foreground hover:bg-secondary/60"
              }`}
            >
              {group.title}
              {!term && category === index ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
            </button>
          ))}
        </aside>

        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          {results.length === 0 ? (
            <p className="px-5 py-10 text-center text-[12px] text-muted-foreground">
              No answer matched “{query}”. Try another word, or start a chat with our team.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {results.map((item, index) => {
                const key = item.q;
                const isOpen = open === key;
                return (
                  <li key={key} className={index % 2 === 1 ? "bg-secondary/40" : ""}>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : key)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-[12.5px] transition-colors hover:text-price"
                    >
                      <span className="flex-1">{item.q}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {isOpen ? (
                      <p className="px-4 pb-3.5 text-[11.5px] leading-relaxed text-muted-foreground">{item.a}</p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </SupportShell>
  );
}