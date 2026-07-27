"use client";

import { useMemo, useState } from "react";
import {
  ExternalLink,
  Flag,
  LoaderCircle,
  MessageSquareText,
  Trash2,
} from "lucide-react";
import useSWRInfinite from "swr/infinite";

import {
  buildAdminCommentReportListPath,
  deleteAdminComment,
  getAdminCommentReportListFromPath,
  updateAdminCommentReportStatus,
} from "@/lib/api/reports";
import type { AdminCommentReport, QuizReportStatus } from "@/types/api";

const STATUS_OPTIONS: {
  label: string;
  value: QuizReportStatus | "all";
}[] = [
  { label: "未対応", value: "open" },
  { label: "確認中", value: "reviewing" },
  { label: "対応済み", value: "resolved" },
  { label: "却下", value: "dismissed" },
  { label: "すべて", value: "all" },
];

const REASON_LABELS: Record<string, string> = {
  inappropriate: "不適切な内容",
  spam: "スパム",
  harassment: "嫌がらせ",
  other: "その他",
};

const STATUS_LABELS: Record<QuizReportStatus, string> = {
  open: "未対応",
  reviewing: "確認中",
  resolved: "対応済み",
  dismissed: "却下",
};

const STATUS_STYLES: Record<QuizReportStatus, string> = {
  open: "border-rose-200 bg-rose-50 text-rose-700",
  reviewing: "border-amber-200 bg-amber-50 text-amber-700",
  resolved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  dismissed: "border-slate-200 bg-slate-100 text-slate-600",
};

type Props = {
  accessToken: string | null;
};

export function AdminCommentReportsPanel({ accessToken }: Props) {
  const [reportStatus, setReportStatus] = useState<
    QuizReportStatus | "all"
  >("open");
  const [actionReportId, setActionReportId] = useState<number | null>(null);
  const [deletingCommentId, setDeletingCommentId] = useState<number | null>(
    null,
  );
  const [message, setMessage] = useState("");

  const getKey = (
    pageIndex: number,
    previousPageData: {
      next_cursor: number | null;
      has_more: boolean;
    } | null,
  ) => {
    if (!accessToken) return null;
    if (previousPageData && !previousPageData.has_more) return null;

    const cursor = pageIndex === 0 ? null : previousPageData?.next_cursor;

    return [
      buildAdminCommentReportListPath({
        limit: 50,
        cursor,
        status: reportStatus,
      }),
      accessToken,
    ] as const;
  };

  const { data, error, isLoading, isValidating, size, setSize, mutate } =
    useSWRInfinite(
      getKey,
      ([path, token]) => getAdminCommentReportListFromPath(path, token),
    );

  const reports: AdminCommentReport[] = useMemo(
    () => data?.flatMap((page) => page.data) ?? [],
    [data],
  );
  const hasMore = data?.[data.length - 1]?.has_more ?? false;

  const handleChangeStatus = async (
    reportId: number,
    nextStatus: QuizReportStatus,
  ) => {
    if (!accessToken) return;

    try {
      setActionReportId(reportId);
      setMessage("");
      await updateAdminCommentReportStatus(
        reportId,
        nextStatus,
        accessToken,
      );
      await mutate();
      setMessage("コメント報告のステータスを更新しました。");
    } catch (updateError) {
      console.error("admin comment report update error:", updateError);
      setMessage("コメント報告の更新に失敗しました。");
    } finally {
      setActionReportId(null);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    if (!accessToken) return;

    const shouldDelete = window.confirm(
      "このコメントを削除しますか？削除後は元に戻せません。",
    );

    if (!shouldDelete) return;

    try {
      setDeletingCommentId(commentId);
      setMessage("");
      await deleteAdminComment(commentId, accessToken);
      await mutate();
      setMessage("コメントを削除しました。");
    } catch (deleteError) {
      console.error("admin comment delete error:", deleteError);
      setMessage("コメントの削除に失敗しました。");
    } finally {
      setDeletingCommentId(null);
    }
  };

  return (
    <section aria-labelledby="comment-reports-title">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-black text-rose-600">
            COMMENT REPORTS
          </p>
          <h2
            id="comment-reports-title"
            className="mt-1 text-xl font-black text-slate-900"
          >
            コメントへの報告
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            報告されたコメントの原文と、そのクイズを確認できます。
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm font-bold text-slate-600">
          状態
          <select
            value={reportStatus}
            onChange={(event) =>
              setReportStatus(
                event.target.value as QuizReportStatus | "all",
              )
            }
            className="h-10 min-w-32 border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {message && (
        <p
          role="status"
          className="mt-4 border-l-4 border-sky-500 bg-sky-50 px-4 py-3 text-sm font-semibold text-sky-800"
        >
          {message}
        </p>
      )}

      {error ? (
        <PanelMessage tone="error">
          コメント報告の読み込みに失敗しました。
        </PanelMessage>
      ) : isLoading ? (
        <PanelMessage>
          <LoaderCircle className="size-5 animate-spin" aria-hidden />
          読み込んでいます...
        </PanelMessage>
      ) : reports.length === 0 ? (
        <PanelMessage>
          <MessageSquareText className="size-7 text-slate-400" aria-hidden />
          <span>該当するコメント報告はありません。</span>
        </PanelMessage>
      ) : (
        <div className="mt-5 divide-y divide-slate-200 border border-slate-200 bg-white">
          {reports.map((report) => {
            const comment = report.quiz_comments;
            const quiz = comment?.quizzes;
            const isDeleting = deletingCommentId === comment?.id;
            const isProcessing =
              actionReportId === report.id || isDeleting;

            return (
              <article key={report.id} className="p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">
                      <Flag className="size-3.5" aria-hidden />
                      {REASON_LABELS[report.reason] ?? report.reason}
                    </span>
                    <span
                      className={`border px-2.5 py-1 text-xs font-bold ${STATUS_STYLES[report.status]}`}
                    >
                      {STATUS_LABELS[report.status]}
                    </span>
                    <span className="text-xs text-slate-400">
                      report #{report.id}
                    </span>
                  </div>
                  <time className="shrink-0 text-xs text-slate-400">
                    {new Date(report.created_at).toLocaleString("ja-JP")}
                  </time>
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px]">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-500">
                      報告されたコメント
                    </p>
                    <blockquote className="mt-2 whitespace-pre-wrap break-words border-l-4 border-slate-300 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-800">
                      {comment?.body ?? "削除されたコメントです。"}
                    </blockquote>
                    {comment && (
                      <p className="mt-2 text-xs text-slate-500">
                        {comment.nickname} ·{" "}
                        {new Date(comment.created_at).toLocaleString("ja-JP")}
                      </p>
                    )}

                    <p className="mt-4 text-xs font-bold text-slate-500">
                      報告者の補足
                    </p>
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                      {report.message || "補足メッセージはありません。"}
                    </p>
                  </div>

                  <aside className="border-t border-slate-200 pt-4 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
                    <p className="text-xs font-bold text-slate-500">
                      対象クイズ
                    </p>
                    <p className="mt-2 break-words text-sm font-black text-slate-900">
                      {quiz?.title ?? `Quiz #${comment?.quiz_id ?? "-"}`}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {quiz?.type ?? "タイプ不明"}
                      {quiz?.is_public === false ? " · 非公開" : ""}
                    </p>
                    {quiz && (
                      <a
                        href={`/quiz/${quiz.public_id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 hover:text-sky-900"
                      >
                        クイズを開く
                        <ExternalLink className="size-3.5" aria-hidden />
                      </a>
                    )}
                  </aside>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  <StatusButton
                    disabled={isProcessing}
                    onClick={() =>
                      void handleChangeStatus(report.id, "reviewing")
                    }
                    tone="reviewing"
                  >
                    確認中にする
                  </StatusButton>
                  <StatusButton
                    disabled={isProcessing}
                    onClick={() =>
                      void handleChangeStatus(report.id, "resolved")
                    }
                    tone="resolved"
                  >
                    対応済みにする
                  </StatusButton>
                  <StatusButton
                    disabled={isProcessing}
                    onClick={() =>
                      void handleChangeStatus(report.id, "dismissed")
                    }
                    tone="dismissed"
                  >
                    却下する
                  </StatusButton>
                  {comment && (
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => void handleDeleteComment(comment.id)}
                      className="ml-auto inline-flex items-center gap-1.5 border border-rose-300 bg-white px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isDeleting ? (
                        <LoaderCircle
                          className="size-3.5 animate-spin"
                          aria-hidden
                        />
                      ) : (
                        <Trash2 className="size-3.5" aria-hidden />
                      )}
                      {isDeleting ? "削除中..." : "コメントを削除"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {hasMore && (
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            disabled={isValidating}
            onClick={() => setSize(size + 1)}
            className="border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:border-sky-400 hover:text-sky-700 disabled:opacity-50"
          >
            {isValidating ? "読み込み中..." : "さらに読み込む"}
          </button>
        </div>
      )}
    </section>
  );
}

function PanelMessage({
  children,
  tone = "default",
}: {
  children: React.ReactNode;
  tone?: "default" | "error";
}) {
  return (
    <div
      className={`mt-5 flex min-h-44 flex-col items-center justify-center gap-3 border px-5 text-center text-sm font-semibold ${
        tone === "error"
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : "border-slate-200 bg-white text-slate-600"
      }`}
    >
      {children}
    </div>
  );
}

function StatusButton({
  children,
  disabled,
  onClick,
  tone,
}: {
  children: React.ReactNode;
  disabled: boolean;
  onClick: () => void;
  tone: "reviewing" | "resolved" | "dismissed";
}) {
  const toneClass = {
    reviewing: "border border-amber-300 bg-white text-amber-700 hover:bg-amber-50",
    resolved: "bg-emerald-600 text-white hover:bg-emerald-700",
    dismissed: "bg-slate-700 text-white hover:bg-slate-800",
  }[tone];

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`px-3 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${toneClass}`}
    >
      {children}
    </button>
  );
}
