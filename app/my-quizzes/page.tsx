"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase"; //  진짜 DB 연동
import { motion, AnimatePresence } from "motion/react";
import {
  Home,
  BookOpen,
  Play,
  Trash2,
  Sparkles,
  Plus,
  Eye,
  Edit2,
  Tag,
} from "lucide-react";
import { CustomAlert } from "@/components/custom_alert";
import Loader from "@/components/my_list_loader";

export default function MyQuizzesPage() {
  const router = useRouter();
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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

  //  화면이 켜지면 내 퀴즈 목록 불러오기 (기존 로직 완벽 유지)
  useEffect(() => {
    fetchMyQuizzes();
  }, []);

  const fetchMyQuizzes = async () => {
    setLoading(true);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setLoading(false);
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

      const BACKEND_URL =
        process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

      const response = await fetch(`${BACKEND_URL}/api/my-quizzes`, {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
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

        throw new Error(`Failed to fetch my quizzes: ${response.status}`);
      }

      const result = await response.json();

      if (result.status === "success") {
        setQuizzes(result.data);
      } else {
        throw new Error(result.message || "Failed to fetch my quizzes");
      }
    } catch (error) {
      console.error("퀴즈 불러오기 에러:", error);
      showAlert({
        title: "エラー",
        message: "クイズの読み込みに失敗しました。",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const executeDelete = async (quizId: number) => {
    closeAlert();

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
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

      const BACKEND_URL =
        process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

      const response = await fetch(`${BACKEND_URL}/api/quizzes/${quizId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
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

        if (response.status === 403) {
          showAlert({
            title: "アクセスできません",
            message: "このクイズを削除する権限がありません。",
            type: "error",
          });
          return;
        }

        if (response.status === 404) {
          showAlert({
            title: "見つかりません",
            message: "クイズが見つかりませんでした。",
            type: "error",
          });
          return;
        }

        throw new Error(`Failed to delete quiz: ${response.status}`);
      }

      const result = await response.json();

      if (result.status === "success") {
        showAlert({
          title: "削除完了",
          message: "削除しました！",
          type: "success",
        });

        fetchMyQuizzes();
      } else {
        throw new Error(result.message || "Failed to delete quiz");
      }
    } catch (error) {
      console.error("削除エラー:", error);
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
      <motion.header
        className="relative z-10 p-6"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between text-slate-700 dark:text-zinc-300">
          <div>
            <motion.div
              className="flex items-center gap-3 mb-2"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <div className="bg-white/20 dark:bg-zinc-700 backdrop-blur-md p-2 rounded-2xl">
                <BookOpen className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h1 className="text-2xl sm:text-4xl font-black">マイクイズ</h1>
            </motion.div>
            <p className="text-xs sm:text-sm font-medium ml-12">
              あなたが作成したクイズ一覧
            </p>
          </div>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              href="/"
              className="group overflow-hidden flex items-center gap-2 bg-white backdrop-blur-lg px-5 py-3 rounded-full border border-white/30 text-slate-700 font-bold hover:bg-white/30 shadow-lg transition-all dark:bg-zinc-700 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-400 dark:hover:text-zinc-700"
            >
              <Home className="w-4 h-4 block origin-center transition-transform duration-500 ease-in-out sm:group-hover:translate-x-[3.5em] sm:group-hover:rotate-360 group-hover:scale-160 group-hover:fill-current" />
              <span className="hidden sm:inline ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-y-[5em]">
                ホームへ戻る
              </span>
            </Link>
          </motion.div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="relative z-10 px-3 sm:px-6 pb-20">
        <div className="max-w-6xl mx-auto">
          {quizzes.length === 0 ? (
            //  만든 퀴즈가 없을 때 화면
            <motion.div
              className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-14 sm:p-16 text-center dark:bg-zinc-700 dark:border-zinc-600"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <motion.div
                className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-cyan-100 to-sky-100 rounded-full mb-6 dark:from-zinc-100 dark:to-zinc-200"
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: "spring" }}
              >
                <BookOpen className="w-12 h-12 text-sky-500 dark:text-zinc-600" />
              </motion.div>
              <h2 className="text-xl sm:text-2xl font-black text-gray-800 dark:text-zinc-200 mb-3">
                まだ作成したクイズがありません
              </h2>
              <p className="text-sm text:base text-gray-600 dark:text-zinc-300 font-medium mb-8">
                最初のクイズを作成して、みんなとシェアしましょう！
              </p>

              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  href="/create"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-700 hover:to-sky-700 text-white font-black px-8 py-4 rounded-xl transition-all shadow-lg dark:from-zinc-100 dark:to-zinc-400 dark:hover:from-zinc-50 dark:hover:to-zinc-300 dark:text-zinc-700"
                >
                  <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="text-sm sm:text-base">
                    最初のクイズを作る
                  </span>
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                </Link>
              </motion.div>
            </motion.div>
          ) : (
            <>
              {/* 내 퀴즈 통계 대시보드 */}
              <motion.div
                className="grid grid-cols-3 md:grid-cols-3 gap-2 sm:gap-3 mb-8"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <div className="bg-white text-slate-700 backdrop-blur-md rounded-2xl p-3 sm:p-5 border border-white/30 shadow-lg dark:bg-zinc-700 dark:border-zinc-600 dark:text-zinc-300">
                  <div className="flex items-center gap-1 sm:gap-3 mb-2">
                    <BookOpen className="w-3 h-3 sm:w-5 sm:h-5 fill-current" />
                    <span className="text-[11px] sm:text-sm font-medium">
                      総クイズ数
                    </span>
                  </div>
                  <p className="text-3xl font-black">{quizzes.length}</p>
                </div>
                <div className="bg-white text-slate-700 backdrop-blur-md rounded-2xl p-3 sm:p-5 border border-white/30 shadow-lg dark:bg-zinc-700 dark:border-zinc-600 dark:text-zinc-300">
                  <div className="flex items-center gap-1 sm:gap-3 mb-2">
                    <Play className="w-3 h-3 sm:w-5 sm:h-5 fill-current" />
                    <span className="text-[11px] sm:text-sm font-medium">
                      総プレイ回数
                    </span>
                  </div>
                  <p className="text-3xl font-black">
                    {quizzes.reduce((acc, q) => acc + (q.plays || 0), 0)}
                  </p>
                </div>
                <div className="bg-white text-slate-700 backdrop-blur-md rounded-2xl p-3 sm:p-5 border border-white/30 shadow-lg dark:bg-zinc-700 dark:border-zinc-600 dark:text-zinc-300">
                  <div className="flex items-center gap-1 sm:gap-3 mb-2">
                    <Sparkles className="w-3 h-3 sm:w-5 sm:h-5 fill-current" />
                    <span className="text-[11px] sm:text-sm font-medium">
                      平均プレイ回数
                    </span>
                  </div>
                  <p className="text-3xl font-black">
                    {Math.round(
                      quizzes.reduce((acc, q) => acc + (q.plays || 0), 0) /
                        quizzes.length,
                    )}
                  </p>
                </div>
              </motion.div>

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
