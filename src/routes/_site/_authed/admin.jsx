import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { ArrowUpRight, ShieldAlert } from "lucide-react";
import { ADMIN_LINKS } from "@/components/account/AccountSidebar";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/_authed/admin")({
  head: () => ({ meta: [{ title: "Admin — DawineStore" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const { user } = Route.useRouteContext();
  const { pathname } = useLocation();

  if (user?.role !== "admin") {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-24 text-center">
        <ShieldAlert className="h-8 w-8 text-muted-foreground" strokeWidth={1.5} />
        <h1 className="text-[18px] font-bold">Admin access only</h1>
        <p className="text-[12px] text-muted-foreground">
          This workspace belongs to the store owner. Ask an administrator to grant your account access.
        </p>
        <Link to="/" className="mt-2 border border-foreground px-5 py-2 text-[11px] font-bold uppercase tracking-[0.12em]">
          Back to store
        </Link>
      </div>
    );
  }

  return (
    <div className="admin-shell dark flex min-h-screen flex-col bg-background text-foreground transition-colors lg:h-screen lg:flex-row lg:overflow-hidden">
      <aside className="flex w-full shrink-0 flex-col border-r border-border bg-card lg:h-screen lg:w-[236px] lg:overflow-y-auto no-scrollbar">
        <div className="border-b border-border px-4 py-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">DawineStore</p>
          <p className="text-[14px] font-black tracking-[-0.01em]">Operations</p>
        </div>
        <nav className="flex-1 p-2">
          {ADMIN_LINKS.map(({ label, to, Icon }) => {
            const active = to === "/admin" ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);
            return (
              <Link
                key={label}
                to={to}
                className={cn(
                  "mb-0.5 flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] transition-colors",
                  active
                    ? "bg-secondary font-semibold text-foreground"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" strokeWidth={1.7} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-border p-3">
          <Link to="/" className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground">
            Open storefront <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </aside>

      <div className="min-w-0 flex-1 bg-background p-4 lg:h-screen lg:overflow-y-auto no-scrollbar lg:p-6">
        <Outlet />
      </div>
    </div>
  );
}