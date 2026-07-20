import { beforeEach, describe, expect, it, vi } from "vitest";

const apiFetchMock = vi.hoisted(() => vi.fn());

vi.mock("./client", () => ({
  apiFetch: apiFetchMock,
}));

import {
  buildNotificationListPath,
  markAllNotificationsRead,
  markNotificationRead,
  sendAdminNotification,
} from "./notifications";

describe("notification api helpers", () => {
  beforeEach(() => {
    apiFetchMock.mockReset();
  });

  it("builds notification list paths", () => {
    expect(buildNotificationListPath()).toBe("/api/notifications?limit=20");
    expect(buildNotificationListPath({ limit: 10, cursor: 42 })).toBe(
      "/api/notifications?limit=10&cursor=42",
    );
  });

  it("marks one notification as read", async () => {
    apiFetchMock.mockResolvedValueOnce({ status: "success" });

    await markNotificationRead(7, "token-1");

    expect(apiFetchMock).toHaveBeenCalledWith("/api/notifications/7/read", {
      method: "PATCH",
      token: "token-1",
    });
  });

  it("marks every notification as read", async () => {
    apiFetchMock.mockResolvedValueOnce({ status: "success" });

    await markAllNotificationsRead("token-2");

    expect(apiFetchMock).toHaveBeenCalledWith("/api/notifications/read-all", {
      method: "PATCH",
      token: "token-2",
    });
  });

  it("sends an admin notification for a report", async () => {
    apiFetchMock.mockResolvedValueOnce({ status: "success" });

    await sendAdminNotification(
      8,
      { kind: "warning", title: "Warning", body: "Review the quiz" },
      "admin-token",
    );

    expect(apiFetchMock).toHaveBeenCalledWith(
      "/api/admin/reports/8/notifications",
      {
        method: "POST",
        token: "admin-token",
        body: JSON.stringify({
          kind: "warning",
          title: "Warning",
          body: "Review the quiz",
        }),
      },
    );
  });
});
