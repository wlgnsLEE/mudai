import { beforeEach, describe, expect, it, vi } from "vitest";

const apiFetchMock = vi.hoisted(() => vi.fn());

vi.mock("./client", () => ({
  apiFetch: apiFetchMock,
}));

import {
  buildAnnouncementListPath,
  buildNotificationListPath,
  createSiteAnnouncement,
  deleteSiteAnnouncement,
  markAllSiteAnnouncementsRead,
  markAllNotificationsRead,
  markNotificationRead,
  markSiteAnnouncementRead,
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

  it("builds announcement list paths", () => {
    expect(buildAnnouncementListPath()).toBe(
      "/api/announcements?limit=20&offset=0",
    );
    expect(buildAnnouncementListPath({ limit: 10, offset: 20 })).toBe(
      "/api/announcements?limit=10&offset=20",
    );
  });

  it("marks one site announcement as read", async () => {
    apiFetchMock.mockResolvedValue({});

    await markSiteAnnouncementRead(4, "token-1");

    expect(apiFetchMock).toHaveBeenCalledWith(
      "/api/announcements/4/read",
      {
        method: "PATCH",
        token: "token-1",
      },
    );
  });

  it("marks every site announcement as read", async () => {
    apiFetchMock.mockResolvedValue({});

    await markAllSiteAnnouncementsRead("token-2");

    expect(apiFetchMock).toHaveBeenCalledWith(
      "/api/announcements/read-all",
      {
        method: "PATCH",
        token: "token-2",
      },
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

  it("creates a site announcement as an admin", async () => {
    apiFetchMock.mockResolvedValue({});

    await createSiteAnnouncement(
      {
        title: "Maintenance",
        body: "Scheduled maintenance",
        is_pinned: true,
      },
      "admin-token",
    );

    expect(apiFetchMock).toHaveBeenCalledWith(
      "/api/admin/announcements",
      {
        method: "POST",
        token: "admin-token",
        body: JSON.stringify({
          title: "Maintenance",
          body: "Scheduled maintenance",
          is_pinned: true,
        }),
      },
    );
  });

  it("deletes a site announcement as an admin", async () => {
    apiFetchMock.mockResolvedValue({});

    await deleteSiteAnnouncement(9, "admin-token");

    expect(apiFetchMock).toHaveBeenCalledWith(
      "/api/admin/announcements/9",
      {
        method: "DELETE",
        token: "admin-token",
      },
    );
  });
});
