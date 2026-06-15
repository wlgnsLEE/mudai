import Link from "next/link";
import { motion } from "motion/react";
import { BookOpen, Plus, Sparkles } from "lucide-react";

export const EmptyMyQuizzesScreen = () => {
  return (
    <motion.div
      className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-14 sm:p-16 text-center dark:bg-zinc-700 dark:border-zinc-600"
      initial={{ y: 30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2 }}
    >
      {/* 아직 만든 퀴즈가 없을 때 보여주는 안내 화면 */}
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

      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
        <Link
          href="/create"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-700 hover:to-sky-700 text-white font-black px-8 py-4 rounded-xl transition-all shadow-lg dark:from-zinc-100 dark:to-zinc-400 dark:hover:from-zinc-50 dark:hover:to-zinc-300 dark:text-zinc-700"
        >
          <Plus className="w-4 h-4 sm:w-5 sm:h-5" />

          <span className="text-sm sm:text-base">最初のクイズを作る</span>

          <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
        </Link>
      </motion.div>
    </motion.div>
  );
};
