import * as Sentry from "@sentry/nextjs";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./sentry.server.config");
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./sentry.edge.config");
  }
}

// Server Components, Route Handlers, Middleware 쪽 에러를 Sentry로 보낸다.
export const onRequestError = Sentry.captureRequestError;
