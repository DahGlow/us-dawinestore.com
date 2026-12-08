import { createFileRoute } from "@tanstack/react-router";
import { CreditCard } from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";

export const Route = createFileRoute("/_site/_authed/account/gift-cards")({
  head: () => ({ meta: [{ title: "Gift cards — DawineStore" }] }),
  component: GiftCardsPage,
});

function GiftCardsPage() {
  return (
    <AccountShell title="Gift Cards">
      <div className="flex flex-col items-center rounded-2xl rounded-2xl border border-border bg-card px-4 py-14 text-center">
        <CreditCard className="h-7 w-7 text-muted-foreground" strokeWidth={1.5} />
        <p className="mt-3 max-w-xs text-[12px] leading-relaxed text-muted-foreground">
          You don't have any gift cards associated with your account email.
        </p>
      </div>
    </AccountShell>
  );
}