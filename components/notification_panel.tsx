import Link from "next/link";
import { CheckCheck, Info, TriangleAlert } from "lucide-react";

import type { UserNotification } from "@/types/api";

type NotificationPanelProps = {
  notifications: UserNotification[];
  unreadCount: number;
  hasMore: boolean;
  isLoading: boolean;
  isValidating: boolean;
  error: unknown;
  onMarkRead: (notificationId: number) => Promise<void>;
  onMarkAllRead: () => Promise<void>;
  onLoadMore: () => void;
  onClose: () => void;
};

export const NotificationPanel = ({
  notifications,
  unreadCount,
  hasMore,
  isLoading,
  isValidating,
  error,
  onMarkRead,
  onMarkAllRead,
  onLoadMore,
  onClose,
}: NotificationPanelProps) => {
  return (
    <div
      id="notification-panel"
      className="fixed left-2 right-2 top-[49px] z-50 max-h-[70vh] overflow-hidden border border-slate-200 bg-white shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:w-96"
    >
      <div className="flex h-12 items-center justify-between border-b border-slate-200 px-4">
        <div>
          <h2 className="text-sm font-bold text-slate-800">お知らせ</h2>
          <p className="text-xs text-slate-500">未読 {unreadCount}件</p>
        </div>

        <button
          type="button"
          disabled={unreadCount === 0}
          onClick={() => void onMarkAllRead()}
          className="flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-500 disabled:cursor-default disabled:text-slate-400"
        >
          <CheckCheck className="h-4 w-4" />
          すべて既読
        </button>
      </div>

      <div className="max-h-[calc(70vh-3rem)] overflow-y-auto">
        {error ? (
          <p className="px-4 py-8 text-center text-sm text-rose-600">
            お知らせを読み込めませんでした。
          </p>
        ) : isLoading ? (
          <p className="px-4 py-8 text-center text-sm text-slate-500">
            読み込み中...
          </p>
        ) : notifications.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-slate-500">
            新しいお知らせはありません。
          </p>
        ) : (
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
                      className="flex w-full gap-3 px-4 py-3 text-left hover:bg-slate-50"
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
                          {new Date(notification.created_at).toLocaleString(
                            "ja-JP",
                          )}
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
              <button
                type="button"
                disabled={isValidating}
                onClick={onLoadMore}
                className="h-11 w-full border-t border-slate-100 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                {isValidating ? "読み込み中..." : "もっと見る"}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};
