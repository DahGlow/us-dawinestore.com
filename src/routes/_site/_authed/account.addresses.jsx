import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Plus } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { AccountShell } from "@/components/account/AccountShell";
import { AddressForm } from "@/components/account/AddressForm";
import { EMPTY_ADDRESS, formatAddress } from "@/lib/address-options";

export const Route = createFileRoute("/_site/_authed/account/addresses")({
  head: () => ({ meta: [{ title: "My addresses — DawineStore" }] }),
  component: AddressesPage,
});

function AddressesPage() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(EMPTY_ADDRESS);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    const page = await base44.entities.Address.filter({}, { sort: "-created_date", limit: 50 });
    setAddresses(page?.items ?? page ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setDraft({ ...EMPTY_ADDRESS, is_default: addresses.length === 0 });
    setError("");
    setOpen(true);
  };

  const openEdit = (address) => {
    setDraft(address);
    setError("");
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setError("");
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const { id, created_by_id, created_date, updated_date, ...payload } = draft;
      const saved = id
        ? await base44.entities.Address.update(id, payload)
        : await base44.entities.Address.create(payload);

      if (payload.is_default) {
        const others = addresses.filter((item) => item.id !== saved.id && item.is_default);
        for (const other of others) {
          await base44.entities.Address.update(other.id, { is_default: false });
        }
      }

      await load();
      toast.success(id ? "Address updated." : "Address saved.");
      setOpen(false);
    } catch (err) {
      setError(err?.message || "That address could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  const makeDefault = async (address) => {
    try {
      const others = addresses.filter((item) => item.id !== address.id && item.is_default);
      for (const other of others) {
        await base44.entities.Address.update(other.id, { is_default: false });
      }
      await base44.entities.Address.update(address.id, { is_default: true });
      await load();
      toast.success("Default address updated.");
    } catch (err) {
      toast.error(err?.message || "Could not update the default address.");
    }
  };

  const remove = async (address) => {
    if (!window.confirm("Remove this address?")) return;
    try {
      await base44.entities.Address.delete(address.id);
      await load();
      toast.success("Address removed.");
    } catch (err) {
      toast.error(err?.message || "Could not remove the address.");
    }
  };

  return (
    <AccountShell title="My Addresses" subtitle="Edit, remove or set default address.">
      <div className={open ? "hidden lg:block" : "block"}>
        {loading ? (
          <p className="text-[12px] text-muted-foreground">Loading your addresses…</p>
        ) : addresses.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card px-4 py-8 text-center">
            <MapPin className="mx-auto h-6 w-6 text-muted-foreground" strokeWidth={1.5} />
            <p className="mt-2 text-[12px] font-medium">No saved addresses yet</p>
            <p className="mt-1 text-[11px] text-muted-foreground">Add one to speed up checkout.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {addresses.map((address) => (
              <li key={address.id} className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[13px] font-semibold">
                        {address.first_name} {address.last_name}
                      </p>
                      {address.is_default ? (
                        <span className="bg-foreground px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-background">
                          Default
                        </span>
                      ) : null}
                    </div>
                    {formatAddress(address).map((line) => (
                      <p key={line} className="text-[12px] leading-relaxed text-foreground/80">
                        {line}
                      </p>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => openEdit(address)}
                    className="text-[11px] underline underline-offset-2"
                  >
                    Edit
                  </button>
                </div>
                <div className="mt-2.5 flex items-center gap-4 pl-7 text-[11px]">
                  {!address.is_default ? (
                    <button type="button" onClick={() => makeDefault(address)} className="underline underline-offset-2">
                      Set as default
                    </button>
                  ) : null}
                  <button type="button" onClick={() => remove(address)} className="text-muted-foreground underline underline-offset-2">
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          onClick={openNew}
          className="mt-4 inline-flex h-11 items-center gap-2 bg-foreground px-6 text-[11px] font-bold uppercase tracking-[0.14em] text-background"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Address
        </button>
      </div>

      {/* Mobile: the form is its own full page */}
      {open ? (
        <div className="lg:hidden">
          <AddressForm
            mobile
            value={draft}
            onChange={setDraft}
            onSubmit={save}
            onCancel={close}
            saving={saving}
            error={error}
          />
        </div>
      ) : null}

      {/* Desktop: modal */}
      {open ? (
        <div className="fixed inset-0 z-50 hidden items-center justify-center bg-foreground/40 p-4 lg:flex">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card">
            <AddressForm
              value={draft}
              onChange={setDraft}
              onSubmit={save}
              onCancel={close}
              saving={saving}
              error={error}
            />
          </div>
        </div>
      ) : null}
    </AccountShell>
  );
}