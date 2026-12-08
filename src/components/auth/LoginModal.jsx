import { useEffect, useState } from "react";
import { Loader2, Apple, Facebook, ArrowLeft } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { GoogleIcon } from "@/components/auth/GoogleIcon";
import { base44 } from "@/api/base44Client";
import { continueMfa, loginWithMfa, loginWithSocial } from "@/lib/authMfa";
import { useAuth } from "@/lib/AuthContext";
import { useStoreUi } from "@/lib/store-ui";

function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return mobile;
}

function SocialButtons() {
  const buttons = [
    { id: "google", label: "Google", Icon: GoogleIcon },
    { id: "apple", label: "Apple", Icon: Apple },
    { id: "facebook", label: "Facebook", Icon: Facebook },
  ];

  return (
    <div className="space-y-2">
      {buttons.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => loginWithSocial(id, window.location.href)}
          className="flex h-11 w-full items-center justify-center gap-2 border border-border text-[12px] font-semibold transition-colors hover:bg-muted"
        >
          <Icon className="h-4 w-4" />
          Continue with {label}
        </button>
      ))}
    </div>
  );
}

function LoginFlow({ onClose }) {
  const { refresh } = useAuth();
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const submitEmail = (event) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setStep("password");
  };

  const submitPassword = async (event) => {
    event.preventDefault();
    if (password.length < 6) {
      setError("Your password is at least 6 characters.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await loginWithMfa(email.trim(), password);
      if (result?.mfa_required) {
        await continueMfa(result, window.location.href);
        return;
      }
      await refresh();
      onClose();
    } catch {
      try {
        await base44.auth.register({ email: email.trim(), password });
        setStep("code");
        setNotice(`We emailed a 6-digit code to ${email.trim()}`);
      } catch {
        setError("That password doesn't match this email. Try again.");
      }
    } finally {
      setBusy(false);
    }
  };

  const submitCode = async (value) => {
    if (value.length !== 6) return;
    setBusy(true);
    setError("");
    try {
      const result = await base44.auth.verifyOtp({ email: email.trim(), otpCode: value });
      if (result?.access_token) base44.auth.setToken(result.access_token);
      await refresh();
      onClose();
    } catch {
      setError("That code didn't work. Check your email and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="px-5 py-5">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">DawineStore</p>
      <h2 className="mt-1 text-[19px] font-black tracking-[-0.02em]">Log in / Sign up</h2>

      {step === "email" ? (
        <form onSubmit={submitEmail} className="mt-4 space-y-3">
          <p className="text-[12px] text-muted-foreground">Enter your email to continue. New here? Your account is created in one step.</p>
          <input
            type="email"
            autoFocus
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email address"
            aria-label="Email address"
            className="h-11 w-full border border-input px-3 text-[13px] outline-none focus:border-foreground"
          />
          {error ? <p className="text-[12px] text-price">{error}</p> : null}
          <button
            type="submit"
            className="h-11 w-full bg-foreground text-[12px] font-bold uppercase tracking-[0.14em] text-background"
          >
            Continue
          </button>
        </form>
      ) : null}

      {step === "password" ? (
        <form onSubmit={submitPassword} className="mt-4 space-y-3">
          <button
            type="button"
            onClick={() => {
              setStep("email");
              setError("");
            }}
            className="inline-flex items-center gap-1 text-[11px] text-muted-foreground"
          >
            <ArrowLeft className="h-3 w-3" /> {email}
          </button>
          <input
            type="password"
            autoFocus
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            aria-label="Password"
            className="h-11 w-full border border-input px-3 text-[13px] outline-none focus:border-foreground"
          />
          {error ? <p className="text-[12px] text-price">{error}</p> : null}
          <button
            type="submit"
            disabled={busy}
            className="flex h-11 w-full items-center justify-center bg-foreground text-[12px] font-bold uppercase tracking-[0.14em] text-background disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Log in"}
          </button>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            No account yet? We create it automatically with this password.
          </p>
        </form>
      ) : null}

      {step === "code" ? (
        <div className="mt-4 space-y-3">
          <p className="text-[12px] text-muted-foreground">{notice}</p>
          <InputOTP maxLength={6} value={code} onChange={(value) => { setCode(value); submitCode(value); }}>
            <InputOTPGroup className="gap-1.5">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <InputOTPSlot key={index} index={index} className="h-11 w-10 border" />
              ))}
            </InputOTPGroup>
          </InputOTP>
          {error ? <p className="text-[12px] text-price">{error}</p> : null}
          {busy ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : null}
        </div>
      ) : null}

      <div className="my-4 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">or</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <SocialButtons />

      <p className="mt-4 text-[10px] leading-relaxed text-muted-foreground">
        By continuing you agree to our Terms & Conditions and Privacy Policy.
      </p>
    </div>
  );
}

export function LoginModal() {
  const { loginOpen, setLoginOpen } = useStoreUi();
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <Drawer open={loginOpen} onOpenChange={setLoginOpen}>
        <DrawerContent className="max-h-[92vh] rounded-t-xl">
          <DrawerTitle className="sr-only">Log in to DawineStore</DrawerTitle>
          <div className="overflow-y-auto">{loginOpen ? <LoginFlow onClose={() => setLoginOpen(false)} /> : null}</div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={loginOpen} onOpenChange={setLoginOpen}>
      <DialogContent className="w-full max-w-[860px] gap-0 overflow-hidden rounded-3xl p-0">
        <DialogTitle className="sr-only">Log in to DawineStore</DialogTitle>
        <div className="grid md:grid-cols-[300px_1fr]">
          <aside className="hidden flex-col justify-between bg-foreground p-8 text-background md:flex">
            <div>
              <p className="text-[22px] font-black leading-none tracking-[-0.03em]">
                DAWINE<span className="text-price">STORE</span>
              </p>
              <p className="mt-4 text-[12px] leading-relaxed text-background/70">
                Log in to track orders, keep your wishlist in sync and check out faster.
              </p>
              <ul className="mt-8 space-y-3 text-[12px] text-background/85">
                <li>Early access to new drops</li>
                <li>Saved addresses and sizes</li>
                <li>Order updates by email</li>
              </ul>
            </div>
            <p className="text-[10px] leading-relaxed text-background/45">Free US shipping over $75 · 30-day returns</p>
          </aside>
          <div className="min-w-0 px-1 py-1 sm:px-3 sm:py-2">
            {loginOpen ? <LoginFlow onClose={() => setLoginOpen(false)} /> : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}