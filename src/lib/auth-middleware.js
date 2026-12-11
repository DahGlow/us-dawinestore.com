import { createClientFromRequest, getAccessToken } from "@base44/sdk";
import { createMiddleware } from "@tanstack/react-start";
import { env } from "cloudflare:workers";
import { getRequest, setResponseStatus } from "@tanstack/react-start/server";

// Both middlewares hand handlers the same lazy `context.getBase44()`: a
// function, not the client, because the client needs the platform headers and
// a handler that never touches Base44 must still answer without them. The
// platform sets those headers on every request that reaches the server; a
// visitor's Authorization header makes the client act as that visitor.

// The app id is public (it ships in the browser bundle), so every available
// source is tried before giving up: the client sends it, and each build/runtime
// exposes it under one of these names.
function resolveAppId(headers) {
  const candidates = [
    headers.get("Base44-App-Id"),
    headers.get("x-app-id"),
    env.VITE_BASE44_APP_ID,
    import.meta.env.VITE_BASE44_APP_ID,
  ];
  return candidates.find((value) => typeof value === "string" && value.trim()) || null;
}

const withGetBase44 = (next, request = getRequest()) => {
  let client;

  const headers = new Headers(request.headers);

  // A call the browser makes straight to this app's own server (a server
  // function, a page loader) carries no platform headers, so supply the app id
  // the same way the /api catch-all does. Without it the SDK refuses to build a
  // client: "Base44-App-Id header is required".
  if (!headers.has("Base44-App-Id")) {
    const appId = resolveAppId(headers);
    if (appId) headers.set("Base44-App-Id", appId);
  }
  // The SDK only needs the URL and headers, so the client's request is built
  // without a body. Cloning the incoming request instead throws "This
  // ReadableStream is currently locked to a reader" as soon as the framework has
  // started reading that body, which took whole pages down.
  const base44Request = new Request(request.url, { method: request.method, headers });

  const buildClient = () => {
    const base44 = createClientFromRequest(base44Request);
    // `asServiceRole` needs the platform's service token, which every
    // platform-forwarded call carries. A call that reaches the app's own worker
    // without it would throw "Service token is required" and take the whole page
    // down, so such a call keeps working with the caller's own permissions
    // instead of failing.
    if (base44Request.headers.has("Base44-Service-Authorization")) return base44;
    return new Proxy(base44, {
      get(target, property) {
        if (property === "asServiceRole") return target;
        const value = Reflect.get(target, property, target);
        return typeof value === "function" ? value.bind(target) : value;
      },
    });
  };

  return next({
    context: {
      getBase44: () => (client ??= buildClient()),
      // Whether the platform forwarded its service token with this request, so a
      // handler can pick the elevated client only when it is actually usable.
      serviceRoleAvailable: base44Request.headers.has("Base44-Service-Authorization"),
    },
  });
};

// Applied to every server function by src/start.js: sends the visitor's Base44
// access token with the call so `context.getBase44()` acts as the visitor (entity
// access rules apply). Anonymous visitors send nothing and get an anonymous client.
export const authMiddleware = createMiddleware({ type: "function" })
  .client(async ({ next }) => {
    const token = typeof window === "undefined" ? null : getAccessToken();
    const appId = import.meta.env.VITE_BASE44_APP_ID;
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (appId) headers["Base44-App-Id"] = appId;
    return next({ headers });
  })
  .server(({ next }) => withGetBase44(next));

// Applied to every request by src/start.js, so a server route handler
// (`server.handlers`) receives the same `context.getBase44()` as a server function.
export const base44RequestMiddleware = createMiddleware({ type: "request" }).server(
  ({ next, request }) => withGetBase44(next, request),
);

// Only an auth rejection means "not signed in"; outages and rate limits propagate as themselves.
const currentUser = (context) =>
  context
    .getBase44()
    .auth.me()
    .catch((error) => {
      if (error?.status === 401 || error?.status === 403) return null;
      throw error;
    });

// Neither middleware authenticates anyone. Add this to a server function that
// needs a signed-in caller; it rejects anonymous callers and sets `context.user`:
//   createServerFn().middleware([requireUser]).handler(({ context }) => context.user.id)
export const requireUser = createMiddleware({ type: "function" }).server(
  async ({ next, context }) => {
    const user = await currentUser(context);
    if (!user) {
      setResponseStatus(401);
      throw Object.assign(new Error("Unauthorized"), {
        status: 401,
        code: "UNAUTHORIZED",
      });
    }
    return next({ context: { user } });
  },
);

// Resolves the caller when there is one and lets anonymous visitors through,
// setting `context.user` to null for them. Used by checkout, which serves both
// signed-in customers and guests buying with an email address.
export const optionalUser = createMiddleware({ type: "function" }).server(
  async ({ next, context }) => {
    const user = await currentUser(context);
    return next({ context: { user } });
  },
);

// The same for a server route: `server: { middleware: [requireUserRoute], handlers }` answers
// anonymous callers with 401 and sets `context.user`. Only on src/routes/api/* files: a route's
// middleware also runs for every route under it, and page navigations carry no token.
export const requireUserRoute = createMiddleware({ type: "request" }).server(
  async ({ next, context }) => {
    const user = await currentUser(context);
    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    return next({ context: { user } });
  },
);