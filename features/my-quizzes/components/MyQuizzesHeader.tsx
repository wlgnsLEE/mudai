import Link from "next/link";
import { motion } from "motion/react";
import { BookOpen, Home } from "lucide-react";

export const MyQuizzesHeader = () => {
  return (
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
            {/* 홈으로 돌아가는 버튼 */}
            <Home className="w-4 h-4 block origin-center transition-transform duration-500 ease-in-out sm:group-hover:translate-x-[3.5em] sm:group-hover:rotate-360 group-hover:scale-160 group-hover:fill-current" />

            <span className="hidden sm:inline ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-y-[5em]">
              ホームへ戻る
            </span>
          </Link>
        </motion.div>
      </div>
    </motion.header>
  );
};
