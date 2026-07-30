import { motion } from "motion/react";
import Image from "next/image";
import {
  MessageSquare,
  Minus,
  Play,
  Plus,
  Target,
} from "lucide-react";
import type { Question, Quiz } from "@/types/api";
import type { ShowQuizAlert } from "@/features/quiz-play/types";
import { QuizReportButton } from "./QuizReportButton";
import { QuizShareButton } from "./QuizShareButton";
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

const TIME_LIMIT_OPTIONS = [
  { value: 0, label: "制限なし" },
  { value: 5, label: "5秒" },
  { value: 10, label: "10秒" },
  { value: 30, label: "30秒" },
] as const;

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
    <div className="hide-site-footer min-h-screen w-full bg-back relative overflow-x-hidden">
      <AppNavbar />

      <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-4 py-8 relative z-100">
        <motion.div
          className="relative bg-white/95 dark:bg-zinc-700 max-w-lg w-full px-6 py-4 rounded-md shadow-lg border border-slate-100 dark:border-zinc-600"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          {quiz.id > 0 && (
            <div className="absolute right-3 top-0 z-20 flex items-start gap-1">
              <QuizShareButton
                publicId={quiz.public_id}
                quizTitle={quiz.title}
                showAlert={showAlert}
              />

              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById(`quiz-comments-${quiz.id}`)
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
                className="group inline-flex h-10 w-9 cursor-pointer items-center justify-center rounded-b-md border-x border-b border-slate-200 bg-slate-50 text-slate-500 shadow-sm transition-colors hover:bg-slate-200 hover:text-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-600 dark:hover:text-sky-400"
                aria-label="コメントを見る"
                aria-controls={`quiz-comments-${quiz.id}`}
                title="コメントを見る"
              >
                <MessageSquare className="h-4 w-4 group-hover:fill-current" />
              </button>

              {canReport && (
                <QuizReportButton quizId={quiz.id} showAlert={showAlert} />
              )}
            </div>
          )}

          <div className="mb-6 sm:mb-8">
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
                className="relative mx-auto mb-2 flex w-fit items-center justify-center rounded-3xl bg-gradient-to-br from-sky-500 to-blue-500 p-4 text-center dark:from-zinc-100 dark:to-zinc-400"
                whileHover={{ scale: 1.1, rotate: 5 }}
              >
                {/* 썸네일이 없을 때의 기본 아이콘 */}
                <Target className="w-12 h-12 text-white dark:text-zinc-700" />
              </motion.div>
            )}

            <div className="mt-5 text-left">
              <span className="inline-flex rounded-sm bg-sky-100 px-2 py-1 text-xs font-bold text-sky-700 dark:bg-zinc-800 dark:text-zinc-200">
                {quiz.type}
              </span>

              <h1 className="mt-3 break-words text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-zinc-100">
                {quiz.title}
              </h1>

              {quiz.description && (
                <p className="mt-2 whitespace-pre-wrap break-words text-sm font-medium leading-6 text-slate-500 dark:text-zinc-300">
                  {quiz.description}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="-mx-6 space-y-5 border-y border-slate-200 bg-slate-50/80 px-6 py-5 dark:border-zinc-600 dark:bg-zinc-800/60">
              <div>
                <div className="mb-3 flex items-center justify-between gap-4">
                  <label
                    htmlFor="quiz-question-count"
                    className="flex items-center gap-2 text-sm font-medium text-slate-800 dark:text-zinc-200"
                  >
                    出題数
                  </label>

                  <span className="whitespace-nowrap text-sm font-light text-slate-400 dark:text-zinc-400">
                    全{questions.length}問
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectedCountChange(Math.max(5, selectedCount - 5))
                      }
                      disabled={selectedCount <= 5}
                      aria-label="問題数を5問減らす"
                      className="flex h-10 w-12 gap-0.5 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-200 dark:hover:border-zinc-400 dark:hover:bg-zinc-600"
                    >
                      <Minus className="h-4 w-4" />
                      <span className="font-bold">5</span>
                    </button>

                    <div className="flex h-10 items-center rounded-md border border-slate-200 bg-white focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-100 dark:border-zinc-600 dark:bg-zinc-700 dark:focus-within:border-zinc-300 dark:focus-within:ring-zinc-600">
                      <input
                        id="quiz-question-count"
                        type="number"
                        min="1"
                        max={questions.length}
                        value={selectedCount}
                        onChange={(event) => {
                          const nextCount = event.currentTarget.valueAsNumber;

                          if (Number.isNaN(nextCount)) return;

                          onSelectedCountChange(
                            Math.min(
                              questions.length,
                              Math.max(1, Math.trunc(nextCount)),
                            ),
                          );
                        }}
                        className="h-full w-15 bg-transparent px-2 text-center text-base font-extrabold text-slate-800 outline-none dark:text-zinc-100"
                        aria-label="出題数"
                      />
                      <span className="pr-3 text-xs font-medium text-slate-400 dark:text-zinc-400">
                        問
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onSelectedCountChange(
                          Math.min(questions.length, selectedCount + 5),
                        )
                      }
                      disabled={selectedCount >= questions.length}
                      aria-label="問題数を5問増やす"
                      className="flex h-10 w-12 gap-0.5 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-200 dark:hover:border-zinc-400 dark:hover:bg-zinc-600"
                    >
                      <Plus className="h-4 w-4" />
                      <span className="font-bold">5</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectedCountChange(questions.length)}
                    aria-pressed={selectedCount === questions.length}
                    className={`relative overflow-hidden ml-auto flex h-10 cursor-pointer items-center justify-center rounded-md border px-5 text-sm font-bold transition-colors ${
                      selectedCount === questions.length
                        ? "border-none bg-blue-500 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-800"
                        : "border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-200 dark:hover:border-zinc-400 dark:hover:bg-zinc-600"
                    }`}
                  >
                    <div
                      className={`absolute inset-0 blur-lg rounded-full scale-100 transform -translate-y-1/2 ${selectedCount === questions.length ? "bg-cyan-200/80" : ""}`}
                    />
                    <span className="relative z-10">全問</span>
                  </button>
                </div>
              </div>

              {canShowTimeLimit && (
                <div className="border-t border-slate-200 pt-5 dark:border-zinc-600">
                  <div className="mb-3 flex items-center gap-1 text-sm font-medium text-slate-800 dark:text-zinc-200">
                    制限時間
                    <span className="text-xs font-light text-slate-500 dark:text-zinc-400">
                      （1問あたり）
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {TIME_LIMIT_OPTIONS.map((option) => {
                      const isSelected = timeLimit === option.value;
                      const isTimeNone = option.value === 0;

                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => onTimeLimitChange(option.value)}
                          aria-pressed={isSelected}
                          className={`relative overflow-hidden h-10 cursor-pointer rounded-md border px-1 text-xs font-bold transition-colors sm:text-sm ${
                            !isSelected
                              ? "border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:bg-sky-50 dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-200 dark:hover:border-zinc-400 dark:hover:bg-zinc-600"
                              : isTimeNone
                                ? "border-none bg-slate-800 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-800"
                                : "border-none bg-blue-500 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-800"
                          }`}
                        >
                          <div
                            className={`absolute inset-0 blur-lg rounded-full scale-100 transform -translate-y-1/2 ${!isSelected ? "" : isTimeNone ? "bg-white/40" : "bg-cyan-200/80"}`}
                          />
                          <span className="relative z-10">{option.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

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
          </div>
        </motion.div>

        {quiz.id > 0 && (
          <div
            id={`quiz-comments-${quiz.id}`}
            className="w-full max-w-lg scroll-mt-20"
          >
            <QuizComments quizId={quiz.id} />
          </div>
        )}
      </div>
    </div>
  );
};
