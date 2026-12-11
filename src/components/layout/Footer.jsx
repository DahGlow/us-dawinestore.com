import { useState } from "react";
import { Loader2, Check } from "lucide-react";
import { subscribeFn } from "@/lib/server-fns";
import { FooterAccordion } from "./FooterAccordion";
import { FooterDesktop } from "./FooterDesktop";
import { FOOTER_COLUMNS } from "@/lib/nav-config";

// Mobile footer: dark surface with the email signup and collapsible link groups.
export function Footer() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle");

  const subscribe = async (event) => {
    event.preventDefault();
    setState("saving");
    try {
      await subscribeFn({ data: { email: email.trim() } });
      setEmail("");
      setState("done");
    } catch {
      setState("error");
    }
  };

  return (
    <footer className="mt-14">
      <div className="bg-foreground text-background md:hidden">
        <div className="px-4 py-10">
          <p className="text-[15px] font-bold uppercase tracking-[0.08em]">Sign up for discounts + updates</p>
          <p className="mt-2 max-w-xs text-[12px] leading-relaxed text-background/60">
            Be first to shop new drops, restocks and members-only pricing.
          </p>
          <form onSubmit={subscribe} className="mt-4 flex h-11 items-center border border-background/25">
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
              {state === "saving" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              {state === "done" ? <Check className="h-3.5 w-3.5" /> : null}
              {state === "done" ? "Joined" : "Join"}
            </button>
          </form>
          {state === "error" ? <p className="mt-2 text-[11px] text-price">That email didn't go through. Try again.</p> : null}

          <FooterAccordion columns={FOOTER_COLUMNS} />

          <div className="mt-6 border-t border-background/15 pt-5 text-[11px] text-background/55">
            <p>© {new Date().getFullYear()} DawineStore. All rights reserved.</p>
            <p className="mt-1">Checkout secured by Shopify</p>
          </div>
        </div>
      </div>

      <FooterDesktop />
    </footer>
  );
}