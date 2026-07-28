import { motion } from "motion/react";
import { Flame, Home } from "lucide-react";

type QuizPlayHeaderProps = {
  combo: number;
  onBackClick: () => void;
};

export const QuizPlayHeader = ({ combo, onBackClick }: QuizPlayHeaderProps) => {
  return (
    <motion.div
      className="w-full max-w-2xl flex justify-between items-center mb-4"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
    >
      <motion.button
        type="button"
        onClick={onBackClick}
        className="group overflow-hidden flex items-center gap-2 bg-white dark:bg-zinc-700 px-4 py-2 rounded-md border border-slate-100 dark:border-zinc-600 text-slate-700 dark:text-zinc-200 font-medium hover:bg-white dark:hover:bg-zinc-400 dark:hover:text-zinc-700 transition-all shadow-md hover:shadow-lg cursor-pointer"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.98 }}
      >
        {/* 플레이 중 중단 확인 alert를 띄우는 버튼 */}
        <Home className="w-4 h-4 block origin-center transition-transform duration-500 ease-in-out sm:group-hover:translate-x-[1.5em] group-hover:scale-160 group-hover:fill-current" />
        <span className="hidden sm:inline block ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-y-[5em]">
          戻る
        </span>
      </motion.button>

      {combo > 1 && (
        <motion.div
          className="flex items-center gap-2 bg-gradient-to-r from-blue-400/90 to-blue-700/90 dark:from-zinc-300 dark:to-zinc-400 text-white dark:text-zinc-800 px-4 py-2 rounded-lg shadow-md"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          key={combo}
        >
          {/* 연속 정답 상태를 플레이 화면 상단에서 강조한다. */}
          <Flame className="w-5 h-5" />
          <span className="font-black">{combo} COMBO!</span>
        </motion.div>
      )}
    </motion.div>
  );
};
