import { useCallback, useEffect, useMemo } from "react";
import useSWRInfinite from "swr/infinite";

import {
  buildAnnouncementListPath,
  buildNotificationListPath,
  getAnnouncementListFromPath,
  getNotificationListFromPath,
  markAllSiteAnnouncementsRead,
  markAllNotificationsRead,
  markNotificationRead,
  markSiteAnnouncementRead,
} from "@/lib/api/notifications";
import { supabase } from "@/lib/supabase";
import type {
  NotificationListResponse,
  SiteAnnouncementListResponse,
} from "@/types/api";

type UseNotificationsParams = {
  userId: string | null;
  accessToken: string | null;
};

export const useNotifications = ({
  userId,
  accessToken,
}: UseNotificationsParams) => {
  const getNotificationKey = (
    pageIndex: number,
    previousPageData: NotificationListResponse | null,
  ) => {
    if (!userId || !accessToken) return null;
    if (previousPageData && !previousPageData.has_more) return null;

    const cursor = pageIndex === 0 ? null : previousPageData?.next_cursor;

    return [buildNotificationListPath({ cursor }), accessToken] as const;
  };

  const {
    data: notificationData,
    error: notificationError,
    isLoading: isNotificationLoading,
    isValidating: isNotificationValidating,
    size: notificationPageSize,
    setSize: setNotificationPageSize,
    mutate: mutateNotifications,
  } = useSWRInfinite(
    getNotificationKey,
    ([path, token]) => getNotificationListFromPath(path, token),
    {
      refreshInterval: 60_000,
      revalidateOnFocus: true,
    },
  );

  const getAnnouncementKey = (
    pageIndex: number,
    previousPageData: SiteAnnouncementListResponse | null,
  ) => {
    if (!userId || !accessToken) return null;
    if (previousPageData && !previousPageData.has_more) return null;

    const offset =
      pageIndex === 0 ? 0 : (previousPageData?.next_offset ?? 0);

    return [buildAnnouncementListPath({ offset }), accessToken] as const;
  };

  const {
    data: announcementData,
    error: announcementError,
    isLoading: isAnnouncementLoading,
    isValidating: isAnnouncementValidating,
    size: announcementPageSize,
    setSize: setAnnouncementPageSize,
    mutate: mutateAnnouncements,
  } = useSWRInfinite(
    getAnnouncementKey,
    ([path, token]) => getAnnouncementListFromPath(path, token),
    {
      refreshInterval: 60_000,
      revalidateOnFocus: true,
    },
  );

  useEffect(() => {
    if (!userId) return;

    const personalChannel = supabase
      .channel(`user-notifications:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "user_notifications",
          filter: `recipient_id=eq.${userId}`,
        },
        () => {
          void mutateNotifications();
        },
      )
      .subscribe();

    const announcementChannel = supabase
      .channel(`site-announcements:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "site_announcements",
        },
        () => {
          void mutateAnnouncements();
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(personalChannel);
      void supabase.removeChannel(announcementChannel);
    };
  }, [mutateAnnouncements, mutateNotifications, userId]);

  const notifications = useMemo(
    () =>
      notificationData?.flatMap((page) => page.data) ?? [],
    [notificationData],
  );
  const notificationUnreadCount =
    notificationData?.[0]?.unread_count ?? 0;
  const notificationHasMore =
    notificationData?.[notificationData.length - 1]?.has_more ??
    false;

  const announcements = useMemo(
    () =>
      announcementData?.flatMap((page) => page.data) ?? [],
    [announcementData],
  );
  const announcementUnreadCount =
    announcementData?.[0]?.unread_count ?? 0;
  const announcementHasMore =
    announcementData?.[announcementData.length - 1]?.has_more ??
    false;

  const handleMarkNotificationRead = useCallback(
    async (notificationId: number) => {
      if (!accessToken) return;

      await markNotificationRead(notificationId, accessToken);
      await mutateNotifications();
    },
    [accessToken, mutateNotifications],
  );

  const handleMarkAllNotificationsRead = useCallback(async () => {
    if (!accessToken || notificationUnreadCount === 0) return;

    await markAllNotificationsRead(accessToken);
    await mutateNotifications();
  }, [accessToken, mutateNotifications, notificationUnreadCount]);

  const loadMoreNotifications = useCallback(() => {
    if (!notificationHasMore || isNotificationValidating) return;
    void setNotificationPageSize(notificationPageSize + 1);
  }, [
    isNotificationValidating,
    notificationHasMore,
    notificationPageSize,
    setNotificationPageSize,
  ]);

  const handleMarkAnnouncementRead = useCallback(
    async (announcementId: number) => {
      if (!accessToken) return;

      await markSiteAnnouncementRead(announcementId, accessToken);
      await mutateAnnouncements();
    },
    [accessToken, mutateAnnouncements],
  );

  const handleMarkAllAnnouncementsRead = useCallback(async () => {
    if (!accessToken || announcementUnreadCount === 0) return;

    await markAllSiteAnnouncementsRead(accessToken);
    await mutateAnnouncements();
  }, [accessToken, announcementUnreadCount, mutateAnnouncements]);

  const loadMoreAnnouncements = useCallback(() => {
    if (!announcementHasMore || isAnnouncementValidating) return;
    void setAnnouncementPageSize(announcementPageSize + 1);
  }, [
    announcementHasMore,
    announcementPageSize,
    isAnnouncementValidating,
    setAnnouncementPageSize,
  ]);

  return {
    notifications,
    notificationUnreadCount,
    notificationHasMore,
    isNotificationLoading,
    isNotificationValidating,
    notificationError,
    markNotificationRead: handleMarkNotificationRead,
    markAllNotificationsRead: handleMarkAllNotificationsRead,
    loadMoreNotifications,
    announcements,
    announcementUnreadCount,
    announcementHasMore,
    isAnnouncementLoading,
    isAnnouncementValidating,
    announcementError,
    markAnnouncementRead: handleMarkAnnouncementRead,
    markAllAnnouncementsRead: handleMarkAllAnnouncementsRead,
    loadMoreAnnouncements,
    unreadCount: notificationUnreadCount + announcementUnreadCount,
  };
};
