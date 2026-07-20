import { useCallback, useEffect, useMemo } from "react";
import useSWRInfinite from "swr/infinite";

import {
  buildNotificationListPath,
  getNotificationListFromPath,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/api/notifications";
import { supabase } from "@/lib/supabase";
import type { NotificationListResponse } from "@/types/api";

type UseNotificationsParams = {
  userId: string | null;
  accessToken: string | null;
};

export const useNotifications = ({
  userId,
  accessToken,
}: UseNotificationsParams) => {
  const getKey = (
    pageIndex: number,
    previousPageData: NotificationListResponse | null,
  ) => {
    if (!userId || !accessToken) return null;
    if (previousPageData && !previousPageData.has_more) return null;

    const cursor = pageIndex === 0 ? null : previousPageData?.next_cursor;

    return [buildNotificationListPath({ cursor }), accessToken] as const;
  };

  const { data, error, isLoading, isValidating, size, setSize, mutate } =
    useSWRInfinite(
      getKey,
      ([path, token]) => getNotificationListFromPath(path, token),
      {
        refreshInterval: 60_000,
        revalidateOnFocus: true,
      },
    );

  useEffect(() => {
    if (!userId) return;

    const channel = supabase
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
          void mutate();
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [mutate, userId]);

  const notifications = useMemo(
    () => data?.flatMap((page) => page.data) ?? [],
    [data],
  );
  const unreadCount = data?.[0]?.unread_count ?? 0;
  const hasMore = data?.[data.length - 1]?.has_more ?? false;

  const handleMarkRead = useCallback(
    async (notificationId: number) => {
      if (!accessToken) return;

      await markNotificationRead(notificationId, accessToken);
      await mutate();
    },
    [accessToken, mutate],
  );

  const handleMarkAllRead = useCallback(async () => {
    if (!accessToken || unreadCount === 0) return;

    await markAllNotificationsRead(accessToken);
    await mutate();
  }, [accessToken, mutate, unreadCount]);

  const loadMore = useCallback(() => {
    if (!hasMore || isValidating) return;
    void setSize(size + 1);
  }, [hasMore, isValidating, setSize, size]);

  return {
    notifications,
    unreadCount,
    hasMore,
    isLoading,
    isValidating,
    error,
    markRead: handleMarkRead,
    markAllRead: handleMarkAllRead,
    loadMore,
  };
};
