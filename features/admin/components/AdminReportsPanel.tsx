"use client";

import { useMemo, useState } from "react";
import useSWRInfinite from "swr/infinite";

import {
  buildAdminReportListPath,
  getAdminReportListFromPath,
  updateAdminReportStatus,
} from "@/lib/api/reports";
import { sendAdminNotification } from "@/lib/api/notifications";
import type {
  NotificationKind,
  QuizReport,
  QuizReportStatus,
} from "@/types/api";

const REPORT_STATUS_OPTIONS: {
  label: string;
  value: QuizReportStatus | "all";
}[] = [
  { label: "未対応", value: "open" },
  { label: "確認中", value: "reviewing" },
  { label: "対応済み", value: "resolved" },
  { label: "却下", value: "dismissed" },
  { label: "すべて", value: "all" },
];

const REPORT_REASON_LABELS: Record<string, string> = {
  copyright: "著作権・権利侵害",
  inappropriate: "不適切な内容",
  spam: "スパム",
  wrong_content: "内容の誤り",
  other: "その他",
};

const REPORT_STATUS_LABELS: Record<QuizReportStatus, string> = {
  open: "未対応",
  reviewing: "確認中",
  resolved: "対応済み",
  dismissed: "却下",
};

type AdminReportsPanelProps = {
  accessToken: string | null;
};

type NotificationDraft = {
  kind: NotificationKind;
  title: string;
  body: string;
};

const EMPTY_NOTIFICATION_DRAFT: NotificationDraft = {
  kind: "message",
  title: "",
  body: "",
};

export const AdminReportsPanel = ({ accessToken }: AdminReportsPanelProps) => {
  const [reportStatus, setReportStatus] = useState<QuizReportStatus | "all">(
    "open",
  );
  const [actionReportId, setActionReportId] = useState<number | null>(null);
  const [sendingReportId, setSendingReportId] = useState<number | null>(null);
  const [adminNotes, setAdminNotes] = useState<Record<number, string>>({});
  const [notificationDrafts, setNotificationDrafts] = useState<
    Record<number, NotificationDraft>
  >({});
  const [notificationFeedback, setNotificationFeedback] = useState<
    Record<number, string>
  >({});
  const [message, setMessage] = useState("");

  const getKey = (
    pageIndex: number,
    previousPageData: {
      next_cursor: number | null;
      has_more: boolean;
    } | null,
  ) => {
    if (!accessToken) return null;

    if (previousPageData && !previousPageData.has_more) {
      return null;
    }

    const cursor = pageIndex === 0 ? null : previousPageData?.next_cursor;

    return [
      buildAdminReportListPath({
        limit: 50,
        cursor,
        status: reportStatus,
      }),
      accessToken,
    ] as const;
  };

  const { data, error, isLoading, size, setSize, mutate } = useSWRInfinite(
    getKey,
    ([path, token]) => getAdminReportListFromPath(path, token),
  );

  const reports: QuizReport[] = useMemo(() => {
    return data?.flatMap((page) => page.data) ?? [];
  }, [data]);

  const hasMore = data?.[data.length - 1]?.has_more ?? false;

  const handleChangeStatus = async (
    report: QuizReport,
    nextStatus: QuizReportStatus,
  ) => {
    if (!accessToken) return;

    const adminNote = adminNotes[report.id]?.trim() ?? "";

    try {
      setActionReportId(report.id);
      setMessage("");

      await updateAdminReportStatus(
        report.id,
        nextStatus,
        adminNote,
        accessToken,
      );

      await mutate();

      setMessage("報告ステータスを更新しました。");
    } catch (error) {
      console.error("admin report update error:", error);
      setMessage("報告ステータスの更新に失敗しました。");
    } finally {
      setActionReportId(null);
    }
  };

  const updateNotificationDraft = (
    reportId: number,
    patch: Partial<NotificationDraft>,
  ) => {
    setNotificationDrafts((prev) => ({
      ...prev,
      [reportId]: {
        ...(prev[reportId] ?? EMPTY_NOTIFICATION_DRAFT),
        ...patch,
      },
    }));
  };

  const handleSendNotification = async (report: QuizReport) => {
    if (!accessToken || !report.quizzes?.user_id) return;

    const draft = notificationDrafts[report.id] ?? EMPTY_NOTIFICATION_DRAFT;
    const title = draft.title.trim();
    const body = draft.body.trim();

    if (!title || !body) return;

    const kindLabel = draft.kind === "warning" ? "警告" : "通常メッセージ";

    if (
      !window.confirm(
        `${kindLabel}としてクイズの作成者に送信しますか？`,
      )
    ) {
      return;
    }

    try {
      setSendingReportId(report.id);
      setNotificationFeedback((prev) => ({ ...prev, [report.id]: "" }));

      await sendAdminNotification(
        report.id,
        { kind: draft.kind, title, body },
        accessToken,
      );

      setNotificationDrafts((prev) => ({
        ...prev,
        [report.id]: { ...EMPTY_NOTIFICATION_DRAFT },
      }));
      setNotificationFeedback((prev) => ({
        ...prev,
        [report.id]: "作成者にお知らせを送信しました。",
      }));
    } catch (error) {
      console.error("admin notification send error:", error);
      setNotificationFeedback((prev) => ({
        ...prev,
        [report.id]: "お知らせの送信に失敗しました。",
      }));
    } finally {
      setSendingReportId(null);
    }
  };

  return (
    <section className="mt-12">
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold text-rose-300">Reports</p>
          <h2 className="mt-1 text-2xl font-bold">報告されたクイズ</h2>
          <p className="mt-2 text-sm text-slate-400">
            ユーザーからの報告を確認し、対応状況を更新できます。
          </p>
        </div>

        <select
          value={reportStatus}
          onChange={(event) =>
            setReportStatus(event.target.value as QuizReportStatus | "all")
          }
          className="rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none focus:border-rose-400"
        >
          {REPORT_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {message && (
        <p className="mb-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200">
          {message}
        </p>
      )}

      {error ? (
        <p className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-100">
          報告一覧の読み込みに失敗しました。
        </p>
      ) : isLoading ? (
        <p className="text-slate-300">報告を読み込んでいます...</p>
      ) : reports.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
          該当する報告はありません。
        </p>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => {
            const quiz = report.quizzes;
            const isProcessing = actionReportId === report.id;
            const isSending = sendingReportId === report.id;
            const notificationDraft =
              notificationDrafts[report.id] ?? EMPTY_NOTIFICATION_DRAFT;

            return (
              <article
                key={report.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-5"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-rose-500/15 px-3 py-1 text-xs font-bold text-rose-200">
                        {REPORT_REASON_LABELS[report.reason] ?? report.reason}
                      </span>

                      <span className="rounded-full bg-slate-500/20 px-3 py-1 text-xs font-bold text-slate-200">
                        {REPORT_STATUS_LABELS[report.status]}
                      </span>

                      <span className="text-xs text-slate-500">
                        report #{report.id}
                      </span>
                    </div>

                    <h3 className="mt-3 text-lg font-bold text-white">
                      {quiz?.title ?? `Quiz #${report.quiz_id}`}
                    </h3>

                    <p className="mt-1 text-sm text-slate-400">
                      quiz #{report.quiz_id}
                      {quiz?.is_public === false ? " / 非公開" : ""}
                    </p>

                    {report.message ? (
                      <p className="mt-4 whitespace-pre-wrap rounded-xl bg-slate-950/60 p-4 text-sm text-slate-200">
                        {report.message}
                      </p>
                    ) : (
                      <p className="mt-4 text-sm text-slate-500">
                        詳細メッセージはありません。
                      </p>
                    )}
                  </div>

                  <div className="text-xs text-slate-500">
                    {new Date(report.created_at).toLocaleString("ja-JP")}
                  </div>
                </div>

                <div className="mt-5">
                  <label className="mb-2 block text-xs font-bold text-slate-300">
                    管理者メモ
                  </label>

                  <textarea
                    value={adminNotes[report.id] ?? report.admin_note ?? ""}
                    maxLength={1000}
                    onChange={(event) =>
                      setAdminNotes((prev) => ({
                        ...prev,
                        [report.id]: event.target.value.slice(0, 1000),
                      }))
                    }
                    rows={3}
                    disabled={isProcessing}
                    placeholder="対応内容や判断理由を記録できます。"
                    className="w-full resize-none rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-slate-100 outline-none focus:border-rose-400 disabled:opacity-50"
                  />
                </div>

                <div className="mt-5 border-t border-white/10 pt-5">
                  <div className="mb-3">
                    <p className="text-xs font-bold text-slate-200">
                      作成者へのお知らせ
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      管理者メモとは別に、クイズの作成者へ表示されます。
                    </p>
                  </div>

                  {quiz?.user_id ? (
                    <div className="space-y-3">
                      <div className="inline-flex border border-white/10 bg-slate-950 p-1">
                        {(
                          [
                            ["message", "通常メッセージ"],
                            ["warning", "警告"],
                          ] as const
                        ).map(([kind, label]) => (
                          <button
                            key={kind}
                            type="button"
                            aria-pressed={notificationDraft.kind === kind}
                            disabled={isSending}
                            onClick={() =>
                              updateNotificationDraft(report.id, { kind })
                            }
                            className={`px-3 py-2 text-xs font-bold transition ${
                              notificationDraft.kind === kind
                                ? kind === "warning"
                                  ? "bg-rose-500 text-white"
                                  : "bg-sky-500 text-white"
                                : "text-slate-400 hover:text-white"
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>

                      <input
                        value={notificationDraft.title}
                        onChange={(event) =>
                          updateNotificationDraft(report.id, {
                            title: event.target.value.slice(0, 120),
                          })
                        }
                        disabled={isSending}
                        maxLength={120}
                        placeholder="お知らせのタイトル"
                        className="w-full border border-white/10 bg-slate-950 px-4 py-3 text-sm text-slate-100 outline-none focus:border-sky-400 disabled:opacity-50"
                      />

                      <textarea
                        value={notificationDraft.body}
                        onChange={(event) =>
                          updateNotificationDraft(report.id, {
                            body: event.target.value.slice(0, 2000),
                          })
                        }
                        disabled={isSending}
                        maxLength={2000}
                        rows={4}
                        placeholder="作成者に伝える内容を入力してください。"
                        className="w-full resize-none border border-white/10 bg-slate-950 px-4 py-3 text-sm text-slate-100 outline-none focus:border-sky-400 disabled:opacity-50"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-slate-500">
                          {notificationDraft.body.length}/2000
                        </p>
                        <button
                          type="button"
                          disabled={
                            isSending ||
                            !notificationDraft.title.trim() ||
                            !notificationDraft.body.trim()
                          }
                          onClick={() => void handleSendNotification(report)}
                          className="bg-sky-500 px-4 py-2 text-xs font-bold text-white hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isSending ? "送信中..." : "作成者に送信"}
                        </button>
                      </div>

                      {notificationFeedback[report.id] && (
                        <p className="text-xs font-semibold text-slate-300">
                          {notificationFeedback[report.id]}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">
                      作成者情報がないため、お知らせを送信できません。
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleChangeStatus(report, "reviewing")}
                    className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/10 disabled:opacity-50"
                  >
                    確認中にする
                  </button>

                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleChangeStatus(report, "resolved")}
                    className="rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-400 disabled:opacity-50"
                  >
                    対応済みにする
                  </button>

                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleChangeStatus(report, "dismissed")}
                    className="rounded-lg bg-slate-600 px-3 py-2 text-xs font-bold text-white hover:bg-slate-500 disabled:opacity-50"
                  >
                    却下する
                  </button>

                  {quiz && (
                    <a
                      href={`/quiz?id=${report.quiz_id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/10"
                    >
                      クイズを開く
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {hasMore && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setSize(size + 1)}
            className="rounded-xl bg-rose-500 px-5 py-3 text-sm font-bold text-white hover:bg-rose-400"
          >
            報告をもっと見る
          </button>
        </div>
      )}
    </section>
  );
};
