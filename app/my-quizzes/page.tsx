"use client";

import useSWR from "swr";
import { deleteQuiz, getMyQuizzes } from "@/lib/api/quizzes";
import type { Quiz } from "@/types/api";
import { ApiError } from "@/lib/api/client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase"; //  진짜 DB 연동
import { motion, AnimatePresence } from "motion/react";
import { Play, Trash2, Plus, Edit2, Tag } from "lucide-react";
import { CustomAlert } from "@/components/custom_alert";
import Loader from "@/components/my_list_loader";

// 페이지 컴포넌트들
import { MyQuizzesHeader } from "@/features/my-quizzes/components/MyQuizzesHeader";
import { EmptyMyQuizzesScreen } from "@/features/my-quizzes/components/EmptyMyQuizzesScreen";
import { MyQuizzesStats } from "@/features/my-quizzes/components/MyQuizzesStats";

export default function MyQuizzesPage() {
  const router = useRouter();
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info" as "success" | "error" | "info",
    showCancel: false,
    onConfirm: () => {},
  });

  const closeAlert = () =>
    setAlertConfig((prev) => ({ ...prev, isOpen: false }));

  // 알림창 호출 헬퍼 함수
  const showAlert = (options: {
    title?: string;
    message: string;
    type?: "success" | "error" | "info";
    showCancel?: boolean;
    onConfirm?: () => void;
  }) => {
    setAlertConfig({
      isOpen: true,
      title: options.title || "",
      message: options.message,
      type: options.type || "info",
      showCancel: options.showCancel || false,
      onConfirm: options.onConfirm || closeAlert,
    });
  };

  useEffect(() => {
    const checkSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          showAlert({
            title: "ログインが必要",
            message: "ログインが必要です。",
            type: "info",
            onConfirm: () => {
              closeAlert();
              router.push("/login");
            },
          });
          return;
        }

        setAccessToken(session.access_token);
      } catch (error) {
        console.error("session check error:", error);
        showAlert({
          title: "エラー",
          message: "ログイン情報の確認に失敗しました。",
          type: "error",
        });
      } finally {
        setIsCheckingSession(false);
      }
    };

    checkSession();
  }, [router]);

  const {
    data: myQuizzesData,
    error: myQuizzesError,
    isLoading: isMyQuizzesLoading,
    mutate: mutateMyQuizzes,
  } = useSWR(
    accessToken ? ["/api/my-quizzes", accessToken] : null,
    ([, token]) => getMyQuizzes(token),
  );

  const quizzes: Quiz[] = myQuizzesData?.data ?? [];
  const loading = isCheckingSession || isMyQuizzesLoading;

  useEffect(() => {
    if (!myQuizzesError) return;

    if (myQuizzesError instanceof ApiError && myQuizzesError.status === 401) {
      showAlert({
        title: "ログインが必要",
        message: "もう一度ログインしてください。",
        type: "info",
        onConfirm: () => {
          closeAlert();
          router.push("/login");
        },
      });
      return;
    }

    showAlert({
      title: "エラー",
      message: "クイズの読み込みに失敗しました。",
      type: "error",
    });
  }, [myQuizzesError, router]);

  const executeDelete = async (quizId: number) => {
    closeAlert();

    try {
      if (!accessToken) {
        showAlert({
          title: "ログインが必要",
          message: "もう一度ログインしてください。",
          type: "info",
          onConfirm: () => {
            closeAlert();
            router.push("/login");
          },
        });
        return;
      }

      const result = await deleteQuiz(quizId, accessToken);

      if (result.status === "success") {
        showAlert({
          title: "削除完了",
          message: "削除しました！",
          type: "success",
        });

        mutateMyQuizzes();
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        showAlert({
          title: "ログインが必要",
          message: "もう一度ログインしてください。",
          type: "info",
          onConfirm: () => {
            closeAlert();
            router.push("/login");
          },
        });
        return;
      }

      if (error instanceof ApiError && error.status === 403) {
        showAlert({
          title: "アクセスできません",
          message: "このクイズを削除する権限がありません。",
          type: "error",
        });
        return;
      }

      if (error instanceof ApiError && error.status === 404) {
        showAlert({
          title: "見つかりません",
          message: "クイズが見つかりませんでした。",
          type: "error",
        });
        return;
      }

      showAlert({
        title: "エラー",
        message: "削除に失敗しました。",
        type: "error",
      });
    }
  };

  // 퀴즈 삭제 함수 (문제부터 먼저 지우는 폭포수 삭제 로직 완벽 유지)
  const handleDelete = async (quizId: number) => {
    showAlert({
      title: "クイズの削除",
      message: "本当に削除しますか？",
      type: "error",
      showCancel: true, // 취소 버튼 표시
      onConfirm: () => executeDelete(quizId), // 확인 시 진짜 삭제 실행
    });
  };

  const typeIcons: Record<string, string> = {
    画像: "🖼️",
    一部表示: "🔍",
    文字だけ: "🎵",
    動画: "🎬",
  };

  const typeColors: Record<string, string> = {
    画像: "from-blue-500 to-cyan-500",
    一部表示: "from-cyan-500 to-sky-500",
    文字だけ: "from-teal-500 to-cyan-500",
    動画: "from-blue-400 to-indigo-500",
  };

  //  로딩 화면
  if (loading) {
    return <Loader />;
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-back">
      {/* Header */}
      <MyQuizzesHeader />

      {/* Main Content */}
      <main className="relative z-10 px-3 sm:px-6 pb-20">
        <div className="max-w-6xl mx-auto">
          {quizzes.length === 0 ? (
            //  만든 퀴즈가 없을 때 화면
            <EmptyMyQuizzesScreen />
          ) : (
            <>
              {/* 내 퀴즈 통계 대시보드 */}
              <MyQuizzesStats quizzes={quizzes} />

              {/*  퀴즈 리스트 */}
              <motion.div
                className="space-y-4"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <AnimatePresence mode="popLayout">
                  {quizzes.map((quiz, index) => (
                    <motion.div
                      key={quiz.id}
                      className="bg-white backdrop-blur-xl rounded-2xl shadow-xl hover:shadow-2xl transition-all border border-white/50 overflow-hidden dark:bg-zinc-700 dark:border-zinc-600"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      whileHover={{ y: -6 }}
                      layout
                    >
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between p-3 pr-6 gap-4">
                        {/* 퀴즈 정보 */}
                        <div className="flex-1">
                          <div className="flex items-start gap-4">
                            {/* Thumbnail */}
                            <div className="relative overflow-hidden">
                              {quiz.thumbnail_url ? (
                                <img
                                  src={quiz.thumbnail_url}
                                  alt="thumbnail"
                                  className="w-48 h-28 object-cover relative z-10 rounded-xl bg-zinc-200 dark:bg-zinc-900"
                                />
                              ) : (
                                <div
                                  className={`flex-shrink-0 w-48 h-28 rounded-xl bg-gradient-to-br ${
                                    typeColors[quiz.type] ||
                                    "from-gray-400 to-gray-500"
                                  } dark:from-zinc-400 dark:to-zinc-600 flex items-center justify-center text-2xl shadow-lg`}
                                >
                                  {typeIcons[quiz.type] || "🎮"}
                                </div>
                              )}
                              {/* Plays Badge */}
                              <div className="absolute top-1 right-1 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-1.5 z-15">
                                <Play className="w-3 h-3 text-white fill-current" />
                                <span className="text-xs font-bold text-white">
                                  {quiz.plays}
                                </span>
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h2 className="text-xl font-black text-gray-800 mb-2 line-clamp-1 dark:text-zinc-200">
                                {quiz.title}
                              </h2>
                              <div className="flex flex-wrap items-center gap-3 mt-3">
                                <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-sky-100 to-sky-200 text-cyan-700 px-3 py-1 rounded-full text-xs font-bold dark:from-zinc-300 dark:to-zinc-400 dark:text-zinc-800">
                                  <Tag className="w-3 h-3" />
                                  {quiz.type}
                                </span>
                              </div>
                              {/* 태그 영역 */}
                              {quiz.tags && quiz.tags.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-3">
                                  {quiz.tags.map((tag: string) => (
                                    <span
                                      key={tag}
                                      className="text-xs font-bold bg-gray-100 text-gray-600 px-2.5 py-1 rounded-lg dark:bg-zinc-900 dark:text-zinc-300"
                                    >
                                      #{tag}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* 버튼들 (플레이 & 수정 & 삭제) */}
                        <div className="flex gap-3 md:flex-shrink-0">
                          <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="flex-1 md:flex-initial"
                          >
                            <Link
                              href={`/quiz?id=${quiz.id}`}
                              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-sky-400 to-blue-500 hover:from-blue-600 hover:to-sky-600 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md dark:from-zinc-100 dark:to-zinc-400 dark:hover:from-zinc-50 dark:hover:to-zinc-300 dark:text-zinc-700"
                            >
                              <Play className="w-4 h-4" />
                              <span>プレイ</span>
                            </Link>
                          </motion.div>

                          <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="flex-1 md:flex-initial"
                          >
                            <Link
                              href={`/create?edit=${quiz.id}`}
                              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-zinc-300 to-zinc-400 hover:from-zinc-100 hover:to-zinc-200 text-white hover:text-zinc-700 font-bold px-5 py-3 rounded-xl transition-all shadow-md dark:from-zinc-500 dark:to-zinc-600 dark:text-zinc-200 dark:hover:from-zinc-300 dark:hover:to-zinc-400 dark:hover:text-zinc-700"
                            >
                              <Edit2 className="w-4 h-4" />
                              <span className="inline">編集</span>
                            </Link>
                          </motion.div>

                          <motion.button
                            onClick={() => handleDelete(quiz.id)}
                            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white font-bold px-5 py-3 rounded-xl transition-all cursor-pointer dark:from-zinc-800 dark:to-zinc-950"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <Trash2 className="w-4 h-4" />
                            <span className="hidden sm:inline">削除</span>
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>

              {/* 하단 새 퀴즈 만들기 버튼 */}
              <motion.div
                className="mt-8 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-block"
                >
                  <Link
                    href="/create"
                    className="inline-flex items-center gap-2 bg-slate-100 backdrop-blur-md border border-white/30 text-slate-700 font-bold px-8 py-4 rounded-full hover:bg-white/30 shadow-lg transition-all dark:bg-zinc-950 dark:border-zinc-700 dark:text-zinc-300"
                  >
                    <Plus className="w-5 h-5" />
                    <span>新しいクイズを作成</span>
                  </Link>
                </motion.div>
              </motion.div>
            </>
          )}
        </div>
      </main>

      {/* Bottom Decorative Gradient */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-cyan-300 via-blue-300 to-indigo-300 dark:from-zinc-300 dark:via-zinc-500 dark:to-zinc-800"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.8, duration: 1 }}
      />

      <CustomAlert
        isOpen={alertConfig.isOpen}
        onClose={closeAlert}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        showCancel={alertConfig.showCancel}
        onConfirm={alertConfig.onConfirm}
      />
    </div>
  );
}
