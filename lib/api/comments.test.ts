import { beforeEach, describe, expect, it, vi } from "vitest";

const apiFetchMock = vi.hoisted(() => vi.fn());

vi.mock("./client", () => ({
  apiFetch: apiFetchMock,
}));

import {
  buildCommentListPath,
  createQuizComment,
  deleteQuizComment,
  reportQuizComment,
} from "./comments";

describe("comment api helpers", () => {
  beforeEach(() => {
    apiFetchMock.mockReset();
  });

  it("builds cursor-based comment list paths", () => {
    expect(buildCommentListPath({ quizId: 7 })).toBe(
      "/api/quizzes/7/comments?limit=20",
    );
    expect(
      buildCommentListPath({ quizId: 7, limit: 10, cursor: 42 }),
    ).toBe("/api/quizzes/7/comments?limit=10&cursor=42");
  });

  it("creates a comment", async () => {
    const payload = {
      nickname: "name",
      password: "secret",
      body: "comment",
    };

    await createQuizComment(7, payload);

    expect(apiFetchMock).toHaveBeenCalledWith("/api/quizzes/7/comments", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  });

  it("deletes a comment with its password", async () => {
    await deleteQuizComment(9, "secret");

    expect(apiFetchMock).toHaveBeenCalledWith("/api/comments/9", {
      method: "DELETE",
      body: JSON.stringify({ password: "secret" }),
    });
  });

  it("reports a comment without authentication", async () => {
    await reportQuizComment(9, {
      reason: "spam",
      message: "repeated links",
    });

    expect(apiFetchMock).toHaveBeenCalledWith("/api/comments/9/reports", {
      method: "POST",
      body: JSON.stringify({
        reason: "spam",
        message: "repeated links",
      }),
    });
  });
});
