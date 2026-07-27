import { motion } from "motion/react";
import Image from "next/image";
import { Clock, ListMusic, Play, Target } from "lucide-react";
import type { Question, Quiz } from "@/types/api";
import type { ShowQuizAlert } from "@/features/quiz-play/types";
import { QuizReportButton } from "./QuizReportButton";
import { GridHoles } from "@/components/grid_cell_render";
import { AppNavbar } from "@/components/app_navbar";
import { QuizComments } from "@/features/quiz-comments/components/QuizComments";

type QuizStartScreenProps = {
  quiz: Quiz;
  questions: Question[];
  selectedCount: number;
  timeLimit: number;
  canReport?: boolean;
  showAlert: ShowQuizAlert;
  onSelectedCountChange: (count: number) => void;
  onTimeLimitChange: (seconds: number) => void;
  onStartQuiz: () => void;
};

export const QuizStartScreen = ({
  quiz,
  questions,
  selectedCount,
  timeLimit,
  canReport = true,
  showAlert,
  onSelectedCountChange,
  onTimeLimitChange,
  onStartQuiz,
}: QuizStartScreenProps) => {
  const canShowTimeLimit = quiz.type !== "動画" && quiz.type !== "文字だけ";

  return (
    <div className="min-h-screen w-full bg-back relative overflow-x-hidden">
      <div className="bg-grid-fade" />

      <GridHoles />

      <AppNavbar />

      <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-4 py-20 relative z-10">
        <motion.div
          className="bg-white/95 dark:bg-zinc-700 max-w-lg w-full p-6 pt-4 sm:pt-6 rounded-lg shadow-lg border border-slate-100 dark:border-zinc-600"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <div className="text-center mb-6 sm:mb-8">
            {quiz.thumbnail_url ? (
              <div className="relative mx-auto w-full max-w-120 h-60 mb-2 overflow-hidden rounded-md bg-white dark:bg-zinc-900 shadow-lg">
                <Image
                  src={quiz.thumbnail_url}
                  alt={quiz.title}
                  fill
                  sizes="(max-width: 640px) 100vw, 384px"
                  priority
                  className="object-cover"
                />
              </div>
            ) : (
              <motion.div
                className="inline-block bg-gradient-to-br from-sky-500 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 p-4 rounded-3xl mb-2 flex items-center justify-center text-center relative"
                whileHover={{ scale: 1.1, rotate: 5 }}
              >
                {/* 썸네일이 없을 때의 기본 아이콘 */}
                <Target className="w-12 h-12 text-white dark:text-zinc-700" />
              </motion.div>
            )}

            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-800 dark:text-zinc-100 mt-4 mb-2 tracking-tight">
              {quiz.title}
            </h1>

            {quiz.description && (
              <p className="text-slate-600 bg-slate-100 border border-slate-200 p-4 rounded-md shadow-md dark:text-zinc-200 dark:bg-zinc-800 font-medium">
                {quiz.description}
              </p>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-zinc-200 mb-2 flex items-center gap-2">
                <ListMusic className="w-4 h-4" />
                出題数
              </label>

              <div className="bg-slate-100 border border-slate-200 p-4 rounded-md shadow-md dark:from-zinc-800 dark:to-zinc-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl font-extrabold text-slate-700 dark:text-zinc-200">
                    {selectedCount}
                  </span>
                  <span className="text-sm text-slate-500 dark:text-zinc-400 font-medium">
                    / {questions.length} 問
                  </span>
                </div>

                <input
                  type="range"
                  min="0"
                  max={questions.length}
                  value={selectedCount}
                  onChange={(event) => {
                    // 최소 1문제 이상 출제되도록 보정한다.
                    const newValue = Math.max(1, Number(event.target.value));
                    onSelectedCountChange(newValue);
                  }}
                  className="w-full accent-slate-500 dark:accent-zinc-300 cursor-pointer"
                />
              </div>
            </div>

            {canShowTimeLimit && (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-zinc-200 mb-2 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  制限時間（1問あたり）
                </label>

                <select
                  value={timeLimit}
                  onChange={(event) =>
                    onTimeLimitChange(Number(event.target.value))
                  }
                  className="w-full bg-slate-100 shadow-md border border-slate-200 focus:border-sky-500 rounded-md px-5 py-4 outline-none font-medium text-slate-700 dark:bg-zinc-800 dark:border-transparent dark:focus:border-zinc-300 dark:text-zinc-200 cursor-pointer"
                >
                  <option value={0}>制限なし</option>
                  <option value={5}>5秒</option>
                  <option value={10}>10秒</option>
                  <option value={30}>30秒</option>
                </select>
              </div>
            )}

            <motion.button
              type="button"
              onClick={onStartQuiz}
              className="group relative w-full bg-blue-500 hover:bg-blue-700 text-white dark:from-zinc-100 dark:to-zinc-400 dark:hover:from-zinc-50 dark:hover:to-zinc-300 dark:text-zinc-700 font-extrabold text-xl py-5 rounded-xl shadow-md flex items-center justify-center gap-3 overflow-hidden cursor-pointer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="absolute inset-0 bg-cyan-200/60 blur-lg rounded-full scale-100 transform -translate-y-1/2" />
              <Play className="z-10 w-7 h-7 block origin-center transition-transform duration-500 ease-in-out group-hover:translate-x-[4.5em] group-hover:rotate-120 group-hover:scale-140 group-hover:fill-current" />
              <span className="z-10 block ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-x-[15em]">
                クイズスタート！
              </span>
            </motion.button>

            {canReport && quiz.id > 0 && (
              <div className="text-center">
                <QuizReportButton quizId={quiz.id} showAlert={showAlert} />
              </div>
            )}
          </div>
        </motion.div>

        {quiz.id > 0 && <QuizComments quizId={quiz.id} />}
      </div>
    </div>
  );
};
