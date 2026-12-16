import type { ServerEntry } from "@tanstack/react-start/server-entry";
import { version } from "../package.json";
import { reportFailure, requestId } from "./lib/diagnostics.server";
import { renderErrorPage } from "./lib/error-page";

function secureResponse(response: Response, id: string) {
  // Redirects can have immutable headers. Keep the original stream and cookies intact.
  const headers = new Headers(response.headers);
  headers.set("X-Request-ID", id);
  headers.set("X-Clutterbug-Version", version);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "same-origin");
  headers.set("Permissions-Policy", "camera=(self), microphone=(), geolocation=()");
  headers.set("X-Frame-Options", "DENY");
  headers.append(
    "Content-Security-Policy",
    "frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
  );
  if (response.status >= 500 || response.headers.has("x-tss-serialized")) {
    headers.set("Cache-Control", "no-store");
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  fetch(request, options) {
    const id = crypto.randomUUID();
    return requestId.run(id, async () => {
      let response: Response;
      let code: "exception" | "response" = "response";
      try {
        const { render } = await import("./lib/render.server");
        response = await render(request, options);
      } catch (error) {
        code = "exception";
        response = error instanceof Response ? error : new Response(null, { status: 500 });
      }

      if (response.status >= 500) {
        const accept = request.headers.get("accept") ?? "*/*";
        const page =
          (request.method === "GET" || request.method === "HEAD") &&
          !request.headers.has("x-tsr-serverfn") &&
          (accept === "*/*" || accept.includes("text/html"));
        reportFailure({ event: page ? "page" : "request", code, status: response.status });
        // h3 can turn a rejected render into an opaque 500. Never inspect or buffer RPC bodies.
        if (page) {
          void response.body?.cancel().catch(() => {});
          response = new Response(request.method === "HEAD" ? null : renderErrorPage(), {
            status: response.status,
            headers: { "content-type": "text/html; charset=utf-8" },
          });
        }
      }
      return secureResponse(response, id);
    });
  },
} satisfies ServerEntry;
