import { apiFetch } from "./client";
import type {
  CreateSiteAnnouncementResponse,
  DeleteSiteAnnouncementResponse,
  MarkAllSiteAnnouncementsReadResponse,
  MarkAllNotificationsReadResponse,
  MarkNotificationReadResponse,
  MarkSiteAnnouncementReadResponse,
  NotificationKind,
  NotificationListResponse,
  SendAdminNotificationResponse,
  SiteAnnouncementListResponse,
} from "@/types/api";

export const buildAnnouncementListPath = ({
  limit = 20,
  offset = 0,
}: {
  limit?: number;
  offset?: number;
} = {}) => {
  const params = new URLSearchParams();

  params.set("limit", String(limit));
  params.set("offset", String(offset));

  return `/api/announcements?${params.toString()}`;
};

export const getAnnouncementListFromPath = async (
  path: string,
  token: string,
): Promise<SiteAnnouncementListResponse> => {
  return apiFetch<SiteAnnouncementListResponse>(path, { token });
};

export const markSiteAnnouncementRead = async (
  announcementId: number,
  token: string,
): Promise<MarkSiteAnnouncementReadResponse> => {
  return apiFetch<MarkSiteAnnouncementReadResponse>(
    `/api/announcements/${announcementId}/read`,
    {
      method: "PATCH",
      token,
    },
  );
};

export const markAllSiteAnnouncementsRead = async (
  token: string,
): Promise<MarkAllSiteAnnouncementsReadResponse> => {
  return apiFetch<MarkAllSiteAnnouncementsReadResponse>(
    "/api/announcements/read-all",
    {
      method: "PATCH",
      token,
    },
  );
};

export const buildNotificationListPath = ({
  limit = 20,
  cursor,
}: {
  limit?: number;
  cursor?: number | null;
} = {}) => {
  const params = new URLSearchParams();

  params.set("limit", String(limit));

  if (cursor) {
    params.set("cursor", String(cursor));
  }

  return `/api/notifications?${params.toString()}`;
};

export const getNotificationListFromPath = async (
  path: string,
  token: string,
): Promise<NotificationListResponse> => {
  return apiFetch<NotificationListResponse>(path, { token });
};

export const markNotificationRead = async (
  notificationId: number,
  token: string,
): Promise<MarkNotificationReadResponse> => {
  return apiFetch<MarkNotificationReadResponse>(
    `/api/notifications/${notificationId}/read`,
    {
      method: "PATCH",
      token,
    },
  );
};

export const markAllNotificationsRead = async (
  token: string,
): Promise<MarkAllNotificationsReadResponse> => {
  return apiFetch<MarkAllNotificationsReadResponse>(
    "/api/notifications/read-all",
    {
      method: "PATCH",
      token,
    },
  );
};

export const sendAdminNotification = async (
  reportId: number,
  payload: {
    kind: NotificationKind;
    title: string;
    body: string;
  },
  token: string,
): Promise<SendAdminNotificationResponse> => {
  return apiFetch<SendAdminNotificationResponse>(
    `/api/admin/reports/${reportId}/notifications`,
    {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    },
  );
};

export const createSiteAnnouncement = async (
  payload: {
    title: string;
    body: string;
    is_pinned: boolean;
  },
  token: string,
): Promise<CreateSiteAnnouncementResponse> => {
  return apiFetch<CreateSiteAnnouncementResponse>(
    "/api/admin/announcements",
    {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    },
  );
};

export const deleteSiteAnnouncement = async (
  announcementId: number,
  token: string,
): Promise<DeleteSiteAnnouncementResponse> => {
  return apiFetch<DeleteSiteAnnouncementResponse>(
    `/api/admin/announcements/${announcementId}`,
    {
      method: "DELETE",
      token,
    },
  );
};
