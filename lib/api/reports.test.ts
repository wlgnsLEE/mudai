import { beforeEach, describe, expect, it, vi } from "vitest";

const apiFetchMock = vi.hoisted(() => vi.fn());

vi.mock("./client", () => ({
  apiFetch: apiFetchMock,
}));

import {
  buildAdminCommentReportListPath,
  buildAdminReportListPath,
  createQuizReport,
  deleteAdminComment,
  updateAdminCommentReportStatus,
  updateAdminReportStatus,
} from "./reports";

describe("report api helpers", () => {
  beforeEach(() => {
    apiFetchMock.mockReset();
  });

  it("builds default admin report list path", () => {
    expect(buildAdminReportListPath()).toBe(
      "/api/admin/reports?limit=50&report_status=open",
    );
  });

  it("builds admin report list path with cursor and status", () => {
    expect(
      buildAdminReportListPath({
        limit: 20,
        cursor: 123,
        status: "resolved",
      }),
    ).toBe("/api/admin/reports?limit=20&report_status=resolved&cursor=123");
  });

  it("omits cursor when cursor is null", () => {
    expect(
      buildAdminReportListPath({
        limit: 20,
        cursor: null,
        status: "all",
      }),
    ).toBe("/api/admin/reports?limit=20&report_status=all");
  });

  it("creates a quiz report with safe request body", async () => {
    apiFetchMock.mockResolvedValueOnce({ status: "success" });

    await createQuizReport(42, "copyright", "problem detail", "token-123");

    expect(apiFetchMock).toHaveBeenCalledWith("/api/quizzes/42/reports", {
      method: "POST",
      token: "token-123",
      body: JSON.stringify({
        reason: "copyright",
        message: "problem detail",
      }),
    });
  });

  it("updates report status with admin note", async () => {
    apiFetchMock.mockResolvedValueOnce({ status: "success" });

    await updateAdminReportStatus(7, "dismissed", "checked", "admin-token");

    expect(apiFetchMock).toHaveBeenCalledWith("/api/admin/reports/7", {
      method: "PATCH",
      token: "admin-token",
      body: JSON.stringify({
        status: "dismissed",
        admin_note: "checked",
      }),
    });
  });

  it("builds the comment report list path separately", () => {
    expect(
      buildAdminCommentReportListPath({
        limit: 25,
        cursor: 88,
        status: "reviewing",
      }),
    ).toBe(
      "/api/admin/comment-reports?limit=25&report_status=reviewing&cursor=88",
    );
  });

  it("updates a comment report status", async () => {
    apiFetchMock.mockResolvedValueOnce({ status: "success" });

    await updateAdminCommentReportStatus(9, "resolved", "admin-token");

    expect(apiFetchMock).toHaveBeenCalledWith(
      "/api/admin/comment-reports/9",
      {
        method: "PATCH",
        token: "admin-token",
        body: JSON.stringify({ status: "resolved" }),
      },
    );
  });

  it("deletes a reported comment as an admin", async () => {
    apiFetchMock.mockResolvedValueOnce({
      status: "success",
      deleted_id: 15,
    });

    await deleteAdminComment(15, "admin-token");

    expect(apiFetchMock).toHaveBeenCalledWith("/api/admin/comments/15", {
      method: "DELETE",
      token: "admin-token",
    });
  });
});
