import { Link } from "@tanstack/react-router";
import { Bot } from "lucide-react";
import { ChatProductCard } from "./ChatProductCard";

export function ChatMessage({ message }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-secondary px-3.5 py-2.5 text-[12.5px] leading-relaxed text-foreground">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
        <Bot className="h-4 w-4" strokeWidth={1.8} />
      </span>
      <div className="min-w-0 max-w-[88%]">
        <div className="whitespace-pre-line rounded-2xl rounded-tl-md border border-border bg-card px-3.5 py-2.5 text-[12.5px] leading-relaxed text-foreground">
          {message.content}
        </div>

        {message.products?.length ? (
          <div className="mt-2 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {message.products.map((product) => (
              <ChatProductCard key={product.handle} product={product} />
            ))}
          </div>
        ) : null}

        {message.collections?.length ? (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {message.collections.map((collection) => (
              <Link
                key={collection.handle}
                to="/collections/$handle"
                params={{ handle: collection.handle }}
                className="rounded-full border border-border bg-card px-3 py-1 text-[11px] font-semibold transition-colors hover:border-foreground/40"
              >
                {collection.title}
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}