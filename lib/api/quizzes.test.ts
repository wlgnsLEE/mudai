import { beforeEach, describe, expect, it, vi } from "vitest";

const apiFetchMock = vi.hoisted(() => vi.fn());

vi.mock("./client", () => ({
  apiFetch: apiFetchMock,
}));

import { submitQuizResult } from "./quizzes";

describe("quiz api helpers", () => {
  beforeEach(() => {
    apiFetchMock.mockReset();
  });

  it("submits one quiz attempt with an optional access token", async () => {
    const payload = {
      attempt_id: "12345678-1234-5678-1234-567812345678",
      score: 8,
      total_questions: 10,
    };

    apiFetchMock.mockResolvedValueOnce({ status: "success" });

    await submitQuizResult(123, payload, "access-token");

    expect(apiFetchMock).toHaveBeenCalledWith("/api/quizzes/123/results", {
      method: "POST",
      token: "access-token",
      body: JSON.stringify(payload),
    });
  });
});
