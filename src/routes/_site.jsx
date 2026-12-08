import { createFileRoute, Outlet } from "@tanstack/react-router";
import { StoreLayout } from "@/components/layout/StoreLayout";

export const Route = createFileRoute("/_site")({
  component: SiteLayout,
});

function SiteLayout() {
  return (
    <StoreLayout>
      <Outlet />
    </StoreLayout>
  );
}