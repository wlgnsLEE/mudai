import Link from "next/link";
import { motion } from "motion/react";

export const EmptyQuestionsScreen = () => {
  return (
    <div className="min-h-screen bg-gradient-back flex items-center justify-center p-4">
      <motion.div
        className="bg-white/95 border border-white/50 dark:bg-zinc-700 dark:border-zinc-600 backdrop-blur-xl p-12 pb-6 rounded-3xl shadow-2xl text-center max-w-md"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
      >
        {/* 퀴즈는 존재하지만 문제 데이터가 비어 있을 때의 fallback 화면 */}
        <div className="text-6xl mb-4">🥲</div>

        <h2 className="text-2xl font-black text-gray-800 dark:text-zinc-200 mb-8">
          まだ問題がありません
        </h2>

        <Link
          href="/list"
          className="inline-block bg-gradient-to-r from-cyan-600 to-sky-600 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700 font-bold py-3 px-10 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110"
        >
          一覧に戻る
        </Link>
      </motion.div>
    </div>
  );
};
