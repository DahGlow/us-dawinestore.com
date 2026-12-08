import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Instagram, Facebook, Youtube, Music2, Ghost, Pin, Loader2, Check } from "lucide-react";
import { subscribeFn } from "@/lib/server-fns";
import { FooterAccordion } from "./FooterAccordion";

const COLUMNS = [
  {
    title: "Help",
    links: [
      { label: "Help Center", to: "/account" },
      { label: "Track Order", to: "/account" },
      { label: "Shipping Info", to: "/account" },
      { label: "Returns & Exchanges", to: "/account" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About DawineStore", to: "/shop" },
      { label: "New In", to: "/shop", search: { sort: "new" } },
      { label: "Sale", to: "/shop", search: { sale: "1" } },
      { label: "All Products", to: "/shop" },
    ],
  },
  {
    title: "Quick Links",
    links: [
      { label: "Wishlist", to: "/wishlist" },
      { label: "My Bag", to: "/cart" },
      { label: "My Account", to: "/account" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms of Service", to: "/account/help" },
      { label: "Privacy Policy", to: "/account/help" },
      { label: "Shipping Policy", to: "/account/help" },
      { label: "Returns Policy", to: "/account/help" },
    ],
  },
];

const SOCIALS = [
  { label: "Instagram", Icon: Instagram, href: "https://instagram.com" },
  { label: "TikTok", Icon: Music2, href: "https://tiktok.com" },
  { label: "YouTube", Icon: Youtube, href: "https://youtube.com" },
  { label: "Snapchat", Icon: Ghost, href: "https://snapchat.com" },
  { label: "Facebook", Icon: Facebook, href: "https://facebook.com" },
  { label: "Pinterest", Icon: Pin, href: "https://pinterest.com" },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle");

  const subscribe = async (event) => {
    event.preventDefault();
    setState("saving");
    try {
      await subscribeFn({ data: { email } });
      setEmail("");
      setState("done");
    } catch {
      setState("error");
    }
  };

  return (
    <footer className="mt-14 bg-foreground text-background">
      <div className="mx-auto max-w-[1440px] px-4 py-12">
        <div className="grid gap-10 md:grid-cols-[1.2fr_repeat(4,minmax(0,1fr))]">
          <div>
            <p className="text-[15px] font-bold uppercase tracking-[0.08em]">Sign up for discounts + updates</p>
            <p className="mt-2 max-w-xs text-[12px] leading-relaxed text-background/60">
              Be first to shop new drops, restocks and members-only pricing.
            </p>
            <form onSubmit={subscribe} className="mt-4 flex h-11 max-w-sm items-center border border-background/25">
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Email address"
                aria-label="Email address"
                className="h-full min-w-0 flex-1 bg-transparent px-3 text-[13px] text-background outline-none placeholder:text-background/45"
              />
              <button
                type="submit"
                disabled={state === "saving"}
                className="flex h-full items-center gap-1 bg-background px-4 text-[12px] font-bold uppercase text-foreground disabled:opacity-70"
              >
                {state === "saving" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : state === "done" ? <Check className="h-3.5 w-3.5" /> : null}
                {state === "done" ? "Joined" : "Join"}
              </button>
            </form>
            {state === "error" ? <p className="mt-2 text-[11px] text-price">That email didn't go through. Try again.</p> : null}
            <div className="mt-5 flex gap-3">
              {SOCIALS.map(({ label, Icon, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-8 w-8 items-center justify-center border border-background/25 transition-colors hover:bg-background hover:text-foreground"
                >
                  <Icon className="h-4 w-4" strokeWidth={1.7} />
                </a>
              ))}
            </div>
          </div>

          <div className="hidden md:contents">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-background/50">{column.title}</p>
                <ul className="space-y-2">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        search={link.search}
                        className="text-[13px] text-background/75 transition-colors hover:text-background"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <FooterAccordion columns={COLUMNS} />

        <div className="mt-10 flex flex-col gap-3 border-t border-background/15 pt-5 text-[11px] text-background/55 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} DawineStore. All rights reserved.</p>
          <p>Checkout secured by Shopify · Prices in USD</p>
        </div>
      </div>
    </footer>
  );
}