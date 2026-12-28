// Cloudflare Worker entry: serves the static site (via the ASSETS binding) and handles POST /api/enquiry.
import { onRequestPost, onRequest } from "./enquiry.js";
import * as chat from "./chat.js";
import * as booking from "./booking.js";

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/enquiry") {
      return request.method === "POST" ? onRequestPost({ request, env }) : onRequest();
    }
    if (pathname === "/api/booking") return booking.onRequest({ request, env });
    if (pathname === "/api/chat") return request.method === "POST" ? chat.onRequestPost({ request, env }) : chat.onRequest({ request, env });
    return env.ASSETS.fetch(request);
  },
};
