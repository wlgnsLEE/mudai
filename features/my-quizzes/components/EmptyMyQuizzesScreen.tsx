import Link from "next/link";
import { motion } from "motion/react";
import { BookOpen, Plus } from "lucide-react";

export const EmptyMyQuizzesScreen = () => {
  return (
    <motion.div
      className="bg-white backdrop-blur-xl rounded-lg shadow-xl border border-slate-100 mt-16 p-14 sm:p-16 text-center dark:bg-zinc-700 dark:border-zinc-600"
      initial={{ y: 30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2 }}
    >
      {/* 아직 만든 퀴즈가 없을 때 보여주는 안내 화면 */}
      <motion.div
        className="inline-flex items-center justify-center w-20 h-20 rounded-lg mb-2 dark:from-zinc-100 dark:to-zinc-200"
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.3, type: "spring" }}
      >
        <BookOpen className="w-14 h-14 sm:w-18 sm:h-18 text-sky-500 dark:text-zinc-600" />
      </motion.div>

      <h2 className="text-xl sm:text-2xl font-extrabold text-gray-800 dark:text-zinc-200 mb-3 tracking-tighter">
        まだ作成したクイズがありません
      </h2>

      <p className="text-sm text:base text-gray-600 dark:text-zinc-300 font-medium mb-8 tracking-tighter">
        最初のクイズを作成して、みんなとシェアしましょう！
      </p>

      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
        <Link
          href="/create"
          className="relative overflow-hidden inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-4 rounded-lg transition-all shadow-lg dark:from-zinc-100 dark:to-zinc-400 dark:hover:from-zinc-50 dark:hover:to-zinc-300 dark:text-zinc-700"
        >
          <div className="absolute inset-0 bg-cyan-200/60 blur-lg rounded-full scale-100 transform -translate-y-1/2" />

          <Plus className="z-10 w-4 h-4 sm:w-5 sm:h-5" />

          <span className="z-10 text-sm sm:text-base">最初のクイズを作る</span>
        </Link>
      </motion.div>
    </motion.div>
  );
};
