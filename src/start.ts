import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

// Catch failures before h3 can log raw exception details. The server entry handles
// diagnostics and supplies the friendly HTML page only for document requests.
const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error instanceof Response) return error;
    const status =
      error && typeof error === "object" && "statusCode" in error ? error.statusCode : null;
    if (typeof status === "number" && Number.isInteger(status) && status >= 400 && status <= 599) {
      return new Response(null, { status });
    }
    return new Response(null, { status: 500 });
  }
});

const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

export const startInstance = createStart(() => ({
  requestMiddleware: [errorMiddleware, csrfMiddleware],
}));
