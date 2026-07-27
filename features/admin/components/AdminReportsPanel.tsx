"use client";

import { useMemo, useState } from "react";
import {
  BellRing,
  ExternalLink,
  Flag,
  LoaderCircle,
} from "lucide-react";
import useSWRInfinite from "swr/infinite";

import { sendAdminNotification } from "@/lib/api/notifications";
import {
  buildAdminReportListPath,
  getAdminReportListFromPath,
  updateAdminReportStatus,
} from "@/lib/api/reports";
import type {
  NotificationKind,
  QuizReport,
  QuizReportStatus,
} from "@/types/api";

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
  copyright: "著作権・権利侵害",
  inappropriate: "不適切な内容",
  spam: "スパム",
  wrong_content: "内容の誤り",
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

type NotificationDraft = {
  kind: NotificationKind;
  title: string;
  body: string;
};

const EMPTY_DRAFT: NotificationDraft = {
  kind: "message",
  title: "",
  body: "",
};

export function AdminReportsPanel({
  accessToken,
}: {
  accessToken: string | null;
}) {
  const [reportStatus, setReportStatus] = useState<
    QuizReportStatus | "all"
  >("open");
  const [actionReportId, setActionReportId] = useState<number | null>(null);
  const [sendingReportId, setSendingReportId] = useState<number | null>(null);
  const [adminNotes, setAdminNotes] = useState<Record<number, string>>({});
  const [drafts, setDrafts] = useState<Record<number, NotificationDraft>>({});
  const [feedback, setFeedback] = useState<Record<number, string>>({});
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
      buildAdminReportListPath({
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
      ([path, token]) => getAdminReportListFromPath(path, token),
    );

  const reports: QuizReport[] = useMemo(
    () => data?.flatMap((page) => page.data) ?? [],
    [data],
  );
  const hasMore = data?.[data.length - 1]?.has_more ?? false;

  const updateDraft = (
    reportId: number,
    patch: Partial<NotificationDraft>,
  ) => {
    setDrafts((current) => ({
      ...current,
      [reportId]: {
        ...(current[reportId] ?? EMPTY_DRAFT),
        ...patch,
      },
    }));
  };

  const handleChangeStatus = async (
    report: QuizReport,
    nextStatus: QuizReportStatus,
  ) => {
    if (!accessToken) return;

    try {
      setActionReportId(report.id);
      setMessage("");
      await updateAdminReportStatus(
        report.id,
        nextStatus,
        adminNotes[report.id]?.trim() ?? report.admin_note ?? "",
        accessToken,
      );
      await mutate();
      setMessage("クイズ報告のステータスを更新しました。");
    } catch (updateError) {
      console.error("admin report update error:", updateError);
      setMessage("クイズ報告の更新に失敗しました。");
    } finally {
      setActionReportId(null);
    }
  };

  const handleSendNotification = async (report: QuizReport) => {
    if (!accessToken || !report.quizzes?.user_id) return;

    const draft = drafts[report.id] ?? EMPTY_DRAFT;
    if (!draft.title.trim() || !draft.body.trim()) return;
    if (!window.confirm("クイズの作成者にお知らせを送信しますか？")) return;

    try {
      setSendingReportId(report.id);
      setFeedback((current) => ({ ...current, [report.id]: "" }));
      await sendAdminNotification(
        report.id,
        {
          kind: draft.kind,
          title: draft.title.trim(),
          body: draft.body.trim(),
        },
        accessToken,
      );
      setDrafts((current) => ({
        ...current,
        [report.id]: { ...EMPTY_DRAFT },
      }));
      setFeedback((current) => ({
        ...current,
        [report.id]: "作成者にお知らせを送信しました。",
      }));
    } catch (sendError) {
      console.error("admin notification send error:", sendError);
      setFeedback((current) => ({
        ...current,
        [report.id]: "お知らせの送信に失敗しました。",
      }));
    } finally {
      setSendingReportId(null);
    }
  };

  return (
    <section aria-labelledby="quiz-reports-title">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-black text-rose-600">QUIZ REPORTS</p>
          <h2
            id="quiz-reports-title"
            className="mt-1 text-xl font-black text-slate-900"
          >
            クイズへの報告
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            内容を確認し、公開状態や作成者への連絡を判断できます。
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
        <PanelMessage tone="error">報告の読み込みに失敗しました。</PanelMessage>
      ) : isLoading ? (
        <PanelMessage>
          <LoaderCircle className="size-5 animate-spin" aria-hidden />
          読み込んでいます...
        </PanelMessage>
      ) : reports.length === 0 ? (
        <PanelMessage>
          <Flag className="size-7 text-slate-400" aria-hidden />
          該当するクイズ報告はありません。
        </PanelMessage>
      ) : (
        <div className="mt-5 divide-y divide-slate-200 border border-slate-200 bg-white">
          {reports.map((report) => {
            const quiz = report.quizzes;
            const isProcessing = actionReportId === report.id;
            const isSending = sendingReportId === report.id;
            const draft = drafts[report.id] ?? EMPTY_DRAFT;

            return (
              <article key={report.id} className="p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">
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
                    <h3 className="mt-3 break-words text-base font-black text-slate-900">
                      {quiz?.title ?? `Quiz #${report.quiz_id}`}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      quiz #{report.quiz_id}
                      {quiz?.is_public === false ? " · 非公開" : ""}
                    </p>
                  </div>
                  <time className="shrink-0 text-xs text-slate-400">
                    {new Date(report.created_at).toLocaleString("ja-JP")}
                  </time>
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.65fr)]">
                  <div>
                    <p className="text-xs font-bold text-slate-500">
                      報告者の補足
                    </p>
                    <p className="mt-2 whitespace-pre-wrap break-words border-l-4 border-slate-300 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-700">
                      {report.message || "補足メッセージはありません。"}
                    </p>

                    <label className="mt-4 block text-xs font-bold text-slate-500">
                      管理者メモ
                      <textarea
                        value={
                          adminNotes[report.id] ?? report.admin_note ?? ""
                        }
                        maxLength={1000}
                        rows={3}
                        disabled={isProcessing}
                        onChange={(event) =>
                          setAdminNotes((current) => ({
                            ...current,
                            [report.id]: event.target.value,
                          }))
                        }
                        placeholder="対応内容や判断理由"
                        className="mt-2 w-full resize-none border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal text-slate-800 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100 disabled:opacity-50"
                      />
                    </label>
                  </div>

                  <div className="border-t border-slate-200 pt-4 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
                    <div className="flex items-center gap-2">
                      <BellRing className="size-4 text-sky-700" aria-hidden />
                      <p className="text-xs font-black text-slate-700">
                        作成者へのお知らせ
                      </p>
                    </div>

                    {quiz?.user_id ? (
                      <div className="mt-3 space-y-2.5">
                        <select
                          value={draft.kind}
                          disabled={isSending}
                          onChange={(event) =>
                            updateDraft(report.id, {
                              kind: event.target.value as NotificationKind,
                            })
                          }
                          className="h-9 w-full border border-slate-300 bg-white px-3 text-xs text-slate-800"
                        >
                          <option value="message">通常メッセージ</option>
                          <option value="warning">警告</option>
                        </select>
                        <input
                          value={draft.title}
                          maxLength={120}
                          disabled={isSending}
                          onChange={(event) =>
                            updateDraft(report.id, {
                              title: event.target.value,
                            })
                          }
                          placeholder="タイトル"
                          className="h-9 w-full border border-slate-300 px-3 text-xs outline-none focus:border-sky-500"
                        />
                        <textarea
                          value={draft.body}
                          maxLength={2000}
                          rows={3}
                          disabled={isSending}
                          onChange={(event) =>
                            updateDraft(report.id, {
                              body: event.target.value,
                            })
                          }
                          placeholder="作成者に伝える内容"
                          className="w-full resize-none border border-slate-300 px-3 py-2 text-xs outline-none focus:border-sky-500"
                        />
                        <button
                          type="button"
                          disabled={
                            isSending ||
                            !draft.title.trim() ||
                            !draft.body.trim()
                          }
                          onClick={() => void handleSendNotification(report)}
                          className="w-full bg-sky-600 px-3 py-2 text-xs font-bold text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isSending ? "送信中..." : "作成者に送信"}
                        </button>
                        {feedback[report.id] && (
                          <p className="text-xs font-semibold text-slate-600">
                            {feedback[report.id]}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="mt-3 text-xs leading-5 text-slate-500">
                        作成者情報がないため送信できません。
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  <StatusButton
                    tone="reviewing"
                    disabled={isProcessing}
                    onClick={() => void handleChangeStatus(report, "reviewing")}
                  >
                    確認中にする
                  </StatusButton>
                  <StatusButton
                    tone="resolved"
                    disabled={isProcessing}
                    onClick={() => void handleChangeStatus(report, "resolved")}
                  >
                    対応済みにする
                  </StatusButton>
                  <StatusButton
                    tone="dismissed"
                    disabled={isProcessing}
                    onClick={() => void handleChangeStatus(report, "dismissed")}
                  >
                    却下する
                  </StatusButton>
                  {quiz && (
                    <a
                      href={`/quiz/${quiz.public_id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      クイズを開く
                      <ExternalLink className="size-3.5" aria-hidden />
                    </a>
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
            className="border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:border-sky-400 hover:text-sky-700 disabled:opacity-50"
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
