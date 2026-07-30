"use client";

import { useEffect, useState } from "react";
import { CircleCheck, MessageSquareText, Send, X } from "lucide-react";

import { createUserFeedback } from "@/lib/api/feedback";
import type { UserFeedbackKind } from "@/types/api";

type FeedbackModalProps = {
  accessToken: string;
  onClose: () => void;
};

const FEEDBACK_OPTIONS: {
  value: UserFeedbackKind;
  label: string;
}[] = [
  { value: "inquiry", label: "お問い合わせ" },
  { value: "request", label: "ご要望" },
];

export const FeedbackModal = ({ accessToken, onClose }: FeedbackModalProps) => {
  const [kind, setKind] = useState<UserFeedbackKind>("inquiry");
  const [body, setBody] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const normalizedBody = body.trim();
  const canSubmit = normalizedBody.length > 0 && !isSubmitting;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isSubmitting, onClose]);

  const handleSubmit = async () => {
    if (!canSubmit) return;

    try {
      setIsSubmitting(true);
      setErrorMessage("");
      setSuccessMessage("");

      await createUserFeedback(
        {
          kind,
          body: normalizedBody,
        },
        accessToken,
      );

      setBody("");
      setSuccessMessage("送信しました。貴重なご意見ありがとうございます。");
    } catch (error) {
      console.error("feedback submit error:", error);
      setErrorMessage(
        "送信に失敗しました。時間をおいてもう一度お試しください。",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-md rounded-md bg-white px-3 py-5 shadow-2xl">
        <div className="flex items-start gap-3 pr-8">
          <div>
            <h2
              id="feedback-modal-title"
              className="text-lg font-extrabold text-slate-800"
            >
              お問い合わせ・ご要望
            </h2>
            <p className="mt-1 text-sm leading-5 text-slate-500">
              サービスについてお気づきの点をお聞かせください。
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="absolute right-2 top-2 flex size-9 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="閉じる"
        >
          <X className="size-5 stroke-3" aria-hidden />
        </button>

        <label className="mt-6 block">
          <span className="mb-2 block text-sm font-medium text-slate-700">
            種類
          </span>
          <select
            value={kind}
            disabled={isSubmitting}
            onChange={(event) =>
              setKind(event.target.value as UserFeedbackKind)
            }
            className="h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
          >
            {FEEDBACK_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="mt-4 block">
          <span className="mb-2 flex items-center justify-between gap-3 text-sm font-medium text-slate-700">
            内容
            <span className="text-xs font-medium text-slate-400">
              {body.length}/2000
            </span>
          </span>
          <textarea
            value={body}
            maxLength={2000}
            rows={7}
            disabled={isSubmitting}
            onChange={(event) => {
              setBody(event.target.value);
              setSuccessMessage("");
            }}
            placeholder="お問い合わせやご要望の内容を入力してください"
            className="w-full resize-none rounded-md border border-slate-300 bg-white px-3 py-3 text-sm leading-6 text-slate-700 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
          />
        </label>

        {errorMessage && (
          <p className="mt-3 text-sm font-semibold text-rose-600">
            {errorMessage}
          </p>
        )}

        {successMessage && (
          <p className="mt-3 flex items-center gap-2 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
            <CircleCheck className="size-4 shrink-0" aria-hidden />
            {successMessage}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-11 cursor-pointer rounded-md border border-slate-300 px-4 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={!canSubmit}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-slate-900 px-5 text-sm font-bold text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <Send className="size-4" aria-hidden />
            {isSubmitting ? "送信中..." : "送信する"}
          </button>
        </div>
      </div>
    </div>
  );
};
