import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { BookOpen, Home } from "lucide-react";
import Link from "next/link";
import { GridHoles } from "./grid_cell_render";
import { AppNavbar } from "./app_navbar";

const MyListLoader = () => {
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-back">
      <div className="bg-grid-fade" />
      <GridHoles />
      <AppNavbar />

      {/* Main Content */}
      <main className="relative z-10 mt-3 px-3 sm:px-6 pb-20">
        <div className="max-w-6xl mx-auto">
          {/* 내 퀴즈 통계 대시보드 */}
          <motion.div
            className="grid grid-cols-3 md:grid-cols-3 gap-2 sm:gap-3 mb-8"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="bg-white text-slate-700 rounded-md p-3 sm:p-5 border border-white/30 shadow-md dark:bg-zinc-800 dark:border-zinc-800">
              <div className="flex flex-col w-3/5 h-4 sm:h-6 bg-slate-300/80 dark:bg-zinc-600/80 mb-2 rounded-md animate-pulse" />
              <p className="flex flex-col w-1/2 h-9 sm:h-9 bg-slate-300/80 dark:bg-zinc-600/80 rounded-md animate-pulse" />
            </div>
            <div className="bg-white text-slate-700 rounded-md p-3 sm:p-5 border border-white/30 shadow-md dark:bg-zinc-800 dark:border-zinc-800">
              <div className="flex flex-col w-2/3 h-4 sm:h-6 bg-slate-300/80 dark:bg-zinc-600/80 mb-2 rounded-md animate-pulse" />
              <p className="flex flex-col w-1/2 h-9 sm:h-9 bg-slate-300/80 dark:bg-zinc-600/80 rounded-md animate-pulse" />
            </div>
            <div className="bg-white text-slate-700 rounded-md p-3 sm:p-5 border border-white/30 shadow-md dark:bg-zinc-800 dark:border-zinc-800">
              <div className="flex flex-col w-5/6 h-4 sm:h-6 bg-slate-300/80 dark:bg-zinc-600/80 mb-2 rounded-md animate-pulse" />
              <p className="flex flex-col w-1/2 h-9 sm:h-9 bg-slate-300/80 dark:bg-zinc-600/80 rounded-md animate-pulse" />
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
              {Array.from({ length: 5 }).map((_, index) => (
                <motion.div
                  key={index}
                  className="bg-white rounded-md shadow-md transition-all border border-white/50 overflow-hidden dark:bg-zinc-800 dark:border-zinc-800"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between p-3 pr-6 gap-4">
                    {/* 퀴즈 정보 */}
                    <div className="flex-1">
                      <div className="flex items-start gap-4">
                        {/* Thumbnail */}
                        <div className="relative overflow-hidden">
                          <div className="w-48 h-28 object-contain relative z-10 rounded-md bg-slate-300/80 dark:bg-zinc-600/80 animate-pulse" />
                        </div>
                        <div className="flex-1 min-w-0">
                          {/* 퀴즈 제목 */}
                          <div className="flex flex-col w-3/5 h-8 bg-slate-300/80 dark:bg-zinc-600/80 mb-2 rounded-md animate-pulse" />
                          <div className="flex flex-wrap items-center gap-3 mt-3">
                            {/* 퀴즈 종류 */}
                            <div className="flex flex-col min-w-10 w-1/4  md:w-1/5 h-6 bg-slate-300/80 dark:bg-zinc-600/80 mb-2 rounded-md animate-pulse" />
                          </div>
                          {/* 태그 영역 */}
                          {/* <div className="flex flex-wrap gap-2 mt-3">
                            {Array.from({ length: 3 }).map((_, index) => (
                              <div
                                key={index}
                                className="flex flex-col min-w-8 w-1/6 h-5 bg-slate-300/80 dark:bg-zinc-600/80 mb-2 rounded-md animate-pulse"
                              />
                            ))}
                          </div> */}
                        </div>
                      </div>
                    </div>

                    {/* 버튼들 (플레이 & 수정 & 삭제) */}
                    <div className="flex gap-3 md:flex-shrink-0">
                      <div className="flex-1 md:flex-initial">
                        <div className="inline-flex items-center justify-center w-full px-16 py-3 h-10 sm:h-14 bg-slate-300/80 dark:bg-zinc-600/80 rounded-md animate-pulse" />
                      </div>

                      <div className="flex-1 md:flex-initial">
                        <div className="inline-flex items-center justify-center w-full px-16 py-3 h-10 sm:h-14 bg-slate-300/80 dark:bg-zinc-600/80 rounded-md animate-pulse" />
                      </div>

                      <div
                        className="inline-flex items-center justify-center px-5 py-3 h-10 sm:w-20 sm:h-14 bg-slate-300/80 dark:bg-zinc-600/80 mb-2 rounded-md animate-pulse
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
    </div>
  );
};

export default MyListLoader;
