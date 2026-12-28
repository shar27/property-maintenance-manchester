// /api/booking: paid inspection bookings. The admin portal takes the payment and sends the emails;
// this worker only checks the request and passes it on with the shared secret (the same settings as the enquiry form).
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const OFF = { enabled: false };

const portal = (env, request, init = {}) =>
  fetch(new URL("/api/public/booking", env.PORTAL_URL), {
    ...init,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.LEADS_SECRET}`, "X-Visitor-IP": request.headers.get("CF-Connecting-IP") || "" },
    signal: AbortSignal.timeout(45_000),
  });

export async function onRequest({ request, env }) {
  const configured = !!(env.PORTAL_URL && env.LEADS_SECRET);
  if (request.method === "GET") {
    if (!configured) return json(200, OFF);
    try { const r = await portal(env, request); return json(200, r.ok ? await r.json() : OFF); } catch { return json(200, OFF); }
  }
  if (request.method !== "POST") return json(405, { ok: false });

  const origin = request.headers.get("Origin");
  if (origin) { try { if (new URL(origin).host !== new URL(request.url).host) return json(403, { ok: false }); } catch { return json(403, { ok: false }); } }
  if (!/^application\/json\b/i.test(request.headers.get("Content-Type") || "")) return json(415, { ok: false });
  if (!configured) return json(503, { error: "Online booking isn’t available just now." });
  let raw; try { raw = await request.text(); } catch { return json(400, { ok: false }); }
  if (raw.length > 10_000) return json(413, { ok: false });
  let b; try { b = JSON.parse(raw); } catch { return json(400, { ok: false }); }
  if (!b || typeof b !== "object" || Array.isArray(b)) return json(400, { ok: false });
  try {
    const r = await portal(env, request, { method: "POST", body: JSON.stringify({ ...b, site: new URL(request.url).hostname }) });
    return json(r.status, await r.json().catch(() => ({ error: "Something went wrong." })));
  } catch {
    return json(502, { error: "We couldn’t confirm your booking. Please call us before trying another way to pay." });
  }
}
