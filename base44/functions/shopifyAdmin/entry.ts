const encoder = new TextEncoder();

async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return Array.from(new Uint8Array(mac)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

// Signed gateway for Shopify Admin API reads and writes. The app's server code
// signs each call; browsers cannot, so the admin key never leaves the server.
Deno.serve(async (req) => {
  const secret = Deno.env.get("SHOPIFY_STOREFRONT_TOKEN") || "";
  const adminKey = Deno.env.get("BASE44_SHOPIFY_KEY") || "";

  if (!secret || !adminKey) {
    return Response.json({ error: "Shopify admin access is not configured for this store." }, { status: 500 });
  }

  const raw = await req.text();
  const timestamp = req.headers.get("x-dawine-timestamp") || "";
  const signature = req.headers.get("x-dawine-signature") || "";
  if (!timestamp || !signature) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!Number.isFinite(Number(timestamp)) || Math.abs(Date.now() - Number(timestamp)) > 5 * 60 * 1000) {
    return Response.json({ error: "Request expired" }, { status: 401 });
  }
  const expected = await hmacHex(Deno.env.get("SHOPIFY_STOREFRONT_TOKEN") || "", `${timestamp}.${raw}`);
  if (expected !== signature) return Response.json({ error: "Unauthorized" }, { status: 401 });

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const query = typeof payload?.query === "string" ? payload.query : "";
  if (!query || query.length > 20000) return Response.json({ error: "Invalid query" }, { status: 400 });
  const variables = payload?.variables && typeof payload.variables === "object" ? payload.variables : {};

  const headers = {
    "Content-Type": "application/json",
    "X-Base44-Shopify-Key": Deno.env.get("BASE44_SHOPIFY_KEY") || "",
  };
  const state = req.headers.get("base44-state");
  if (state) headers["Base44-State"] = state;

  const response = await fetch("https://base44.app/api/shopify/admin/graphql", {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
  });

  const text = await response.text();
  if (!response.ok) {
    return Response.json({ error: "Shopify admin request failed" }, { status: 502 });
  }
  return new Response(text, { headers: { "Content-Type": "application/json" } });
});