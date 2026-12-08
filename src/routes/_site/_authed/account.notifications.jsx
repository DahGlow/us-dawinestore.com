import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ChevronRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { AccountShell } from "@/components/account/AccountShell";
import { Image } from "@/components/ui/image";
import { BANNER_IMAGES } from "@/lib/nav-config";

export const Route = createFileRoute("/_site/_authed/account/notifications")({
  head: () => ({ meta: [{ title: "Notifications — DawineStore" }] }),
  component: NotificationsPage,
});

const INTERESTS = [
  { label: "Women's", image: BANNER_IMAGES.hotSellers },
  { label: "Women's Curve", image: BANNER_IMAGES.emeryRose },
  { label: "Men's", image: BANNER_IMAGES.romwe },
  { label: "Sports", image: BANNER_IMAGES.newArrivals },
  { label: "Kids", image: BANNER_IMAGES.holiday },
];

function NotificationsPage() {
  const [record, setRecord] = useState(null);
  const [phone, setPhone] = useState("");
  const [interests, setInterests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const page = await base44.entities.NotificationSetting.filter({}, { sort: "-created_date", limit: 1 });
      const existing = (page?.items ?? page ?? [])[0] || null;
      setRecord(existing);
      setPhone(existing?.phone || "");
      setInterests(existing?.interests || []);
      setLoading(false);
    })();
  }, []);

  const persist = async (patch) => {
    if (record) {
      const saved = await base44.entities.NotificationSetting.update(record.id, patch);
      setRecord(saved);
      return saved;
    }
    const created = await base44.entities.NotificationSetting.create({ ...patch, email_opt_in: true });
    setRecord(created);
    return created;
  };

  const signUpTexts = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await persist({ phone: phone.trim(), sms_opt_in: true, interests });
      toast.success("You're signed up for texts.");
    } catch (err) {
      toast.error(err?.message || "That phone number could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  const toggleInterest = async (label) => {
    const next = interests.includes(label) ? interests.filter((item) => item !== label) : [...interests, label];
    setInterests(next);
    try {
      await persist({ interests: next, phone: phone.trim(), sms_opt_in: record?.sms_opt_in || false });
    } catch (err) {
      toast.error(err?.message || "Could not save your interests.");
    }
  };

  return (
    <AccountShell title="Notifications">
      {loading ? (
        <p className="text-[12px] text-muted-foreground">Loading your preferences…</p>
      ) : (
        <>
          <section className="rounded-2xl border border-border bg-card p-4">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.14em]">Sign up for texts</h2>
            <form onSubmit={signUpTexts} className="mt-3">
              <input
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="Phone Number"
                aria-label="Phone number"
                required
                className="h-11 w-full border border-input bg-card px-3 text-[13px] outline-none focus:border-foreground"
              />
              <p className="mt-2 text-[10px] leading-relaxed text-muted-foreground">
                By signing up via text, you agree to receive recurring automated promotional and informational text
                messages from DawineStore at the number you provide, including cart reminders. Consent is not a
                condition of any purchase. Reply STOP to cancel. Message frequency varies. Message and data rates may
                apply.
              </p>
              <button
                type="submit"
                disabled={saving}
                className="mt-3 inline-flex h-11 items-center gap-2 bg-foreground px-6 text-[11px] font-bold uppercase tracking-[0.14em] text-background disabled:opacity-50"
              >
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                Sign Up for Texts
              </button>
            </form>
          </section>

          <section className="mt-4">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.14em]">Update your interests</h2>
            <p className="mt-1 text-[11px] text-muted-foreground">
              We'll send you updates about any of the areas you're interested in.
            </p>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {INTERESTS.map(({ label, image }) => {
                const active = interests.includes(label);
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => toggleInterest(label)}
                    aria-pressed={active}
                    className={`flex items-center gap-3 border p-2.5 text-left transition-colors ${
                      active ? "border-foreground bg-muted" : "border-border bg-card hover:border-foreground/40"
                    }`}
                  >
                    <span className="h-12 w-12 shrink-0 overflow-hidden bg-muted">
                      <Image src={image} alt="" fittingType="fill" className="h-full w-full object-cover" />
                    </span>
                    <span className="flex-1 text-[13px] font-medium">{label}</span>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                        active ? "border-foreground bg-foreground text-background" : "border-input"
                      }`}
                    >
                      {active ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>

            {interests.length ? (
              <div className="mt-3 space-y-1.5">
                {interests.map((label) => (
                  <Link
                    key={label}
                    to="/shop"
                    search={{ q: label }}
                    className="flex items-center justify-between rounded-2xl border border-border bg-card px-3 py-2 text-[11px] font-semibold"
                  >
                    See more {label} items
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                ))}
              </div>
            ) : null}
          </section>
        </>
      )}
    </AccountShell>
  );
}