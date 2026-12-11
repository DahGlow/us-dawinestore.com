import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { CURRENCIES, LOCALES, useI18n } from "@/lib/i18n";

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

function Options() {
  const { locale, setLocale, currency, setCurrency, t } = useI18n();

  return (
    <div className="space-y-5">
      <section>
        <h3 className="text-[11px] font-bold uppercase tracking-[0.12em]">{t("language")}</h3>
        <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {LOCALES.map((item) => {
            const active = item.code === locale;
            return (
              <li key={item.code}>
                <button
                  type="button"
                  onClick={() => setLocale(item.code)}
                  className={`flex w-full items-center gap-2 border px-3 py-2 text-left text-[12px] ${
                    active ? "border-foreground font-semibold" : "border-border"
                  }`}
                >
                  <span aria-hidden>{item.flag}</span>
                  <span className="flex-1">{item.label}</span>
                  {active ? <Check className="h-3.5 w-3.5" /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h3 className="text-[11px] font-bold uppercase tracking-[0.12em]">{t("currency")}</h3>
        <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {CURRENCIES.map((item) => {
            const active = item.code === currency;
            return (
              <li key={item.code}>
                <button
                  type="button"
                  onClick={() => setCurrency(item.code)}
                  className={`flex w-full items-center gap-2 border px-3 py-2 text-left text-[12px] ${
                    active ? "border-foreground font-semibold" : "border-border"
                  }`}
                >
                  <span className="w-10 font-mono text-[11px] text-muted-foreground">{item.code}</span>
                  <span className="flex-1">{item.label}</span>
                  {active ? <Check className="h-3.5 w-3.5" /> : null}
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-[10px] leading-relaxed text-muted-foreground">
          Prices are converted for display. Your order is charged in the store's currency at checkout.
        </p>
      </section>
    </div>
  );
}

// Desktop: a centered dialog. Mobile: a full bottom sheet.
export function LocaleModal({ open, onOpenChange }) {
  const { t } = useI18n();
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="bottom" className="max-h-[88vh] overflow-y-auto rounded-t-lg p-4">
          <SheetTitle className="text-[15px] font-bold">
            {t("language")} &amp; {t("currency")}
          </SheetTitle>
          <div className="mt-3 pb-6">
            <Options />
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogTitle className="text-[15px] font-bold">
          {t("language")} &amp; {t("currency")}
        </DialogTitle>
        <div className="mt-3">
          <Options />
        </div>
      </DialogContent>
    </Dialog>
  );
}