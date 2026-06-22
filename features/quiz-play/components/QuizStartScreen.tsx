import { motion } from "motion/react";
import Image from "next/image";
import { ArrowLeft, Clock, ListMusic, Play, Target } from "lucide-react";
import type { Question, Quiz } from "@/types/api";
import type { ShowQuizAlert } from "@/features/quiz-play/types";
import { QuizReportButton } from "./QuizReportButton";

type QuizStartScreenProps = {
  quiz: Quiz;
  questions: Question[];
  selectedCount: number;
  timeLimit: number;
  canReport?: boolean;
  showAlert: ShowQuizAlert;
  onBackToList: () => void;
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
  onBackToList,
  onSelectedCountChange,
  onTimeLimitChange,
  onStartQuiz,
}: QuizStartScreenProps) => {
  const canShowTimeLimit = quiz.type !== "動画" && quiz.type !== "文字だけ";

  return (
    <div className="min-h-screen w-full bg-gradient-back relative overflow-hidden">
      <motion.div
        className="relative pt-4 pl-4 z-50"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <motion.button
          type="button"
          onClick={onBackToList}
          className="group flex items-center gap-2 bg-white/95 backdrop-blur-md border border-white/30 text-slate-700 dark:bg-zinc-700 dark:border-zinc-600 dark:text-zinc-300 font-bold px-5 py-2.5 rounded-full transition-all hover:bg-white/30 dark:hover:bg-zinc-400 dark:hover:text-zinc-700 shadow-lg cursor-pointer overflow-hidden"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
        >
          {/* 시작 전 화면에서 목록으로 돌아가는 버튼 */}
          <ArrowLeft className="w-5 h-5 block origin-center transition-transform duration-500 ease-in-out sm:group-hover:translate-x-[3.0em] group-hover:scale-160 group-hover:stroke-3" />
          <span className="hidden sm:inline block ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-y-[5em]">
            一覧に戻る
          </span>
        </motion.button>
      </motion.div>

      <div className="min-h-screen flex items-center justify-center p-4 relative z-10">
        <motion.div
          className="bg-white/95 dark:bg-zinc-700 backdrop-blur-xl max-w-lg w-full p-6 pt-4 sm:p-10 sm:pt-6 rounded-3xl shadow-2xl border border-white/50 dark:border-zinc-600"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <div className="text-center mb-6 sm:mb-8">
            {quiz.thumbnail_url ? (
              <div className="relative mx-auto w-full max-w-96 h-60 mb-2 overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 shadow-lg">
                <Image
                  src={quiz.thumbnail_url}
                  alt={quiz.title}
                  fill
                  sizes="(max-width: 640px) 100vw, 384px"
                  priority
                  className="object-cover p-2"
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

            <h1 className="text-3xl font-black text-gray-800 dark:text-zinc-100 mb-2">
              {quiz.title}
            </h1>

            {quiz.description && (
              <p className="text-gray-600 bg-sky-100/70 p-4 rounded-2xl shadow-md dark:text-zinc-200 dark:bg-zinc-800 font-medium">
                {quiz.description}
              </p>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-zinc-200 mb-2 flex items-center gap-2">
                <ListMusic className="w-4 h-4" />
                出題数
              </label>

              <div className="bg-gradient-to-r from-sky-100/70 to-sky-100/70 p-4 rounded-2xl shadow-lg dark:from-zinc-800 dark:to-zinc-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl font-black text-sky-600 dark:text-zinc-200">
                    {selectedCount}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-zinc-400 font-medium">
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
                  className="w-full accent-sky-400 dark:accent-zinc-300 cursor-pointer"
                />
              </div>
            </div>

            {canShowTimeLimit && (
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-zinc-200 mb-2 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  制限時間（1問あたり）
                </label>

                <select
                  value={timeLimit}
                  onChange={(event) =>
                    onTimeLimitChange(Number(event.target.value))
                  }
                  className="w-full bg-sky-100/70 shadow-lg border-2 border-transparent focus:border-sky-400 rounded-2xl px-5 py-4 outline-none font-bold text-gray-700 dark:bg-zinc-800 dark:border-transparent dark:focus:border-zinc-300 dark:text-zinc-200 cursor-pointer"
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
              className="group w-full bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-600 hover:to-blue-700 text-white dark:from-zinc-100 dark:to-zinc-400 dark:hover:from-zinc-50 dark:hover:to-zinc-300 dark:text-zinc-700 font-black text-xl py-5 rounded-2xl shadow-2xl flex items-center justify-center gap-3 overflow-hidden cursor-pointer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Play className="w-7 h-7 block origin-center transition-transform duration-500 ease-in-out group-hover:translate-x-[4.5em] group-hover:rotate-120 group-hover:scale-140 group-hover:fill-current" />
              <span className="block ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-x-[15em]">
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
      </div>
    </div>
  );
};
