import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle,
  CornerDownRight,
  Lightbulb,
  RefreshCw,
  Trophy,
  WandSparkles,
  XCircle,
} from "lucide-react";
import type { Question } from "@/types/api";

type AnswerPanelProps = {
  question: Question;
  userInput: string;
  feedback: string;
  isCorrect: boolean;
  isCheckingAnswer: boolean;
  isLastQuestion: boolean;

  onUserInputChange: (value: string) => void;
  onSubmitAnswer: () => void;
  onPassQuestion: () => void;
  onNextQuestion: () => void;
};

export const AnswerPanel = ({
  question,
  userInput,
  feedback,
  isCorrect,
  isCheckingAnswer,
  isLastQuestion,
  onUserInputChange,
  onSubmitAnswer,
  onPassQuestion,
  onNextQuestion,
}: AnswerPanelProps) => {
  const hasFeedback = feedback !== "";

  return (
    <>
      {/* 정답/오답 결과 메시지 */}
      <AnimatePresence mode="wait">
        {hasFeedback && (
          <motion.div
            className={`mb-4 p-4 rounded-2xl font-bold text-center flex items-center justify-center gap-3 ${
              isCorrect
                ? "bg-green-50 text-green-600 border-2 border-green-200"
                : "bg-red-50 text-red-600 border-2 border-red-200"
            }`}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
          >
            {isCorrect ? (
              <CheckCircle className="w-6 h-6" />
            ) : (
              <XCircle className="w-6 h-6" />
            )}

            <span className="text-lg">{feedback}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 답변 입력창: feedback이 나온 뒤에는 수정하지 못하게 막는다. */}
      <input
        type="text"
        value={userInput}
        onChange={(event) => onUserInputChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !hasFeedback) {
            onSubmitAnswer();
          }
        }}
        disabled={hasFeedback}
        placeholder="答えを入力してね"
        className="w-full bg-gray-50 border-2 border-gray-200 focus:border-sky-400 focus:bg-white rounded-2xl px-6 py-5 mb-4 outline-none transition-all text-center text-xl font-bold text-gray-700 placeholder-gray-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm dark:bg-zinc-800 dark:border-zinc-600 dark:focus:border-zinc-300 dark:focus:bg-zinc-800/70 dark:text-zinc-200"
      />

      {/* 힌트는 문제에 등록되어 있을 때만 표시한다. */}
      {question.hint && (
        <div className="mb-4 flex items-center justify-center gap-2 text-sm text-gray-500 bg-yellow-50 py-2 rounded-xl border border-yellow-100">
          <Lightbulb className="w-4 h-4 text-yellow-500" />
          <span className="font-medium">ヒント : {question.hint}</span>
        </div>
      )}

      {hasFeedback ? (
        <motion.button
          type="button"
          onClick={onNextQuestion}
          className="group w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold text-lg py-5 rounded-2xl shadow-xl flex items-center justify-center gap-3 cursor-pointer dark:from-zinc-100 dark:to-zinc-400 dark:hover:from-zinc-50 dark:hover:to-zinc-300 dark:text-zinc-700"
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {isLastQuestion ? (
            <>
              <Trophy className="w-6 h-6 group-hover:stroke-3" />
              結果を見る
            </>
          ) : (
            <>
              <ArrowRight className="w-6 h-6 group-hover:stroke-4" />
              次の問題へ
            </>
          )}
        </motion.button>
      ) : (
        <div className="flex gap-2.5">
          <motion.button
            type="button"
            onClick={onPassQuestion}
            className={`group w-1/3 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold text-base sm:text-lg py-5 rounded-2xl shadow-xl flex items-center justify-center gap-3 cursor-pointer dark:from-zinc-100 dark:to-zinc-400 dark:hover:from-zinc-50 dark:hover:to-zinc-300 dark:text-zinc-700 ${
              isCheckingAnswer
                ? "opacity-50 cursor-not-allowed pointer-events-none"
                : ""
            }`}
            whileHover={{
              scale: userInput || !isCheckingAnswer ? 1.02 : 1,
            }}
            whileTap={{
              scale: userInput || !isCheckingAnswer ? 0.98 : 1,
            }}
          >
            <span className="flex items-center justify-center gap-2">
              <WandSparkles className="w-5 h-5 sm:w-6 sm:h-6" />
              パス！
            </span>
          </motion.button>

          <motion.button
            type="button"
            onClick={onSubmitAnswer}
            disabled={!userInput}
            className={`group w-2/3 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold text-base sm:text-lg py-5 rounded-2xl shadow-xl flex items-center justify-center gap-3 disabled:cursor-not-allowed cursor-pointer dark:from-zinc-100 dark:to-zinc-400 dark:hover:from-zinc-50 dark:hover:to-zinc-300 dark:text-zinc-700 dark:disabled:from-zinc-800 dark:disabled:to-zinc-900 dark:disabled:text-zinc-400 ${
              isCheckingAnswer
                ? "opacity-50 cursor-not-allowed pointer-events-none"
                : ""
            }`}
            whileHover={{
              scale: userInput || !isCheckingAnswer ? 1.02 : 1,
            }}
            whileTap={{
              scale: userInput || !isCheckingAnswer ? 0.98 : 1,
            }}
          >
            {isCheckingAnswer ? (
              <span className="flex items-center justify-center gap-2">
                <RefreshCw className="w-6 h-6 animate-spin" />
                処理中...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <CornerDownRight className="w-6 h-6 group-hover:stroke-3" />
                解答する
              </span>
            )}
          </motion.button>
        </div>
      )}
    </>
  );
};
