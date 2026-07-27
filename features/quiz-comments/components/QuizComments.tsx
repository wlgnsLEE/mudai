"use client";

import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Flag,
  LoaderCircle,
  MessageSquare,
  Send,
  Trash2,
  X,
} from "lucide-react";

import { ApiError } from "@/lib/api/client";
import type {
  CommentReportReason,
  QuizComment,
} from "@/types/api";
import { useQuizComments } from "../hooks/useQuizComments";

const REPORT_REASONS: Array<{
  value: CommentReportReason;
  label: string;
}> = [
  { value: "inappropriate", label: "不適切な内容" },
  { value: "spam", label: "スパム・荒らし" },
  { value: "harassment", label: "誹謗中傷・嫌がらせ" },
  { value: "other", label: "その他" },
];

type QuizCommentsProps = {
  quizId: number;
};

type CommentActionModalProps = {
  comment: QuizComment;
  mode: "delete" | "report";
  isSubmitting: boolean;
  errorMessage: string;
  onClose: () => void;
  onDelete: (password: string) => Promise<void>;
  onReport: (
    reason: CommentReportReason,
    message: string,
  ) => Promise<void>;
};

const CommentActionModal = ({
  comment,
  mode,
  isSubmitting,
  errorMessage,
  onClose,
  onDelete,
  onReport,
}: CommentActionModalProps) => {
  const [password, setPassword] = useState("");
  const [reason, setReason] =
    useState<CommentReportReason>("inappropriate");
  const [message, setMessage] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (mode === "delete") {
      void onDelete(password);
      return;
    }

    void onReport(reason, message);
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`comment-${mode}-title`}
    >
      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-md rounded-md bg-white p-6 shadow-xl dark:bg-zinc-800"
      >
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="absolute right-2 top-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 disabled:opacity-50 dark:text-zinc-300 dark:hover:bg-zinc-700"
          aria-label="閉じる"
        >
          <X className="h-5 w-5" />
        </button>

        <h3
          id={`comment-${mode}-title`}
          className="pr-10 text-lg font-bold text-slate-800 dark:text-zinc-100"
        >
          {mode === "delete" ? "コメントを削除" : "コメントを報告"}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-slate-500 dark:text-zinc-300">
          {comment.nickname}: {comment.body}
        </p>

        {mode === "delete" ? (
          <div className="mt-5">
            <label
              htmlFor={`comment-delete-password-${comment.id}`}
              className="mb-2 block text-sm font-bold text-slate-700 dark:text-zinc-200"
            >
              コメント作成時のパスワード
            </label>
            <input
              id={`comment-delete-password-${comment.id}`}
              type="password"
              minLength={4}
              maxLength={100}
              required
              autoFocus
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm outline-none focus:border-sky-500 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>
        ) : (
          <>
            <div className="mt-5">
              <label
                htmlFor={`comment-report-reason-${comment.id}`}
                className="mb-2 block text-sm font-bold text-slate-700 dark:text-zinc-200"
              >
                理由
              </label>
              <select
                id={`comment-report-reason-${comment.id}`}
                value={reason}
                onChange={(event) =>
                  setReason(event.target.value as CommentReportReason)
                }
                className="min-h-11 w-full cursor-pointer rounded-md border border-slate-300 bg-white px-3 text-sm outline-none focus:border-sky-500 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
              >
                {REPORT_REASONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4">
              <label
                htmlFor={`comment-report-message-${comment.id}`}
                className="mb-2 block text-sm font-bold text-slate-700 dark:text-zinc-200"
              >
                詳細 <span className="font-medium text-slate-400">任意</span>
              </label>
              <textarea
                id={`comment-report-message-${comment.id}`}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={1000}
                rows={4}
                className="w-full resize-none rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
          </>
        )}

        {errorMessage && (
          <p className="mt-4 text-sm font-medium text-rose-600">
            {errorMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className={`mt-5 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md font-bold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
            mode === "delete"
              ? "bg-rose-600 hover:bg-rose-700"
              : "bg-slate-700 hover:bg-slate-800"
          }`}
        >
          {isSubmitting && <LoaderCircle className="h-4 w-4 animate-spin" />}
          {mode === "delete" ? "削除する" : "報告する"}
        </button>
      </form>
    </div>
  );
};

export const QuizComments = ({ quizId }: QuizCommentsProps) => {
  const {
    comments,
    hasMore,
    isLoading,
    isValidating,
    error,
    loadMore,
    createComment,
    deleteComment,
    reportComment,
  } = useQuizComments(quizId);
  const listRef = useRef<HTMLDivElement>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [body, setBody] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [formError, setFormError] = useState("");
  const [activeAction, setActiveAction] = useState<{
    comment: QuizComment;
    mode: "delete" | "report";
  } | null>(null);
  const [isActionSubmitting, setIsActionSubmitting] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    const root = listRef.current;
    const target = loadMoreRef.current;

    if (!root || !target || !hasMore) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          loadMore();
        }
      },
      {
        root,
        rootMargin: "80px 0px",
      },
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  const getActionErrorMessage = (caughtError: unknown) => {
    if (caughtError instanceof ApiError && caughtError.status === 403) {
      return "パスワードが正しくありません。";
    }

    if (caughtError instanceof ApiError && caughtError.status === 429) {
      return "操作が多すぎます。しばらくしてからお試しください。";
    }

    return "処理に失敗しました。もう一度お試しください。";
  };

  const handleCreateComment = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setFormError("");
    setIsCreating(true);

    try {
      await createComment({ nickname, password, body });
      setBody("");
      setPassword("");
    } catch (caughtError) {
      setFormError(getActionErrorMessage(caughtError));
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async (deletePassword: string) => {
    if (!activeAction) return;

    setActionError("");
    setIsActionSubmitting(true);

    try {
      await deleteComment(activeAction.comment.id, deletePassword);
      setActiveAction(null);
    } catch (caughtError) {
      setActionError(getActionErrorMessage(caughtError));
    } finally {
      setIsActionSubmitting(false);
    }
  };

  const handleReport = async (
    reason: CommentReportReason,
    message: string,
  ) => {
    if (!activeAction) return;

    setActionError("");
    setIsActionSubmitting(true);

    try {
      await reportComment(activeAction.comment.id, { reason, message });
      setActiveAction(null);
    } catch (caughtError) {
      setActionError(getActionErrorMessage(caughtError));
    } finally {
      setIsActionSubmitting(false);
    }
  };

  const openAction = (
    comment: QuizComment,
    mode: "delete" | "report",
  ) => {
    setActionError("");
    setActiveAction({ comment, mode });
  };

  return (
    <>
      <section className="w-full max-w-lg rounded-lg border border-slate-200 bg-white/95 p-5 shadow-lg dark:border-zinc-600 dark:bg-zinc-700">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-sky-600 dark:text-zinc-200" />
          <h2 className="text-lg font-extrabold text-slate-800 dark:text-zinc-100">
            コメント
          </h2>
        </div>

        <form
          onSubmit={handleCreateComment}
          className="mt-5 border-b border-slate-200 pb-5 dark:border-zinc-600"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`comment-nickname-${quizId}`}
                className="mb-1.5 block text-sm font-bold text-slate-700 dark:text-zinc-200"
              >
                ニックネーム
              </label>
              <input
                id={`comment-nickname-${quizId}`}
                value={nickname}
                onChange={(event) => setNickname(event.target.value)}
                minLength={1}
                maxLength={30}
                required
                className="min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm outline-none focus:border-sky-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              />
            </div>

            <div>
              <label
                htmlFor={`comment-password-${quizId}`}
                className="mb-1.5 block text-sm font-bold text-slate-700 dark:text-zinc-200"
              >
                削除用パスワード
              </label>
              <input
                id={`comment-password-${quizId}`}
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={4}
                maxLength={100}
                required
                autoComplete="new-password"
                className="min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm outline-none focus:border-sky-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              />
            </div>
          </div>

          <label
            htmlFor={`comment-body-${quizId}`}
            className="mb-1.5 mt-3 block text-sm font-bold text-slate-700 dark:text-zinc-200"
          >
            コメント
          </label>
          <textarea
            id={`comment-body-${quizId}`}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            minLength={1}
            maxLength={1000}
            required
            rows={3}
            className="w-full resize-none rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
          />

          <div className="mt-2 flex items-center justify-between gap-3">
            <p className="text-xs text-slate-400">{body.length}/1000</p>
            <button
              type="submit"
              disabled={isCreating}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md bg-sky-600 px-4 text-sm font-bold text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isCreating ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              投稿する
            </button>
          </div>

          {formError && (
            <p className="mt-3 text-sm font-medium text-rose-600">
              {formError}
            </p>
          )}
        </form>

        <div
          ref={listRef}
          className="mt-1 max-h-96 overflow-y-auto overscroll-contain"
        >
          {error ? (
            <p className="py-10 text-center text-sm text-rose-600">
              コメントを読み込めませんでした。
            </p>
          ) : isLoading ? (
            <div className="space-y-3 py-4" aria-label="コメントを読み込み中">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-24 animate-pulse rounded-md bg-slate-100 dark:bg-zinc-800"
                />
              ))}
            </div>
          ) : comments.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500 dark:text-zinc-300">
              まだコメントはありません。
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-zinc-600">
              {comments.map((comment) => (
                <article key={comment.id} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-words text-sm font-bold text-slate-800 dark:text-zinc-100">
                        {comment.nickname}
                      </p>
                      <time
                        dateTime={comment.created_at}
                        className="mt-0.5 block text-xs text-slate-400 dark:text-zinc-400"
                      >
                        {new Date(comment.created_at).toLocaleString("ja-JP")}
                      </time>
                    </div>

                    <div className="flex shrink-0 items-center">
                      <button
                        type="button"
                        onClick={() => openAction(comment, "report")}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center text-slate-400 hover:text-amber-600"
                        aria-label={`${comment.nickname}のコメントを報告`}
                        title="報告"
                      >
                        <Flag className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openAction(comment, "delete")}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center text-slate-400 hover:text-rose-600"
                        aria-label={`${comment.nickname}のコメントを削除`}
                        title="削除"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600 dark:text-zinc-200">
                    {comment.body}
                  </p>
                </article>
              ))}

              <div
                ref={loadMoreRef}
                className="flex min-h-12 items-center justify-center"
                aria-hidden={!hasMore}
              >
                {isValidating && (
                  <LoaderCircle className="h-5 w-5 animate-spin text-slate-400" />
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {activeAction && (
        <CommentActionModal
          key={`${activeAction.mode}-${activeAction.comment.id}`}
          comment={activeAction.comment}
          mode={activeAction.mode}
          isSubmitting={isActionSubmitting}
          errorMessage={actionError}
          onClose={() => setActiveAction(null)}
          onDelete={handleDelete}
          onReport={handleReport}
        />
      )}
    </>
  );
};
