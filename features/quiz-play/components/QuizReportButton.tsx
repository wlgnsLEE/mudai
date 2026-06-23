"use client";

import { useState } from "react";
import { Flag, X } from "lucide-react";

import { ApiError } from "@/lib/api/client";
import { createQuizReport } from "@/lib/api/reports";
import { supabase } from "@/lib/supabase";
import type { QuizReportReason } from "@/types/api";
import type { ShowQuizAlert } from "@/features/quiz-play/types";

const REPORT_REASONS: {
  value: QuizReportReason;
  label: string;
}[] = [
  { value: "copyright", label: "著作権・権利侵害の可能性" },
  { value: "inappropriate", label: "不適切な内容" },
  { value: "spam", label: "スパム・荒らし" },
  { value: "wrong_content", label: "問題や答えが間違っている" },
  { value: "other", label: "その他" },
];

type QuizReportButtonProps = {
  quizId: number;
  showAlert: ShowQuizAlert;
};

export const QuizReportButton = ({
  quizId,
  showAlert,
}: QuizReportButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState<QuizReportReason>("wrong_content");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const closeModal = () => {
    if (isSubmitting) return;

    setIsOpen(false);
    setReason("wrong_content");
    setMessage("");
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        closeModal();

        showAlert({
          title: "ログインが必要です",
          message: "クイズを報告するにはログインしてください。",
          type: "info",
        });

        return;
      }

      await createQuizReport(
        quizId,
        reason,
        message.trim(),
        session.access_token,
      );

      closeModal();

      showAlert({
        title: "報告しました",
        message: "ご報告ありがとうございます。管理者が内容を確認します。",
        type: "success",
      });
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        closeModal();

        showAlert({
          title: "報告済みです",
          message: "このクイズはすでに報告されています。",
          type: "info",
        });

        return;
      }

      if (error instanceof ApiError && error.status === 400) {
        closeModal();

        showAlert({
          title: "報告できません",
          message: error.message,
          type: "error",
        });

        return;
      }

      showAlert({
        title: "報告に失敗しました",
        message: "時間をおいてもう一度お試しください。",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="mt-4 inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white/70 px-4 py-2 text-xs font-bold text-slate-500 shadow-sm transition hover:bg-slate-100 dark:border-zinc-600 dark:bg-zinc-800/70 dark:text-zinc-300 dark:hover:bg-zinc-700"
      >
        <Flag className="h-4 w-4" />
        このクイズを報告
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl dark:bg-zinc-800">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-slate-800 dark:text-zinc-100">
                  クイズを報告
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
                  著作権・不適切な内容・誤った問題などを管理者に知らせることができます。
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={isSubmitting}
                className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
                aria-label="報告モーダルを閉じる"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-zinc-200">
              理由
            </label>

            <select
              value={reason}
              onChange={(event) =>
                setReason(event.target.value as QuizReportReason)
              }
              disabled={isSubmitting}
              className="mb-4 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none focus:border-sky-400 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
            >
              {REPORT_REASONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-zinc-200">
              詳細メッセージ{" "}
              <span className="text-xs font-medium text-slate-400">
                任意・1000文字まで
              </span>
            </label>

            <textarea
              value={message}
              onChange={(event) =>
                setMessage(event.target.value.slice(0, 1000))
              }
              disabled={isSubmitting}
              rows={5}
              placeholder="例: 答えが違う、サムネイルが不適切、権利的に問題がありそう など"
              className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:border-sky-400 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
            />

            <p className="mt-2 text-right text-xs text-slate-400">
              {message.length}/1000
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={closeModal}
                disabled={isSubmitting}
                className="flex-1 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-700"
              >
                キャンセル
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 rounded-2xl bg-rose-500 px-4 py-3 text-sm font-bold text-white hover:bg-rose-600 disabled:opacity-50"
              >
                {isSubmitting ? "送信中..." : "報告する"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
