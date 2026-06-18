import * as Sentry from "@sentry/nextjs";

const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

Sentry.init({
  dsn: sentryDsn,

  // Edge runtime에서도 DSN이 있을 때만 Sentry를 활성화한다.
  enabled: Boolean(sentryDsn),

  tracesSampleRate: process.env.NODE_ENV === "development" ? 1.0 : 0.1,
});
