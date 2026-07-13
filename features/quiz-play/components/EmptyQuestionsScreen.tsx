import Link from "next/link";
import { motion } from "motion/react";
import { GridHoles } from "@/components/grid_cell_render";
import { AppNavbar } from "@/components/app_navbar";

export const EmptyQuestionsScreen = () => {
  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden">
      <div className="bg-grid-fade" />

      <GridHoles />

      <AppNavbar />

      <div className="flex items-center justify-center p-4">
        <motion.div
          className="mt-40 z-10 bg-white border border-white/50 dark:bg-zinc-700 dark:border-zinc-600 px-8 pt-12 pb-6 rounded-lg shadow-lg text-center w-200 max-w-md"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          {/* 퀴즈는 존재하지만 문제 데이터가 비어 있을 때의 fallback 화면 */}
          <div className="text-5xl sm:text-6xl mb-4">🥲</div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-gray-800 dark:text-zinc-200 mb-8">
            まだ問題がありません
          </h2>

          <Link
            href="/list"
            className="inline-block relative overflow-hidden bg-sky-500 dark:bg-zinc-100 text-white dark:text-zinc-700 font-medium py-3 px-10 rounded-md shadow-md hover:shadow-lg hover:bg-sky-600 transition-all hover:scale-105"
          >
            <div className="absolute inset-0 bg-white/50 blur-lg rounded-full scale-100 transform -translate-y-1/2" />
            一覧に戻る
          </Link>
        </motion.div>
      </div>
    </div>
  );
};
