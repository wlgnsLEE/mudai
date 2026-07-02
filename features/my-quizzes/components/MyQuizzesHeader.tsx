import { motion } from "motion/react";
import { BookOpen } from "lucide-react";

export const MyQuizzesHeader = () => {
  return (
    <motion.header
      className="relative z-10 px-6 pt-8 pb-6"
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
    >
      <div className="max-w-6xl mx-auto text-slate-700 dark:text-zinc-300">
        <motion.div
          className="flex items-center gap-3 mb-2"
          initial={{ x: -16, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.08 }}
        >
          <div className="bg-white/80 dark:bg-zinc-700 backdrop-blur-md p-2 rounded-2xl shadow-sm ring-1 ring-white/60 dark:ring-zinc-600">
            <BookOpen className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>

          <h1 className="text-2xl sm:text-4xl font-black">マイクイズ</h1>
        </motion.div>

        <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-zinc-400">
          あなたが作成したクイズ一覧
        </p>
      </div>
    </motion.header>
  );
};
