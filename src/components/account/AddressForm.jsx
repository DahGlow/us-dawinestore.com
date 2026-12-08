import { ChevronLeft, Loader2, X } from "lucide-react";
import { COUNTRIES, US_STATES } from "@/lib/address-options";

const inputClass =
  "h-11 w-full border border-input bg-card px-3 text-[13px] outline-none focus:border-foreground";
const labelClass = "mb-1 block text-[11px] text-muted-foreground";

export function AddressForm({ value, onChange, onSubmit, onCancel, saving, error, mobile = false }) {
  const set = (field) => (event) => {
    const next = event.target.type === "checkbox" ? event.target.checked : event.target.value;
    onChange({ ...value, [field]: next });
  };
  const isUS = value.country === "United States";

  return (
    <form onSubmit={onSubmit} className={mobile ? "" : "flex max-h-[88vh] flex-col"}>
      <div
        className={
          mobile
            ? "flex items-center gap-1.5"
            : "flex items-center justify-between border-b border-border px-5 py-4"
        }
      >
        {mobile ? (
          <button type="button" onClick={onCancel} aria-label="Back" className="-ml-1.5">
            <ChevronLeft className="h-5 w-5" />
          </button>
        ) : null}
        <h2 className="flex-1 text-[15px] font-black uppercase tracking-[0.06em]">
          {value.id ? "Edit address" : "Add new address"}
        </h2>
        {mobile ? null : (
          <button type="button" onClick={onCancel} aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className={mobile ? "mt-5 space-y-3" : "space-y-3 overflow-y-auto px-5 py-4"}>
        <div>
          <label className={labelClass} htmlFor="addr-country">
            Country/region
          </label>
          <select id="addr-country" value={value.country} onChange={set("country")} className={inputClass}>
            {COUNTRIES.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="addr-first">
              First name
            </label>
            <input id="addr-first" value={value.first_name} onChange={set("first_name")} className={inputClass} required />
          </div>
          <div>
            <label className={labelClass} htmlFor="addr-last">
              Last name
            </label>
            <input id="addr-last" value={value.last_name} onChange={set("last_name")} className={inputClass} required />
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="addr-company">
            Company
          </label>
          <input id="addr-company" value={value.company} onChange={set("company")} className={inputClass} />
        </div>

        <div>
          <label className={labelClass} htmlFor="addr-line1">
            Address
          </label>
          <input id="addr-line1" value={value.address1} onChange={set("address1")} className={inputClass} required />
        </div>

        <div>
          <label className={labelClass} htmlFor="addr-line2">
            Apartment, suite, etc
          </label>
          <input id="addr-line2" value={value.address2} onChange={set("address2")} className={inputClass} />
        </div>

        <div>
          <label className={labelClass} htmlFor="addr-city">
            City
          </label>
          <input id="addr-city" value={value.city} onChange={set("city")} className={inputClass} required />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="addr-state">
              State
            </label>
            {isUS ? (
              <select id="addr-state" value={value.state} onChange={set("state")} className={inputClass}>
                <option value="">Select state</option>
                {US_STATES.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            ) : (
              <input id="addr-state" value={value.state} onChange={set("state")} className={inputClass} />
            )}
          </div>
          <div>
            <label className={labelClass} htmlFor="addr-zip">
              ZIP code
            </label>
            <input id="addr-zip" value={value.zip} onChange={set("zip")} className={inputClass} required />
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="addr-phone">
            Phone
          </label>
          <input id="addr-phone" type="tel" value={value.phone} onChange={set("phone")} className={inputClass} required />
        </div>

        <label className="flex items-center gap-2 pt-1 text-[12px]">
          <input
            type="checkbox"
            checked={Boolean(value.is_default)}
            onChange={set("is_default")}
            className="h-4 w-4 accent-foreground"
          />
          Set as default address
        </label>

        {error ? <p className="text-[11px] text-price">{error}</p> : null}
      </div>

      <div className={mobile ? "mt-5 flex gap-2" : "flex gap-2 border-t border-border px-5 py-4"}>
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="h-11 flex-1 border border-border bg-card text-[12px] font-bold uppercase tracking-[0.12em] disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 bg-foreground text-[12px] font-bold uppercase tracking-[0.12em] text-background disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
          Save
        </button>
      </div>
    </form>
  );
}