import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_site/_authed/admin/import")({
  head: () => ({ meta: [{ title: "Product import — DawineStore admin" }] }),
  component: () => <Outlet />,
});