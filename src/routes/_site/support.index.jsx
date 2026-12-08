import { createFileRoute } from "@tanstack/react-router";
import { SupportShell } from "@/components/support/SupportShell";
import { SupportChat } from "@/components/support/SupportChat";

const str = (value) => (typeof value === "string" && value ? value : undefined);

export const Route = createFileRoute("/_site/support/")({
  ssr: false,
  validateSearch: (search) => ({ thread: str(search.thread) }),
  head: () => ({
    meta: [
      { title: "Customer Service — DawineStore" },
      { name: "description", content: "Chat with DawineStore support about delivery, returns, sizing and your orders." },
    ],
  }),
  component: SupportPage,
});

function SupportPage() {
  const { thread } = Route.useSearch();

  return (
    <SupportShell active="/support">
      <div className="mx-auto max-w-[640px]">
        <SupportChat key={thread || "new"} initialThreadId={thread || null} />
      </div>
    </SupportShell>
  );
}