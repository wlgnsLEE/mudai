"use client";

import { useEffect, useMemo, useState } from "react";
import useSWRInfinite from "swr/infinite";
import { useRouter } from "next/navigation";

import { ApiError } from "@/lib/api/client";
import {
  buildAdminQuizListPath,
  getAdminQuizListFromPath,
  updateAdminQuizVisibility,
} from "@/lib/api/admin";
import { supabase } from "@/lib/supabase";
import type { AdminQuizVisibility, Quiz } from "@/types/api";
import { AdminReportsPanel } from "@/features/admin/components/AdminReportsPanel";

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

    checkSession();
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

    if (previousPageData && !previousPageData.has_more) {
      return null;
    }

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

  const { data, error, isLoading, size, setSize, mutate } = useSWRInfinite(
    getKey,
    ([path, token]) => getAdminQuizListFromPath(path, token),
  );

  const quizzes: Quiz[] = useMemo(() => {
    return data?.flatMap((page) => page.data) ?? [];
  }, [data]);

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
    } catch (error) {
      console.error("admin visibility update error:", error);
      setMessage("操作に失敗しました。");
    } finally {
      setActionQuizId(null);
    }
  };

  if (isCheckingSession) {
    return (
      <main className="min-h-screen bg-slate-950 px-4 py-8 text-white">
        <p>ログイン状態を確認しています...</p>
      </main>
    );
  }

  if (error instanceof ApiError && error.status === 403) {
    return (
      <main className="min-h-screen bg-slate-950 px-4 py-8 text-white">
        <h1 className="text-2xl font-bold">権限がありません</h1>
        <p className="mt-3 text-slate-300">
          このページは管理者だけが利用できます。
        </p>
      </main>
    );
  }

  if (error instanceof ApiError && error.status === 401) {
    return (
      <main className="min-h-screen bg-slate-950 px-4 py-8 text-white">
        <h1 className="text-2xl font-bold">ログインが必要です</h1>
        <p className="mt-3 text-slate-300">もう一度ログインしてください。</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-white">
      <section className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-sm font-semibold text-violet-300">Mudai Admin</p>
          <h1 className="mt-2 text-3xl font-bold">管理者ダッシュボード</h1>
          <p className="mt-2 text-sm text-slate-400">
            公開中・非公開のクイズを確認し、必要に応じて公開状態を変更できます。
          </p>
        </div>

        <div className="mb-6 grid gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 md:grid-cols-[1fr_auto]">
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="タイトル・作者で検索"
            className="rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none focus:border-violet-400"
          />

          <select
            value={visibility}
            onChange={(event) =>
              setVisibility(event.target.value as AdminQuizVisibility)
            }
            className="rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none focus:border-violet-400"
          >
            {VISIBILITY_OPTIONS.map((option) => (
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

        {isLoading ? (
          <p className="text-slate-300">読み込み中...</p>
        ) : quizzes.length === 0 ? (
          <p className="text-slate-300">クイズがありません。</p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-white/10">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-white/10 text-slate-300">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">タイトル</th>
                  <th className="px-4 py-3">作者</th>
                  <th className="px-4 py-3">タイプ</th>
                  <th className="px-4 py-3">再生</th>
                  <th className="px-4 py-3">状態</th>
                  <th className="px-4 py-3">操作</th>
                </tr>
              </thead>
              <tbody>
                {quizzes.map((quiz) => (
                  <tr key={quiz.id} className="border-t border-white/10">
                    <td className="px-4 py-3 text-slate-400">{quiz.id}</td>
                    <td className="max-w-[280px] px-4 py-3">
                      <p className="truncate font-semibold">{quiz.title}</p>
                      <p className="truncate text-xs text-slate-500">
                        user: {quiz.user_id ?? "-"}
                      </p>
                    </td>
                    <td className="px-4 py-3">{quiz.author}</td>
                    <td className="px-4 py-3">{quiz.type}</td>
                    <td className="px-4 py-3">{quiz.plays}</td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          quiz.is_public
                            ? "rounded-full bg-emerald-500/15 px-3 py-1 text-xs text-emerald-200"
                            : "rounded-full bg-rose-500/15 px-3 py-1 text-xs text-rose-200"
                        }
                      >
                        {quiz.is_public ? "公開" : "非公開"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={actionQuizId === quiz.id}
                        onClick={() => handleToggleVisibility(quiz)}
                        className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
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
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => setSize(size + 1)}
              className="rounded-xl bg-violet-500 px-5 py-3 text-sm font-bold text-white hover:bg-violet-400"
            >
              もっと見る
            </button>
          </div>
        )}
        <AdminReportsPanel accessToken={accessToken} />
      </section>
    </main>
  );
}
