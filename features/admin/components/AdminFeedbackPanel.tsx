"use client";

import { useMemo } from "react";
import { MessageSquareText } from "lucide-react";
import useSWRInfinite from "swr/infinite";

import {
  buildAdminFeedbackListPath,
  getAdminFeedbackListFromPath,
} from "@/lib/api/feedback";
import type { UserFeedback } from "@/types/api";

type AdminFeedbackPanelProps = {
  accessToken: string | null;
};

export const AdminFeedbackPanel = ({
  accessToken,
}: AdminFeedbackPanelProps) => {
  const getKey = (
    pageIndex: number,
    previousPageData: {
      next_cursor: number | null;
      has_more: boolean;
    } | null,
  ) => {
    if (!accessToken) return null;
    if (previousPageData && !previousPageData.has_more) return null;

    return [
      buildAdminFeedbackListPath({
        limit: 50,
        cursor:
          pageIndex === 0 ? null : previousPageData?.next_cursor,
      }),
      accessToken,
    ] as const;
  };

  const { data, error, isLoading, isValidating, size, setSize } =
    useSWRInfinite(getKey, ([path, token]) =>
      getAdminFeedbackListFromPath(path, token),
    );

  const feedback: UserFeedback[] = useMemo(
    () => data?.flatMap((page) => page.data) ?? [],
    [data],
  );
  const hasMore = data?.[data.length - 1]?.has_more ?? false;

  return (
    <section aria-labelledby="admin-feedback-title">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-black text-sky-700">USER FEEDBACK</p>
        <h2
          id="admin-feedback-title"
          className="mt-1 text-xl font-black text-slate-900"
        >
          お問い合わせ・ご要望
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          ユーザーから届いたお問い合わせやサービスへのご要望を確認できます。
        </p>
      </div>

      {error ? (
        <p className="py-10 text-sm font-semibold text-rose-600">
          お問い合わせを読み込めませんでした。
        </p>
      ) : isLoading ? (
        <p className="py-10 text-sm text-slate-500">読み込み中...</p>
      ) : feedback.length === 0 ? (
        <p className="py-10 text-sm text-slate-500">
          まだお問い合わせやご要望はありません。
        </p>
      ) : (
        <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200 bg-white">
          {feedback.map((item) => (
            <article
              key={item.id}
              className="grid gap-3 px-4 py-5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:px-5"
            >
              <div>
                <span
                  className={`inline-flex h-6 items-center px-2 text-xs font-bold ${
                    item.kind === "inquiry"
                      ? "bg-sky-100 text-sky-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {item.kind === "inquiry" ? "お問い合わせ" : "ご要望"}
                </span>
                <time className="mt-2 block text-xs text-slate-400">
                  {new Date(item.created_at).toLocaleString("ja-JP")}
                </time>
                <span
                  className="mt-1 block truncate text-[10px] text-slate-400"
                  title={item.user_id}
                >
                  ID: {item.user_id}
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <MessageSquareText
                    className="size-4 shrink-0 text-slate-400"
                    aria-hidden
                  />
                  <h3 className="text-sm font-black text-slate-800">
                    {item.kind === "inquiry"
                      ? "お問い合わせ内容"
                      : "ご要望の内容"}
                  </h3>
                </div>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                  {item.body}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      {hasMore && (
        <button
          type="button"
          disabled={isValidating}
          onClick={() => void setSize(size + 1)}
          className="mt-5 h-11 w-full cursor-pointer border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:cursor-wait disabled:opacity-50"
        >
          {isValidating ? "読み込み中..." : "さらに読み込む"}
        </button>
      )}
    </section>
  );
};
