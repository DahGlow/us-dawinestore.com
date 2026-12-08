import { createFileRoute } from "@tanstack/react-router";
import { pushProjectToGithub } from "@/lib/github-push.server";

export const Route = createFileRoute("/api/github-probe")({
  server: {
    handlers: {
      GET: async ({ context }) => {
        try {
          const result = await pushProjectToGithub(context.getBase44().asServiceRole);
          return Response.json({ ok: true, ...result });
        } catch (error) {
          return Response.json({ ok: false, status: error.status || null, message: error.message }, { status: 200 });
        }
      },
    },
  },
});