import { Link } from "@tanstack/react-router";
import { Apple, MapPin, Smartphone } from "lucide-react";
import { EmailSubscribe, WhatsAppSubscribe } from "./FooterSubscribe";
import { FOOTER_COLUMNS, FOOTER_SOCIALS, PAYMENT_METHODS } from "@/lib/nav-config";

const LEGAL_LINKS = [
  "Privacy Center",
  "Privacy & Cookie Policy",
  "Manage Cookies",
  "Do Not Sell or Share My Personal Information",
  "Terms & Conditions",
  "Marketplace IP Rules",
  "IP Notice",
  "Accessibility",
  "Imprint",
  "Ad Choice",
];

export function FooterDesktop() {
  return (
    <div className="hidden border-t border-border bg-background text-foreground md:block">
      <div className="mx-auto max-w-[1440px] px-6 pb-6 pt-10">
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[1.05fr_1fr]">
          {/* Left: link columns, then the legal block anchored under them. */}
          <div className="flex flex-col justify-between">
            <div className="grid grid-cols-3 gap-6">
              {FOOTER_COLUMNS.map((column) => (
                <div key={column.title}>
                  <p className="text-[12px] font-bold uppercase tracking-[0.06em]">{column.title}</p>
                  <ul className="mt-3 space-y-2">
                    {column.links.map((item) => (
                      <li key={item.label}>
                        <Link
                          to={item.to}
                          search={item.search}
                          className="text-[12px] text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-10">
              <p className="text-[11px] text-muted-foreground">
                ©2009-{new Date().getFullYear()} DawineStore All Rights Reserved
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
                {LEGAL_LINKS.map((label) => (
                  <span key={label} className="flex items-center gap-2">
                    <Link to="/account/help" className="hover:text-foreground">
                      {label}
                    </Link>
                    <span className="text-border">|</span>
                  </span>
                ))}
              </div>
              <p className="mt-2 flex items-center gap-1 text-[11px] font-semibold">
                <MapPin className="h-3.5 w-3.5" /> United States
              </p>
            </div>
          </div>

          {/* Right: socials, app, signup, accept. */}
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-[12px] font-bold uppercase tracking-[0.06em]">Find us on</p>
                <div className="mt-2 flex items-center gap-3">
                  {FOOTER_SOCIALS.map((social) => (
                    <a key={social.label} href={social.href} target="_blank" rel="noreferrer" aria-label={social.label}>
                      <img src={social.src} alt={social.label} className="h-5 w-5 object-contain" />
                    </a>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[12px] font-bold uppercase tracking-[0.06em]">Download our app to save more!</p>
                <div className="mt-2 flex items-center gap-4 text-muted-foreground">
                  <Apple className="h-5 w-5" />
                  <Smartphone className="h-5 w-5" />
                </div>
              </div>
            </div>

            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.06em]">Sign up for DawineStore style news</p>
              <div className="mt-2 space-y-2">
                <EmailSubscribe />
                <WhatsAppSubscribe />
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                By clicking the SUBSCRIBE button, you are agreeing to our{" "}
                <Link to="/account/help" className="underline">
                  Privacy &amp; Cookie Policy
                </Link>
                . If you want to unsubscribe the marketing email, please proceed to our{" "}
                <Link to="/account/help" className="underline">
                  privacy center
                </Link>
                .
              </p>
            </div>

            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.06em]">We accept</p>
              <div className="mt-2 flex max-w-[520px] flex-wrap items-center gap-1.5">
                {PAYMENT_METHODS.map((method) => (
                  <img
                    key={method.label}
                    src={method.src}
                    alt={method.label}
                    className="h-6 w-auto rounded-[2px] object-contain"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}