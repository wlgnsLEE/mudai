import { beforeEach, describe, expect, it, vi } from "vitest";

const sentryMocks = vi.hoisted(() => ({
  addBreadcrumb: vi.fn(),
  captureException: vi.fn(),
}));

vi.mock("@sentry/nextjs", () => ({
  addBreadcrumb: sentryMocks.addBreadcrumb,
  captureException: sentryMocks.captureException,
}));

import { ApiError, apiFetch } from "./client";

describe("apiFetch", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    sentryMocks.addBreadcrumb.mockReset();
    sentryMocks.captureException.mockReset();

    vi.stubGlobal("fetch", fetchMock);
    process.env.NEXT_PUBLIC_BACKEND_URL = "https://api.example.com";
  });

  it("adds request id and authorization headers", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ status: "success" }), {
        status: 200,
        headers: {
          "content-type": "application/json",
        },
      }),
    );

    await apiFetch<{ status: string }>("/api/test", {
      token: "test-token",
    });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = init.headers as Record<string, string>;

    expect(url).toBe("https://api.example.com/api/test");
    expect(headers["Content-Type"]).toBe("application/json");
    expect(headers.Authorization).toBe("Bearer test-token");
    expect(headers["X-Request-ID"]).toEqual(expect.any(String));
  });

  it("throws ApiError for 404 but does not capture it as a Sentry issue", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: "Not found" }), {
        status: 404,
        headers: {
          "content-type": "application/json",
        },
      }),
    );

    await expect(apiFetch("/api/missing")).rejects.toMatchObject({
      name: "ApiError",
      status: 404,
      message: "Not found",
    });

    expect(sentryMocks.addBreadcrumb).toHaveBeenCalledTimes(1);
    expect(sentryMocks.captureException).not.toHaveBeenCalled();
  });

  it("captures 500 responses with safe api context", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: "Server exploded" }), {
        status: 500,
        headers: {
          "content-type": "application/json",
        },
      }),
    );

    const request = apiFetch("/api/quizzes?q=secret&type=画像");
    await expect(request).rejects.toBeInstanceOf(ApiError);

    expect(sentryMocks.addBreadcrumb).toHaveBeenCalledTimes(1);
    expect(sentryMocks.captureException).toHaveBeenCalledTimes(1);

    const [, sentryOptions] = sentryMocks.captureException.mock.calls[0];

    expect(sentryOptions.tags).toMatchObject({
      area: "apiFetch",
      phase: "response",
      status: "500",
    });

    expect(sentryOptions.contexts.api).toMatchObject({
      method: "GET",
      path: "/api/quizzes",
      queryKeys: ["q", "type"],
      status: 500,
      phase: "response",
    });

    expect(sentryOptions.contexts.api.requestId).toEqual(expect.any(String));
  });

  it("captures network errors", async () => {
    const networkError = new TypeError("fetch failed");

    fetchMock.mockRejectedValueOnce(networkError);

    await expect(apiFetch("/api/quizzes")).rejects.toBe(networkError);

    expect(sentryMocks.addBreadcrumb).toHaveBeenCalledTimes(1);
    expect(sentryMocks.captureException).toHaveBeenCalledTimes(1);

    const [, sentryOptions] = sentryMocks.captureException.mock.calls[0];

    expect(sentryOptions.tags).toMatchObject({
      area: "apiFetch",
      phase: "network",
      status: "unknown",
    });

    expect(sentryOptions.contexts.api).toMatchObject({
      method: "GET",
      path: "/api/quizzes",
      phase: "network",
    });
  });
});
