import { apiFetch } from "./client";
import type {
  MarkAllNotificationsReadResponse,
  MarkNotificationReadResponse,
  NotificationKind,
  NotificationListResponse,
  SendAdminNotificationResponse,
} from "@/types/api";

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
