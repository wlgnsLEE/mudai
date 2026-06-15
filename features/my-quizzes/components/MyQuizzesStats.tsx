import { motion } from "motion/react";
import { BookOpen, Play, Sparkles } from "lucide-react";
import type { Quiz } from "@/types/api";

type MyQuizzesStatsProps = {
  quizzes: Quiz[];
};

export const MyQuizzesStats = ({ quizzes }: MyQuizzesStatsProps) => {
  const totalPlays = quizzes.reduce((acc, quiz) => acc + (quiz.plays || 0), 0);
  const averagePlays =
    quizzes.length > 0 ? Math.round(totalPlays / quizzes.length) : 0;

  return (
    <motion.div
      className="grid grid-cols-3 md:grid-cols-3 gap-2 sm:gap-3 mb-8"
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2 }}
    >
      {/* 총 퀴즈 수 */}
      <div className="bg-white text-slate-700 backdrop-blur-md rounded-2xl p-3 sm:p-5 border border-white/30 shadow-lg dark:bg-zinc-700 dark:border-zinc-600 dark:text-zinc-300">
        <div className="flex items-center gap-1 sm:gap-3 mb-2">
          <BookOpen className="w-3 h-3 sm:w-5 sm:h-5 fill-current" />
          <span className="text-[11px] sm:text-sm font-medium">総クイズ数</span>
        </div>

        <p className="text-3xl font-black">{quizzes.length}</p>
      </div>

      {/* 총 플레이 수 */}
      <div className="bg-white text-slate-700 backdrop-blur-md rounded-2xl p-3 sm:p-5 border border-white/30 shadow-lg dark:bg-zinc-700 dark:border-zinc-600 dark:text-zinc-300">
        <div className="flex items-center gap-1 sm:gap-3 mb-2">
          <Play className="w-3 h-3 sm:w-5 sm:h-5 fill-current" />
          <span className="text-[11px] sm:text-sm font-medium">
            総プレイ回数
          </span>
        </div>

        <p className="text-3xl font-black">{totalPlays}</p>
      </div>

      {/* 평균 플레이 수 */}
      <div className="bg-white text-slate-700 backdrop-blur-md rounded-2xl p-3 sm:p-5 border border-white/30 shadow-lg dark:bg-zinc-700 dark:border-zinc-600 dark:text-zinc-300">
        <div className="flex items-center gap-1 sm:gap-3 mb-2">
          <Sparkles className="w-3 h-3 sm:w-5 sm:h-5 fill-current" />
          <span className="text-[11px] sm:text-sm font-medium">
            平均プレイ回数
          </span>
        </div>

        <p className="text-3xl font-black">{averagePlays}</p>
      </div>
    </motion.div>
  );
};
