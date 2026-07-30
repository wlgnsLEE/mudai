"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Flag,
  LoaderCircle,
  Megaphone,
  MessageSquareText,
  MessageSquareWarning,
  Search,
  ShieldCheck,
} from "lucide-react";
import useSWRInfinite from "swr/infinite";

import { AppNavbar } from "@/components/app_navbar";
import { AdminCommentReportsPanel } from "@/features/admin/components/AdminCommentReportsPanel";
import { AdminAnnouncementsPanel } from "@/features/admin/components/AdminAnnouncementsPanel";
import { AdminFeedbackPanel } from "@/features/admin/components/AdminFeedbackPanel";
import { AdminReportsPanel } from "@/features/admin/components/AdminReportsPanel";
import {
  buildAdminQuizListPath,
  getAdminQuizListFromPath,
  updateAdminQuizVisibility,
} from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";
import { supabase } from "@/lib/supabase";
import type { AdminQuizVisibility, Quiz } from "@/types/api";

type AdminTab =
  | "quizzes"
  | "announcements"
  | "feedback"
  | "quiz-reports"
  | "comment-reports";

const TABS = [
  { value: "quizzes", label: "クイズ管理", icon: ShieldCheck },
  { value: "announcements", label: "全体のお知らせ", icon: Megaphone },
  { value: "feedback", label: "お問い合わせ", icon: MessageSquareText },
  { value: "quiz-reports", label: "クイズへの報告", icon: Flag },
  {
    value: "comment-reports",
    label: "コメントへの報告",
    icon: MessageSquareWarning,
  },
] satisfies {
  value: AdminTab;
  label: string;
  icon: typeof ShieldCheck;
}[];

const VISIBILITY_OPTIONS: {
  label: string;
  value: AdminQuizVisibility;
}[] = [
  { label: "すべて", value: "all" },
  { label: "公開", value: "public" },
  { label: "非公開", value: "private" },
];

export default function AdminPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("quizzes");
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [searchInput, setSearchInput] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [visibility, setVisibility] = useState<AdminQuizVisibility>("all");
  const [actionQuizId, setActionQuizId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const checkSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          router.push("/login");
          return;
        }

        setAccessToken(session.access_token);
      } finally {
        setIsCheckingSession(false);
      }
    };

    void checkSession();
  }, [router]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setSearchKeyword(searchInput.trim());
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [searchInput]);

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
      buildAdminQuizListPath({
        limit: 50,
        cursor,
        q: searchKeyword,
        visibility,
      }),
      accessToken,
    ] as const;
  };

  const { data, error, isLoading, isValidating, size, setSize, mutate } =
    useSWRInfinite(getKey, ([path, token]) =>
      getAdminQuizListFromPath(path, token),
    );

  const quizzes: Quiz[] = useMemo(
    () => data?.flatMap((page) => page.data) ?? [],
    [data],
  );
  const hasMore = data?.[data.length - 1]?.has_more ?? false;

  const handleToggleVisibility = async (quiz: Quiz) => {
    if (!accessToken) return;

    const nextIsPublic = !quiz.is_public;
    const confirmMessage = nextIsPublic
      ? "このクイズを公開に戻しますか？"
      : "このクイズを非公開にしますか？";

    if (!window.confirm(confirmMessage)) return;

    try {
      setActionQuizId(quiz.id);
      setMessage("");
      await updateAdminQuizVisibility(quiz.id, nextIsPublic, accessToken);
      await mutate();
      setMessage(
        nextIsPublic
          ? "クイズを公開に戻しました。"
          : "クイズを非公開にしました。",
      );
    } catch (updateError) {
      console.error("admin visibility update error:", updateError);
      setMessage("公開状態の変更に失敗しました。");
    } finally {
      setActionQuizId(null);
    }
  };

  if (isCheckingSession) {
    return <AdminStatePage message="ログイン状態を確認しています..." />;
  }

  if (error instanceof ApiError && error.status === 403) {
    return (
      <AdminStatePage
        title="権限がありません"
        message="このページは管理者だけが利用できます。"
      />
    );
  }

  if (error instanceof ApiError && error.status === 401) {
    return (
      <AdminStatePage
        title="ログインが必要です"
        message="もう一度ログインしてください。"
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <main className="mx-auto w-full max-w-7xl px-3 py-6 sm:px-6 sm:py-8">
        <header className="border-b border-slate-300 pb-6">
          <div className="flex items-start gap-4">
            <div className="flex size-13 shrink-0 items-center justify-center bg-slate-900 text-white">
              <ShieldCheck className="size-7" aria-hidden />
            </div>
            <div>
              <p className="text-xs font-black text-sky-700">Quiz-Home</p>
              <h1 className="mt-1 text-2xl font-extrabold text-slate-950 sm:text-3xl">
                Admin Dashboard
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                クイズ、お知らせ、お問い合わせ、ユーザーから届いた報告を管理します。
              </p>
            </div>
          </div>
        </header>

        <nav
          aria-label="管理メニュー"
          className="mt-6 overflow-x-auto border-b border-slate-300"
        >
          <div className="flex min-w-max">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.value;

              return (
                <button
                  key={tab.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveTab(tab.value)}
                  className={`relative flex h-12 items-center gap-2 px-4 text-sm font-bold transition ${
                    isActive
                      ? "bg-white text-slate-950"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                  }`}
                >
                  <Icon className="size-4" aria-hidden />
                  {tab.label}
                  {isActive && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-sky-600" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="mt-6">
          {activeTab === "quizzes" && (
            <QuizManagementPanel
              actionQuizId={actionQuizId}
              error={error}
              hasMore={hasMore}
              isLoading={isLoading}
              isValidating={isValidating}
              message={message}
              quizzes={quizzes}
              searchInput={searchInput}
              visibility={visibility}
              onLoadMore={() => setSize(size + 1)}
              onSearchInputChange={setSearchInput}
              onToggleVisibility={handleToggleVisibility}
              onVisibilityChange={setVisibility}
            />
          )}
          {activeTab === "quiz-reports" && (
            <AdminReportsPanel accessToken={accessToken} />
          )}
          {activeTab === "announcements" && (
            <AdminAnnouncementsPanel accessToken={accessToken} />
          )}
          {activeTab === "feedback" && (
            <AdminFeedbackPanel accessToken={accessToken} />
          )}
          {activeTab === "comment-reports" && (
            <AdminCommentReportsPanel accessToken={accessToken} />
          )}
        </div>
      </main>
    </div>
  );
}

type QuizManagementPanelProps = {
  actionQuizId: number | null;
  error: unknown;
  hasMore: boolean;
  isLoading: boolean;
  isValidating: boolean;
  message: string;
  quizzes: Quiz[];
  searchInput: string;
  visibility: AdminQuizVisibility;
  onLoadMore: () => void;
  onSearchInputChange: (value: string) => void;
  onToggleVisibility: (quiz: Quiz) => void;
  onVisibilityChange: (value: AdminQuizVisibility) => void;
};

function QuizManagementPanel({
  actionQuizId,
  error,
  hasMore,
  isLoading,
  isValidating,
  message,
  quizzes,
  searchInput,
  visibility,
  onLoadMore,
  onSearchInputChange,
  onToggleVisibility,
  onVisibilityChange,
}: QuizManagementPanelProps) {
  return (
    <section aria-labelledby="quiz-management-title">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-black text-sky-700">QUIZ MANAGEMENT</p>
        <h2
          id="quiz-management-title"
          className="mt-1 text-xl font-black text-slate-900"
        >
          クイズ管理
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          タイトルを検索し、公開状態を変更できます。
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">タイトルで検索</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <input
            value={searchInput}
            onChange={(event) => onSearchInputChange(event.target.value)}
            placeholder="タイトルで検索"
            className="h-11 w-full border border-slate-300 bg-white pl-10 pr-4 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
          />
        </label>
        <select
          value={visibility}
          aria-label="公開状態"
          onChange={(event) =>
            onVisibilityChange(event.target.value as AdminQuizVisibility)
          }
          className="h-11 border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 outline-none focus:border-sky-500"
        >
          {VISIBILITY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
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
        <div className="mt-5 border border-rose-200 bg-rose-50 px-5 py-8 text-center text-sm font-semibold text-rose-700">
          クイズ一覧の読み込みに失敗しました。
        </div>
      ) : isLoading ? (
        <div className="mt-5 flex min-h-44 items-center justify-center gap-2 border border-slate-200 bg-white text-sm font-semibold text-slate-500">
          <LoaderCircle className="size-5 animate-spin" aria-hidden />
          読み込んでいます...
        </div>
      ) : quizzes.length === 0 ? (
        <div className="mt-5 border border-slate-200 bg-white px-5 py-12 text-center text-sm font-semibold text-slate-500">
          条件に一致するクイズはありません。
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto border border-slate-200 bg-white">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">タイトル</th>
                <th className="px-4 py-3">タイプ</th>
                <th className="px-4 py-3">プレイ</th>
                <th className="px-4 py-3">状態</th>
                <th className="px-4 py-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {quizzes.map((quiz) => (
                <tr key={quiz.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-xs text-slate-400">
                    {quiz.id}
                  </td>
                  <td className="max-w-80 px-4 py-3">
                    <p className="truncate font-bold text-slate-900">
                      {quiz.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-400">
                      user: {quiz.user_id ?? "-"}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{quiz.type}</td>
                  <td className="px-4 py-3 tabular-nums text-slate-600">
                    {quiz.plays}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-bold ${
                        quiz.is_public
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-slate-200 bg-slate-100 text-slate-600"
                      }`}
                    >
                      {quiz.is_public ? (
                        <Eye className="size-3.5" aria-hidden />
                      ) : (
                        <EyeOff className="size-3.5" aria-hidden />
                      )}
                      {quiz.is_public ? "公開" : "非公開"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      disabled={actionQuizId === quiz.id}
                      onClick={() => onToggleVisibility(quiz)}
                      className="border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-sky-400 hover:text-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {actionQuizId === quiz.id
                        ? "処理中..."
                        : quiz.is_public
                          ? "非公開にする"
                          : "公開に戻す"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {hasMore && (
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            disabled={isValidating}
            onClick={onLoadMore}
            className="border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:border-sky-400 hover:text-sky-700 disabled:opacity-50"
          >
            {isValidating ? "読み込み中..." : "さらに読み込む"}
          </button>
        </div>
      )}
    </section>
  );
}

function AdminStatePage({
  title,
  message,
}: {
  title?: string;
  message: string;
}) {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <AppNavbar />
      <main className="mx-auto flex min-h-[calc(100vh-65px)] max-w-3xl items-center justify-center px-4">
        <div className="w-full border border-slate-200 bg-white px-6 py-12 text-center">
          <ShieldCheck className="mx-auto size-9 text-slate-400" aria-hidden />
          {title && (
            <h1 className="mt-4 text-xl font-black text-slate-900">{title}</h1>
          )}
          <p className={`${title ? "mt-2" : "mt-4"} text-sm text-slate-600`}>
            {message}
          </p>
        </div>
      </main>
    </div>
  );
}
