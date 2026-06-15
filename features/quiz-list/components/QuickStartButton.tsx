import { motion } from "motion/react";
import { Zap } from "lucide-react";

type QuickStartButtonProps = {
  onClick: () => void;
};

export const QuickStartButton = ({ onClick }: QuickStartButtonProps) => {
  return (
    <motion.div
      className="mb-8 flex justify-center"
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2 }}
    >
      <motion.button
        type="button"
        onClick={onClick}
        className="group bg-gradient-to-r from-white/95 via-white/95 to-white/95 hover:from-cyan-400 hover:via-blue-500 hover:to-indigo-500 dark:from-zinc-600 dark:via-zinc-600 dark:to-zinc-600 font-black text-base sm:text-xl px-10 py-5 rounded-full shadow-2xl flex items-center gap-3 relative overflow-hidden cursor-pointer"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {/* 버튼 위를 지나가는 하이라이트 효과 */}
        <div className="absolute inset-0 bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-900" />

        <Zap className="w-7 h-7 relative z-10 animate-pulse fill-current text-yellow-400 dark:text-zinc-300 group-hover:text-white" />

        <span className="relative z-10 animate-pulse bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent dark:from-zinc-300 dark:via-zinc-300 dark:to-zinc-300 group-hover:text-white">
          クイックスタート！
        </span>
      </motion.button>
    </motion.div>
  );
};
