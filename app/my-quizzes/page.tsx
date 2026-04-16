"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase"; // 🚀 진짜 DB 연동
import { motion, AnimatePresence } from "motion/react";
import {
  Home,
  BookOpen,
  Play,
  Trash2,
  Sparkles,
  Plus,
  Eye,
  Tag,
} from "lucide-react";
import { CustomAlert } from "../../components/custom_alert";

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

  // 🚀 화면이 켜지면 내 퀴즈 목록 불러오기 (기존 로직 완벽 유지)
  useEffect(() => {
    fetchMyQuizzes();
  }, []);

  const fetchMyQuizzes = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    // 로그인 안 한 사람이 들어오면 입구컷!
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

    try {
      const BACKEND_URL =
        process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
      const response = await fetch(`${BACKEND_URL}/api/my-quizzes`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      const result = await response.json();

      if (result.status === "success") {
        setQuizzes(result.data);
      }
    } catch (error) {
      console.error("퀴즈 불러오기 에러:", error);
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
      const token = session?.access_token;

      const BACKEND_URL =
        process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
      const response = await fetch(`${BACKEND_URL}/api/quizzes/${quizId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const result = await response.json();

      if (result.status === "success") {
        showAlert({
          title: "削除完了",
          message: "削除しました！",
          type: "success",
        });
        fetchMyQuizzes(); // 목록 새로고침
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      showAlert({
        title: "エラー",
        message: "削除に失敗しました。",
        type: "error",
      });
    }
  };

  // 🚀 🗑️ 퀴즈 삭제 함수 (문제부터 먼저 지우는 폭포수 삭제 로직 완벽 유지)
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
    音楽: "🎵",
    動画: "🎬",
  };

  const typeColors: Record<string, string> = {
    画像: "from-blue-500 to-cyan-500",
    一部表示: "from-purple-500 to-pink-500",
    音楽: "from-green-500 to-emerald-500",
    動画: "from-orange-500 to-red-500",
  };

  // 🎨 로딩 화면
  if (loading) {
    return (
      <>
        <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 flex items-center justify-center font-sans">
          <motion.div
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              className="inline-block w-16 h-16 border-4 border-white/30 border-t-white rounded-full mb-4"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
            <p className="text-white font-bold text-lg">
              読み込み中... (로딩 중)
            </p>
          </motion.div>
        </div>

        <CustomAlert
          isOpen={alertConfig.isOpen}
          onClose={closeAlert}
          title={alertConfig.title}
          message={alertConfig.message}
          type={alertConfig.type}
          showCancel={alertConfig.showCancel}
          onConfirm={alertConfig.onConfirm}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 font-sans">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-40 right-20 w-96 h-96 bg-white/10 rounded-full blur-3xl"
          animate={{ x: [0, -100, 0], y: [0, 100, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-40 left-20 w-80 h-80 bg-yellow-300/10 rounded-full blur-3xl"
          animate={{ x: [0, 80, 0], y: [0, -80, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* Header */}
      <motion.header
        className="relative z-10 p-6"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <motion.div
              className="flex items-center gap-3 mb-2"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <div className="bg-white/20 backdrop-blur-md p-2 rounded-2xl">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-4xl font-black text-white">マイクイズ</h1>
            </motion.div>
            <p className="text-white/80 text-sm font-medium ml-14">
              あなたが作成したクイズ一覧 (내가 만든 퀴즈 목록)
            </p>
          </div>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              href="/"
              className="flex items-center gap-2 bg-white/20 backdrop-blur-lg px-5 py-3 rounded-full border border-white/30 text-white font-bold hover:bg-white/30 transition-all"
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">ホームへ戻る</span>
            </Link>
          </motion.div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="relative z-10 px-6 pb-20">
        <div className="max-w-6xl mx-auto">
          {quizzes.length === 0 ? (
            // 🎨 만든 퀴즈가 없을 때 화면
            <motion.div
              className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-16 text-center"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <motion.div
                className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full mb-6"
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: "spring" }}
              >
                <BookOpen className="w-12 h-12 text-purple-500" />
              </motion.div>
              <h2 className="text-2xl font-black text-gray-800 mb-3">
                まだ作成したクイズがありません
              </h2>
              <p className="text-gray-600 font-medium mb-8">
                最初のクイズを作成して、みんなとシェアしましょう！
              </p>

              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  href="/create"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white font-black px-8 py-4 rounded-xl transition-all shadow-lg"
                >
                  <Plus className="w-5 h-5" />
                  <span>最初のクイズを作る (첫 퀴즈 만들기)</span>
                  <Sparkles className="w-5 h-5" />
                </Link>
              </motion.div>
            </motion.div>
          ) : (
            <>
              {/* 🎨 내 퀴즈 통계 대시보드 */}
              <motion.div
                className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <div className="bg-white/20 backdrop-blur-md rounded-2xl p-5 border border-white/30">
                  <div className="flex items-center gap-3 mb-2">
                    <BookOpen className="w-5 h-5 text-white" />
                    <span className="text-white/80 text-sm font-medium">
                      総クイズ数 (총 퀴즈)
                    </span>
                  </div>
                  <p className="text-3xl font-black text-white">
                    {quizzes.length}
                  </p>
                </div>
                <div className="bg-white/20 backdrop-blur-md rounded-2xl p-5 border border-white/30">
                  <div className="flex items-center gap-3 mb-2">
                    <Play className="w-5 h-5 text-white" />
                    <span className="text-white/80 text-sm font-medium">
                      総プレイ回数 (총 플레이)
                    </span>
                  </div>
                  <p className="text-3xl font-black text-white">
                    {quizzes.reduce((acc, q) => acc + (q.plays || 0), 0)}
                  </p>
                </div>
                <div className="bg-white/20 backdrop-blur-md rounded-2xl p-5 border border-white/30">
                  <div className="flex items-center gap-3 mb-2">
                    <Sparkles className="w-5 h-5 text-white" />
                    <span className="text-white/80 text-sm font-medium">
                      平均プレイ回数 (평균)
                    </span>
                  </div>
                  <p className="text-3xl font-black text-white">
                    {Math.round(
                      quizzes.reduce((acc, q) => acc + (q.plays || 0), 0) /
                        quizzes.length,
                    )}
                  </p>
                </div>
              </motion.div>

              {/* 🎨 퀴즈 리스트 */}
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
                      className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl hover:shadow-2xl transition-all border border-white/50 overflow-hidden"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ y: -4 }}
                      layout
                    >
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between p-6 gap-4">
                        {/* 퀴즈 정보 */}
                        <div className="flex-1">
                          <div className="flex items-start gap-4 mb-3">
                            {/* Type Badge */}
                            <div
                              className={`flex-shrink-0 w-14 h-14 rounded-xl bg-gradient-to-br ${
                                typeColors[quiz.type] ||
                                "from-gray-400 to-gray-500"
                              } flex items-center justify-center text-2xl shadow-lg`}
                            >
                              {typeIcons[quiz.type] || "🎮"}
                            </div>

                            <div className="flex-1 min-w-0">
                              <h2 className="text-xl font-black text-gray-800 mb-2 line-clamp-1">
                                {quiz.title}
                              </h2>
                              <div className="flex flex-wrap items-center gap-3">
                                <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 px-3 py-1 rounded-full text-xs font-bold">
                                  <Tag className="w-3 h-3" />
                                  {quiz.type}
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-gray-600 text-sm font-medium">
                                  <Eye className="w-4 h-4" />
                                  {quiz.plays}回プレイ
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* 태그 영역 */}
                          {quiz.tags && quiz.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 ml-[72px]">
                              {quiz.tags.map((tag: string) => (
                                <span
                                  key={tag}
                                  className="text-xs font-bold bg-gray-100 text-gray-600 px-2.5 py-1 rounded-lg"
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* 버튼들 (플레이 & 삭제) */}
                        <div className="flex gap-3 md:flex-shrink-0">
                          <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="flex-1 md:flex-initial"
                          >
                            <Link
                              href={`/quiz?id=${quiz.id}`}
                              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md"
                            >
                              <Play className="w-4 h-4" />
                              <span>プレイ</span>
                            </Link>
                          </motion.div>

                          <motion.button
                            onClick={() => handleDelete(quiz.id)}
                            className="inline-flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 font-bold px-5 py-3 rounded-xl transition-all border-2 border-red-200"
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
                    className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md border border-white/30 text-white font-bold px-8 py-4 rounded-full hover:bg-white/30 transition-all"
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
        className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300"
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
