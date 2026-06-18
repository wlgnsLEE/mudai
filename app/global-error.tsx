"use client";

import * as Sentry from "@sentry/nextjs";
import NextError from "next/error";
import { useEffect } from "react";

type GlobalErrorProps = {
  error: Error & {
    digest?: string;
  };
};

export default function GlobalError({ error }: GlobalErrorProps) {
  useEffect(() => {
    // React render 중 발생한 전역 에러를 Sentry issue로 전송한다.
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="ja">
      <body>
        <NextError statusCode={0} />
      </body>
    </html>
  );
}
