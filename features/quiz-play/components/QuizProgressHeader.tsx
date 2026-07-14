import { motion } from "motion/react";
import { Award, Clock } from "lucide-react";

type QuizProgressHeaderProps = {
  progress: number;
  currentIndex: number;
  totalQuestions: number;
  score: number;
  timeLimit: number;
  timeLeft: number;
};

export const QuizProgressHeader = ({
  progress,
  currentIndex,
  totalQuestions,
  score,
  timeLimit,
  timeLeft,
}: QuizProgressHeaderProps) => {
  return (
    <>
      {/* 카드 최상단 진행률 바는 기존 위치를 유지한다. */}
      <div className="bg-gradient-to-r from-blue-500 to-sky-400 dark:from-zinc-800 dark:to-zinc-950 h-2">
        <motion.div
          className="bg-white dark:bg-zinc-400 h-full shadow-sm"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <div className="px-4 pt-6">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="relative overflow-hidden bg-blue-500 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700 px-4 py-2 rounded-md font-black shadow-md">
              <div className="absolute inset-0 bg-cyan-200/80 blur-lg rounded-full scale-100 transform -translate-y-1/2" />
              <span className="relative z-10">Q{currentIndex + 1}</span>
            </div>
            <span className="text-gray-400 dark:text-zinc-300 text-sm font-medium">
              {currentIndex + 1} / {totalQuestions}
            </span>
          </div>

          <div className="text-slate-600 dark:text-zinc-200 font-medium text-sm flex items-center gap-2 bg-slate-100 dark:bg-zinc-900 px-3 py-1.5 rounded-md">
            <Award className="w-4 h-4" />
            {score} 正解
          </div>
        </div>

        {timeLimit > 0 && (
          <motion.div
            className="mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="flex items-center gap-3 mb-2 px-3">
              <div className="flex-1 bg-slate-100 dark:bg-zinc-900 rounded-sm h-3 overflow-hidden shadow-inner">
                <motion.div
                  className={`h-full rounded-sm transition-colors ${
                    timeLeft <= 3
                      ? "bg-gradient-to-r from-red-500 to-orange-500"
                      : "bg-gradient-to-r from-blue-500 to-sky-400 dark:from-zinc-100 dark:to-zinc-500"
                  }`}
                  // 전체 제한 시간 대비 남은 시간을 진행률로 표시한다.
                  animate={{
                    width: `${(Math.max(0, timeLeft) / timeLimit) * 100}%`,
                  }}
                  transition={{
                    width: { duration: 0.1, ease: "linear" },
                  }}
                />
              </div>

              <motion.div
                className={`font-extrabold text-xl w-6 text-right ${
                  timeLeft <= 3
                    ? "text-red-500"
                    : "text-blue-500 dark:text-zinc-300"
                }`}
                animate={timeLeft <= 3 ? { scale: [1, 1.2, 1] } : {}}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                {Math.ceil(timeLeft)}
              </motion.div>
            </div>
          </motion.div>
        )}
      </div>
    </>
  );
};
