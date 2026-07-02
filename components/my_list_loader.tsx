import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { BookOpen, Home } from "lucide-react";
import Link from "next/link";

const MyListLoader = () => {
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-back">
      {/* Header */}
      <motion.header className="relative z-10 p-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-slate-700 dark:text-zinc-300">
          <div>
            <motion.div className="flex items-center gap-3 mb-2">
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
              href="/list"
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
          {/* 내 퀴즈 통계 대시보드 */}
          <motion.div
            className="grid grid-cols-3 md:grid-cols-3 gap-2 sm:gap-3 mb-8"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="bg-white text-slate-700 backdrop-blur-md rounded-2xl p-3 sm:p-5 border border-white/30 shadow-lg dark:bg-zinc-800 dark:border-zinc-800">
              <div className="flex flex-col w-3/5 h-4 sm:h-6 bg-slate-300/80 dark:bg-zinc-600/80 mb-2 rounded-xl animate-pulse" />
              <p className="flex flex-col w-1/2 h-9 sm:h-9 bg-slate-300/80 dark:bg-zinc-600/80 rounded-xl animate-pulse" />
            </div>
            <div className="bg-white text-slate-700 backdrop-blur-md rounded-2xl p-3 sm:p-5 border border-white/30 shadow-lg dark:bg-zinc-800 dark:border-zinc-800">
              <div className="flex flex-col w-2/3 h-4 sm:h-6 bg-slate-300/80 dark:bg-zinc-600/80 mb-2 rounded-xl animate-pulse" />
              <p className="flex flex-col w-1/2 h-9 sm:h-9 bg-slate-300/80 dark:bg-zinc-600/80 rounded-xl animate-pulse" />
            </div>
            <div className="bg-white text-slate-700 backdrop-blur-md rounded-2xl p-3 sm:p-5 border border-white/30 shadow-lg dark:bg-zinc-800 dark:border-zinc-800">
              <div className="flex flex-col w-5/6 h-4 sm:h-6 bg-slate-300/80 dark:bg-zinc-600/80 mb-2 rounded-xl animate-pulse" />
              <p className="flex flex-col w-1/2 h-9 sm:h-9 bg-slate-300/80 dark:bg-zinc-600/80 rounded-xl animate-pulse" />
            </div>
          </motion.div>
          {/* 퀴즈 리스트 */}
          <motion.div
            className="space-y-4"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <AnimatePresence mode="popLayout">
              {Array.from({ length: 3 }).map((_, index) => (
                <motion.div
                  key={index}
                  className="bg-white backdrop-blur-xl rounded-2xl shadow-xl hover:shadow-2xl transition-all border border-white/50 overflow-hidden dark:bg-zinc-800 dark:border-zinc-800"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between p-3 pr-6 gap-4">
                    {/* 퀴즈 정보 */}
                    <div className="flex-1">
                      <div className="flex items-start gap-4">
                        {/* Thumbnail */}
                        <div className="relative overflow-hidden">
                          <div className="w-48 h-28 object-contain relative z-10 rounded-xl bg-slate-300/80 dark:bg-zinc-600/80 animate-pulse" />
                        </div>
                        <div className="flex-1 min-w-0">
                          {/* 퀴즈 제목 */}
                          <div className="flex flex-col w-3/5 h-8 bg-slate-300/80 dark:bg-zinc-600/80 mb-2 rounded-xl animate-pulse" />
                          <div className="flex flex-wrap items-center gap-3 mt-3">
                            {/* 퀴즈 종류 */}
                            <div className="flex flex-col min-w-10 w-1/6 sm:w-1/8 h-5 bg-slate-300/80 dark:bg-zinc-600/80 mb-2 rounded-xl animate-pulse" />
                          </div>
                          {/* 태그 영역 */}
                          <div className="flex flex-wrap gap-2 mt-3">
                            {Array.from({ length: 3 }).map((_, index) => (
                              <div
                                key={index}
                                className="flex flex-col min-w-8 w-1/6 h-5 bg-slate-300/80 dark:bg-zinc-600/80 mb-2 rounded-xl animate-pulse"
                              />
                            ))}
                          </div>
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
                        <div className="inline-flex items-center justify-center w-full px-16 py-3 h-10 sm:h-14 bg-slate-300/80 dark:bg-zinc-600/80 rounded-xl animate-pulse" />
                      </motion.div>

                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="flex-1 md:flex-initial"
                      >
                        <div className="inline-flex items-center justify-center w-full px-16 py-3 h-10 sm:h-14 bg-slate-300/80 dark:bg-zinc-600/80 rounded-xl animate-pulse" />
                      </motion.div>

                      <div
                        className="inline-flex items-center justify-center px-5 py-3 h-10 sm:w-14 sm:h-14 bg-slate-300/80 dark:bg-zinc-600/80 mb-2 rounded-xl animate-pulse
                        "
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </main>

      {/* Bottom Decorative Gradient */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-cyan-300 via-blue-300 to-indigo-300 dark:from-zinc-300 dark:via-zinc-500 dark:to-zinc-800"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.8, duration: 1 }}
      />
    </div>
  );
};

export default MyListLoader;
