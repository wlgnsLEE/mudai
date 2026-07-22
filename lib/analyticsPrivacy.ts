import type { BeforeSendEvent } from "@vercel/analytics/next";

const EXCLUDED_PATHS = ["/admin", "/create", "/login", "/my-quizzes"];
const QUIZ_DETAIL_PATH = /^\/quiz\/[^/]+\/?$/;

const isExcludedPath = (pathname: string) =>
  EXCLUDED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

export const sanitizeAnalyticsEvent = (
  event: BeforeSendEvent,
): BeforeSendEvent | null => {
  try {
    const url = new URL(event.url);

    if (isExcludedPath(url.pathname)) return null;

    if (QUIZ_DETAIL_PATH.test(url.pathname)) {
      url.pathname = "/quiz/[id]";
    }

    url.search = "";
    url.hash = "";

    return { ...event, url: url.toString() };
  } catch {
    return null;
  }
};
