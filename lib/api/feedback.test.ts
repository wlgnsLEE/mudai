import { beforeEach, describe, expect, it, vi } from "vitest";

const apiFetchMock = vi.hoisted(() => vi.fn());

vi.mock("./client", () => ({
  apiFetch: apiFetchMock,
}));

import {
  buildAdminFeedbackListPath,
  createUserFeedback,
  getAdminFeedbackListFromPath,
} from "./feedback";

describe("feedback api helpers", () => {
  beforeEach(() => {
    apiFetchMock.mockReset();
  });

  it("creates user feedback", async () => {
    apiFetchMock.mockResolvedValue({});

    await createUserFeedback(
      { kind: "request", body: "Please add this feature." },
      "token-1",
    );

    expect(apiFetchMock).toHaveBeenCalledWith("/api/feedback", {
      method: "POST",
      token: "token-1",
      body: JSON.stringify({
        kind: "request",
        body: "Please add this feature.",
      }),
    });
  });

  it("builds admin feedback list paths", () => {
    expect(buildAdminFeedbackListPath()).toBe(
      "/api/admin/feedback?limit=50",
    );
    expect(buildAdminFeedbackListPath({ limit: 20, cursor: 12 })).toBe(
      "/api/admin/feedback?limit=20&cursor=12",
    );
  });

  it("fetches admin feedback from a generated path", async () => {
    apiFetchMock.mockResolvedValue({});

    await getAdminFeedbackListFromPath(
      "/api/admin/feedback?limit=20",
      "admin-token",
    );

    expect(apiFetchMock).toHaveBeenCalledWith(
      "/api/admin/feedback?limit=20",
      { token: "admin-token" },
    );
  });
});
