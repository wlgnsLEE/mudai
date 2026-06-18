import * as Sentry from "@sentry/nextjs";

const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

Sentry.init({
  dsn: sentryDsn,

  // DSN이 없으면 로컬/Preview에서 Sentry 전송을 꺼둘 수 있다.
  enabled: Boolean(sentryDsn),

  // 처음에는 성능 추적을 낮은 비율로만 켠다.
  tracesSampleRate: process.env.NODE_ENV === "development" ? 1.0 : 0.1,

  integrations: [
    Sentry.replayIntegration({
      // 사용자가 입력한 텍스트나 화면 내용을 최대한 보호한다.
      maskAllText: true,
      maskAllInputs: true,
      blockAllMedia: true,
    }),
  ],

  // 일반 세션은 적게 수집하고, 에러가 난 세션은 재현 가능하게 수집한다.
  replaysSessionSampleRate: process.env.NODE_ENV === "production" ? 0.05 : 0,
  replaysOnErrorSampleRate: 1.0,
});

// App Router의 client-side navigation 추적용이다.
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
