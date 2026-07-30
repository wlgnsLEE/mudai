"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCheck,
  Info,
  Megaphone,
  Pin,
  TriangleAlert,
} from "lucide-react";

import { FeedbackModal } from "@/features/notifications/components/FeedbackModal";
import type { SiteAnnouncement, UserNotification } from "@/types/api";

type NotificationTab = "announcements" | "personal";

type NotificationPanelProps = {
  accessToken: string | null;
  announcements: SiteAnnouncement[];
  announcementUnreadCount: number;
  announcementHasMore: boolean;
  isAnnouncementLoading: boolean;
  isAnnouncementValidating: boolean;
  announcementError: unknown;
  notifications: UserNotification[];
  notificationUnreadCount: number;
  notificationHasMore: boolean;
  isNotificationLoading: boolean;
  isNotificationValidating: boolean;
  notificationError: unknown;
  onMarkAnnouncementRead: (announcementId: number) => Promise<void>;
  onMarkAllAnnouncementsRead: () => Promise<void>;
  onLoadMoreAnnouncements: () => void;
  onMarkNotificationRead: (notificationId: number) => Promise<void>;
  onMarkAllNotificationsRead: () => Promise<void>;
  onLoadMoreNotifications: () => void;
  onClose: () => void;
};

export const NotificationPanel = ({
  accessToken,
  announcements,
  announcementUnreadCount,
  announcementHasMore,
  isAnnouncementLoading,
  isAnnouncementValidating,
  announcementError,
  notifications,
  notificationUnreadCount,
  notificationHasMore,
  isNotificationLoading,
  isNotificationValidating,
  notificationError,
  onMarkAnnouncementRead,
  onMarkAllAnnouncementsRead,
  onLoadMoreAnnouncements,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onLoadMoreNotifications,
  onClose,
}: NotificationPanelProps) => {
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [activeTab, setActiveTab] =
    useState<NotificationTab>("announcements");
  const totalUnreadCount =
    announcementUnreadCount + notificationUnreadCount;
  const activeUnreadCount =
    activeTab === "announcements"
      ? announcementUnreadCount
      : notificationUnreadCount;

  const handleMarkAllRead = () => {
    if (activeTab === "announcements") {
      void onMarkAllAnnouncementsRead();
      return;
    }

    void onMarkAllNotificationsRead();
  };

  return (
    <div
      id="notification-panel"
      className="fixed left-2 right-2 top-[49px] z-50 max-h-[70vh] overflow-hidden border border-slate-200 bg-white shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:w-[26rem]"
    >
      <div className="flex h-12 items-center justify-between border-b border-slate-200 px-4">
        <div>
          <h2 className="text-sm font-bold text-slate-800">お知らせ</h2>
          <p className="text-xs text-slate-500">未読 {totalUnreadCount}件</p>
        </div>

        <button
          type="button"
          disabled={activeUnreadCount === 0}
          onClick={handleMarkAllRead}
          className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-500 disabled:cursor-default disabled:text-slate-400"
        >
          <CheckCheck className="h-4 w-4" />
          すべて既読
        </button>
      </div>

      <div
        role="tablist"
        aria-label="お知らせの種類"
        className="grid h-11 grid-cols-2 border-b border-slate-200 bg-slate-50"
      >
        <NotificationTabButton
          isActive={activeTab === "announcements"}
          label="ニュース"
          unreadCount={announcementUnreadCount}
          onClick={() => setActiveTab("announcements")}
        />
        <NotificationTabButton
          isActive={activeTab === "personal"}
          label="メッセージ"
          unreadCount={notificationUnreadCount}
          onClick={() => setActiveTab("personal")}
        />
      </div>

      <div className="max-h-[calc(70vh-9.25rem)] overflow-y-auto">
        {activeTab === "announcements" ? (
          <AnnouncementList
            announcements={announcements}
            error={announcementError}
            hasMore={announcementHasMore}
            isLoading={isAnnouncementLoading}
            isValidating={isAnnouncementValidating}
            onLoadMore={onLoadMoreAnnouncements}
            onMarkRead={onMarkAnnouncementRead}
          />
        ) : (
          <PersonalNotificationList
            notifications={notifications}
            error={notificationError}
            hasMore={notificationHasMore}
            isLoading={isNotificationLoading}
            isValidating={isNotificationValidating}
            onClose={onClose}
            onLoadMore={onLoadMoreNotifications}
            onMarkRead={onMarkNotificationRead}
          />
        )}
      </div>

      <div className="flex h-14 items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4">
        <span className="text-xs font-bold text-slate-600">
          お問い合わせ・ご要望
        </span>
        <button
          type="button"
          disabled={!accessToken}
          onClick={() => setIsFeedbackOpen(true)}
          className="h-8 shrink-0 cursor-pointer rounded-md bg-slate-800 px-3 text-xs font-bold text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          送信する
        </button>
      </div>

      {isFeedbackOpen && accessToken && (
        <FeedbackModal
          accessToken={accessToken}
          onClose={() => setIsFeedbackOpen(false)}
        />
      )}
    </div>
  );
};

type NotificationTabButtonProps = {
  isActive: boolean;
  label: string;
  unreadCount: number;
  onClick: () => void;
};

const NotificationTabButton = ({
  isActive,
  label,
  unreadCount,
  onClick,
}: NotificationTabButtonProps) => (
  <button
    type="button"
    role="tab"
    aria-selected={isActive}
    onClick={onClick}
    className={`relative flex cursor-pointer items-center justify-center gap-1.5 px-2 text-xs font-bold transition-colors ${
      isActive
        ? "bg-white text-slate-900"
        : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
    }`}
  >
    {label}
    {unreadCount > 0 && (
      <span className="flex min-h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] leading-none text-white">
        {unreadCount > 99 ? "99+" : unreadCount}
      </span>
    )}
    {isActive && (
      <span className="absolute inset-x-0 bottom-0 h-0.5 bg-sky-600" />
    )}
  </button>
);

type AnnouncementListProps = {
  announcements: SiteAnnouncement[];
  error: unknown;
  hasMore: boolean;
  isLoading: boolean;
  isValidating: boolean;
  onLoadMore: () => void;
  onMarkRead: (announcementId: number) => Promise<void>;
};

const AnnouncementList = ({
  announcements,
  error,
  hasMore,
  isLoading,
  isValidating,
  onLoadMore,
  onMarkRead,
}: AnnouncementListProps) => {
  if (error) {
    return (
      <EmptyNotificationState message="ニュースを読み込めませんでした。" error />
    );
  }

  if (isLoading) {
    return <EmptyNotificationState message="読み込み中..." />;
  }

  if (announcements.length === 0) {
    return <EmptyNotificationState message="ニュースはありません。" />;
  }

  return (
    <>
      <div className="divide-y divide-slate-100">
        {announcements.map((announcement) => {
          const isUnread = !announcement.read_at;

          return (
            <article
              key={announcement.id}
              className={isUnread ? "bg-sky-50/70" : "bg-white"}
            >
              <button
                type="button"
                onClick={() => {
                  if (isUnread) void onMarkRead(announcement.id);
                }}
                className="flex w-full cursor-pointer gap-3 px-4 py-3 text-left hover:bg-slate-50"
              >
                <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />

                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-2">
                    <span className="min-w-0">
                      {announcement.is_pinned && (
                        <span className="mb-1 inline-flex items-center gap-1 text-[10px] font-bold text-amber-700">
                          <Pin className="h-3 w-3 fill-current" />
                          固定
                        </span>
                      )}
                      <span className="block break-words text-sm font-bold text-slate-800">
                        {announcement.title}
                      </span>
                    </span>
                    {isUnread && (
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-sky-500" />
                    )}
                  </span>
                  <span className="mt-1 block whitespace-pre-wrap break-words text-sm leading-5 text-slate-600">
                    {announcement.body}
                  </span>
                  <span className="mt-2 block text-xs text-slate-400">
                    {new Date(announcement.created_at).toLocaleString("ja-JP")}
                  </span>
                </span>
              </button>
            </article>
          );
        })}
      </div>

      {hasMore && (
        <LoadMoreButton
          isValidating={isValidating}
          onLoadMore={onLoadMore}
        />
      )}
    </>
  );
};

type PersonalNotificationListProps = {
  notifications: UserNotification[];
  error: unknown;
  hasMore: boolean;
  isLoading: boolean;
  isValidating: boolean;
  onClose: () => void;
  onLoadMore: () => void;
  onMarkRead: (notificationId: number) => Promise<void>;
};

const PersonalNotificationList = ({
  notifications,
  error,
  hasMore,
  isLoading,
  isValidating,
  onClose,
  onLoadMore,
  onMarkRead,
}: PersonalNotificationListProps) => {
  if (error) {
    return (
      <EmptyNotificationState message="メッセージを読み込めませんでした。" error />
    );
  }

  if (isLoading) {
    return <EmptyNotificationState message="読み込み中..." />;
  }

  if (notifications.length === 0) {
    return <EmptyNotificationState message="メッセージはありません。" />;
  }

  return (
    <>
      <div className="divide-y divide-slate-100">
        {notifications.map((notification) => {
          const Icon =
            notification.kind === "warning" ? TriangleAlert : Info;
          const isUnread = !notification.read_at;

          return (
            <article
              key={notification.id}
              className={isUnread ? "bg-sky-50/70" : "bg-white"}
            >
              <button
                type="button"
                onClick={() => {
                  if (isUnread) void onMarkRead(notification.id);
                }}
                className="flex w-full cursor-pointer gap-3 px-4 py-3 text-left hover:bg-slate-50"
              >
                <Icon
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    notification.kind === "warning"
                      ? "text-rose-600"
                      : "text-sky-600"
                  }`}
                />

                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-2">
                    <span className="break-words text-sm font-bold text-slate-800">
                      {notification.title}
                    </span>
                    {isUnread && (
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-sky-500" />
                    )}
                  </span>
                  <span className="mt-1 block whitespace-pre-wrap break-words text-sm leading-5 text-slate-600">
                    {notification.body}
                  </span>
                  <span className="mt-2 block text-xs text-slate-400">
                    {new Date(notification.created_at).toLocaleString("ja-JP")}
                  </span>
                </span>
              </button>

              {notification.quiz_id && (
                <div className="px-4 pb-3 pl-11">
                  <Link
                    href={`/quiz/${notification.quizzes?.public_id ?? notification.quiz_id}`}
                    onClick={onClose}
                    className="text-xs font-bold text-sky-700 hover:text-sky-500"
                  >
                    クイズを見る
                  </Link>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {hasMore && (
        <LoadMoreButton
          isValidating={isValidating}
          onLoadMore={onLoadMore}
        />
      )}
    </>
  );
};

const EmptyNotificationState = ({
  message,
  error = false,
}: {
  message: string;
  error?: boolean;
}) => (
  <p
    className={`px-4 py-8 text-center text-sm ${
      error ? "text-rose-600" : "text-slate-500"
    }`}
  >
    {message}
  </p>
);

const LoadMoreButton = ({
  isValidating,
  onLoadMore,
}: {
  isValidating: boolean;
  onLoadMore: () => void;
}) => (
  <button
    type="button"
    disabled={isValidating}
    onClick={onLoadMore}
    className="h-11 w-full cursor-pointer border-t border-slate-100 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:cursor-wait disabled:opacity-50"
  >
    {isValidating ? "読み込み中..." : "もっと見る"}
  </button>
);
