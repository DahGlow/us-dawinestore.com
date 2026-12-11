import { useState } from "react";
import { Loader2, Check } from "lucide-react";
import { subscribeFn } from "@/lib/server-fns";
import { COUNTRY_CODES } from "@/lib/country-codes";

function SubmitButton({ state, label }) {
  return (
    <button
      type="submit"
      disabled={state === "saving"}
      className="flex w-[124px] shrink-0 items-center justify-center gap-1.5 bg-foreground text-[12px] font-bold uppercase tracking-[0.04em] text-background transition-opacity hover:opacity-90 disabled:opacity-60"
    >
      {state === "saving" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
      {state === "done" ? (
        <>
          <Check className="h-3.5 w-3.5" /> Joined
        </>
      ) : (
        label
      )}
    </button>
  );
}

export function EmailSubscribe() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle");

  const submit = async (event) => {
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
    <form onSubmit={submit}>
      <div className="flex h-10 w-full border border-foreground/70">
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Your Email Address"
          aria-label="Your email address"
          className="min-w-0 flex-1 bg-transparent px-3 text-[12px] outline-none placeholder:text-muted-foreground"
        />
        <SubmitButton state={state} label="Subscribe" />
      </div>
      {state === "error" ? <p className="mt-1.5 text-[11px] text-price">That email didn't go through. Try again.</p> : null}
    </form>
  );
}

export function WhatsAppSubscribe() {
  const [dial, setDial] = useState("+1");
  const [phone, setPhone] = useState("");
  const [state, setState] = useState("idle");

  const submit = async (event) => {
    event.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 6) {
      setState("error");
      return;
    }
    setState("saving");
    try {
      await subscribeFn({ data: { phone: digits, country_code: dial } });
      setPhone("");
      setState("done");
    } catch {
      setState("error");
    }
  };

  return (
    <form onSubmit={submit}>
      <div className="flex h-10 w-full border border-foreground/70">
        <select
          value={dial}
          onChange={(event) => setDial(event.target.value)}
          aria-label="Country dialling code"
          className="w-[104px] shrink-0 border-r border-foreground/70 bg-transparent px-2 text-[12px] outline-none"
        >
          {COUNTRY_CODES.map((item) => (
            <option key={item.code} value={item.dial}>
              {item.code} {item.dial}
            </option>
          ))}
        </select>
        <input
          type="tel"
          required
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="WhatsApp Account"
          aria-label="WhatsApp number"
          className="min-w-0 flex-1 bg-transparent px-3 text-[12px] outline-none placeholder:text-muted-foreground"
        />
        <SubmitButton state={state} label="Subscribe" />
      </div>
      {state === "error" ? (
        <p className="mt-1.5 text-[11px] text-price">Enter a valid WhatsApp number with its country code.</p>
      ) : null}
    </form>
  );
}