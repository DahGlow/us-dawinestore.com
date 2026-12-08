import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Minus, Plus } from "lucide-react";

// Mobile footer: each section collapses into a black accordion row.
export function FooterAccordion({ columns }) {
  const [open, setOpen] = useState(columns[0]?.title || "");

  return (
    <div className="mt-8 border-t border-background/20 md:hidden">
      {columns.map((column) => {
        const expanded = open === column.title;
        return (
          <div key={column.title} className="border-b border-background/20">
            <button
              type="button"
              onClick={() => setOpen(expanded ? "" : column.title)}
              aria-expanded={expanded}
              className="flex w-full items-center justify-between py-4 text-left text-[13px] font-bold uppercase tracking-[0.12em]"
            >
              {column.title}
              {expanded ? <Minus className="h-4 w-4" strokeWidth={1.6} /> : <Plus className="h-4 w-4" strokeWidth={1.6} />}
            </button>
            {expanded ? (
              <ul className="space-y-3 pb-5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} search={link.search} className="text-[13px] text-background/75 transition-colors hover:text-background">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}