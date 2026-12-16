import { createElement } from "react";
import { renderToReadableStream } from "react-dom/server";
import { createStartHandler, StartServer } from "@tanstack/react-start/server";
import {
  createSsrStreamResponse,
  getSsrStatus,
  transformReadableStreamWithRouter,
} from "@tanstack/react-router/ssr/server";
import { reportFailure } from "./diagnostics.server";

// The default stream handler logs raw React exceptions. Keep TanStack's hydration
// and stream cleanup, but give React a request-scoped error callback.
export const render = createStartHandler(async ({ request, router, responseHeaders }) => {
  const { signal } = request;
  const nonce = router.options.ssr?.nonce;
  const stream = await renderToReadableStream(createElement(StartServer, { router }), {
    signal,
    ...(nonce ? { nonce } : {}),
    onError() {
      if (!signal.aborted) reportFailure({ event: "page", code: "render" });
    },
  });
  const body = transformReadableStreamWithRouter(router, stream, {
    rendererSafePoint: "script-close",
  });
  return createSsrStreamResponse(
    router,
    new Response(body, { status: getSsrStatus(router), headers: responseHeaders }),
  );
});
