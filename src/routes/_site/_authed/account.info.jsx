import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_site/_authed/account/info")({
  head: () => ({ meta: [{ title: "My info — DawineStore" }] }),
  component: MyInfoPage,
});

function MyInfoPage() {
  const { user, refresh } = useAuth();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setName(user?.full_name || "");
  }, [user?.full_name]);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await base44.auth.updateMe({ full_name: name.trim() });
      await refresh();
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AccountShell title="My Info">
      <section className="rounded-2xl rounded-2xl border border-border bg-card">
        <h2 className="border-b border-border px-4 py-3 text-[11px] font-bold uppercase tracking-[0.14em]">
          Contact details
        </h2>

        <form onSubmit={save} className="divide-y divide-border">
          <div className="flex flex-wrap items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Name</p>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Add your name"
                aria-label="Your name"
                className="mt-1 h-10 w-full max-w-sm border border-input px-2.5 text-[13px] outline-none focus:border-foreground"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="flex h-10 items-center gap-1.5 bg-foreground px-5 text-[10px] font-bold uppercase tracking-[0.14em] text-background disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : saved ? <Check className="h-3 w-3" /> : null}
              {saved ? "Saved" : "Save"}
            </button>
          </div>

          <div className="px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Email</p>
            <p className="mt-1 text-[13px]">{user?.email}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Your email is used to sign in and to send order updates.
            </p>
          </div>
        </form>
      </section>

      <section className="mt-4 rounded-2xl rounded-2xl border border-border bg-card p-4">
        <h2 className="text-[11px] font-bold uppercase tracking-[0.14em]">About you</h2>
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
          Birthday, gender and social handles are managed in your Shopify customer account, so they stay in one place
          with your orders.
        </p>
      </section>
    </AccountShell>
  );
}