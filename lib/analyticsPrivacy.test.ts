import { describe, expect, it } from "vitest";
import { sanitizeAnalyticsEvent } from "./analyticsPrivacy";

describe("sanitizeAnalyticsEvent", () => {
  it.each(["/admin", "/create", "/login", "/my-quizzes"])(
    "drops page views for %s",
    (pathname) => {
      expect(
        sanitizeAnalyticsEvent({
          type: "pageview",
          url: `https://example.com${pathname}`,
        }),
      ).toBeNull();
    },
  );

  it("redacts a quiz public id", () => {
    expect(
      sanitizeAnalyticsEvent({
        type: "pageview",
        url: "https://example.com/quiz/8fa324ba5810c4de",
      }),
    ).toEqual({
      type: "pageview",
      url: "https://example.com/quiz/[id]",
    });
  });

  it("removes query parameters and hashes", () => {
    expect(
      sanitizeAnalyticsEvent({
        type: "pageview",
        url: "https://example.com/list?search=secret&type=video#results",
      }),
    ).toEqual({
      type: "pageview",
      url: "https://example.com/list",
    });
  });

  it("drops malformed URLs", () => {
    expect(
      sanitizeAnalyticsEvent({ type: "pageview", url: "not-a-url" }),
    ).toBeNull();
  });
});
