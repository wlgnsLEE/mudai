import Link from "next/link";
import { motion } from "motion/react";
import { Home } from "lucide-react";

export const ListHeader = () => {
  return (
    <motion.header
      className="relative z-10 p-3 sm:p-6"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="text-slate-700 dark:text-zinc-300">
          <h1 className="text-2xl sm:text-4xl font-black mb-1">クイズ一覧</h1>
          <p className="text-xs sm:text-sm font-medium">
            お好きなクイズを選んでチャレンジ！
          </p>
        </div>

        <Link href="/">
          <motion.div
            className="group flex items-center gap-2 bg-white/95 px-5 py-3 rounded-full text-slate-700 dark:text-zinc-300 font-bold dark:hover:bg-zinc-400 dark:bg-zinc-700 hover:bg-white/30 dark:hover:text-zinc-700 shadow-lg transition-all overflow-hidden"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {/* 홈으로 돌아가는 버튼 */}
            <Home className="w-4 h-4 block origin-center transition-transform duration-500 ease-in-out sm:group-hover:translate-x-[3.5em] sm:group-hover:rotate-360 group-hover:scale-160 group-hover:fill-current" />

            <span className="hidden sm:inline ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-y-[5em]">
              ホームへ戻る
            </span>
          </motion.div>
        </Link>
      </div>
    </motion.header>
  );
};
