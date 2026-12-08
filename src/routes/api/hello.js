import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/hello")({
  server: {
    handlers: {
      GET: async () =>
        Response.json({
          message: "hello",
          app: "DawineStore",
          worker: "nameless-pond-8028",
          at: new Date().toISOString(),
        }),
    },
  },
});