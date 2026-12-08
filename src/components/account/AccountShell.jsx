import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { AccountSidebar } from "@/components/account/AccountSidebar";

// Shared frame for every account page: sidebar on desktop, a compact back
// header on mobile where each section is its own full page.
export function AccountShell({ title, subtitle, children, back = true }) {
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-5 lg:flex-row lg:py-6">
      <AccountSidebar />

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          {back ? (
            <Link to="/account" aria-label="Back to account" className="-ml-1.5 lg:hidden">
              <ChevronLeft className="h-5 w-5" />
            </Link>
          ) : null}
          <h1 className="text-[20px] font-black uppercase tracking-[-0.01em] lg:text-[22px]">{title}</h1>
        </div>
        {subtitle ? <p className="mt-1 text-[12px] text-muted-foreground">{subtitle}</p> : null}

        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}