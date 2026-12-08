import { Link } from "@tanstack/react-router";

const TABS = [
  { label: "Customer Service", to: "/support" },
  { label: "Service Records", to: "/support/records" },
  { label: "FAQ", to: "/support/faq" },
];

export function SupportShell({ active, children }) {
  return (
    <div className="min-h-[70vh] bg-secondary/50">
      <div className="border-b border-border bg-background">
        <div className="mx-auto flex h-14 max-w-[1100px] items-center gap-5 px-4">
          <Link to="/support" className="text-[12px] font-black uppercase tracking-[0.18em]">
            Dawine <span className="font-medium tracking-[0.14em] text-muted-foreground">Support</span>
          </Link>
          <nav className="ml-auto flex items-center gap-4 overflow-x-auto no-scrollbar" aria-label="Support sections">
            {TABS.map((tab) => (
              <Link
                key={tab.to}
                to={tab.to}
                className={`relative whitespace-nowrap py-4 text-[12px] transition-colors ${
                  active === tab.to ? "font-bold text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
                {active === tab.to ? <span className="absolute inset-x-0 bottom-0 h-[2px] bg-foreground" /> : null}
              </Link>
            ))}
          </nav>
        </div>
      </div>
      <div className="mx-auto max-w-[1100px] px-4 py-6">{children}</div>
    </div>
  );
}