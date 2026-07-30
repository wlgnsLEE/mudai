import Link from "next/link";
import { motion } from "motion/react";
import {
  ChartNoAxesColumnIncreasing,
  Home,
  MessageSquare,
  RotateCw,
} from "lucide-react";
import {
  getNormalDistributionMarkerPosition,
  getNormalDistributionUserBarIndex,
  NORMAL_DISTRIBUTION_BARS,
} from "@/features/quiz-play/utils/normalDistribution";
import { QuizComments } from "@/features/quiz-comments/components/QuizComments";
import { QuizReportButton } from "@/features/quiz-play/components/QuizReportButton";
import { QuizShareButton } from "@/features/quiz-play/components/QuizShareButton";
import type { ShowQuizAlert } from "@/features/quiz-play/types";
import type { QuizResultRanking } from "@/types/api";

type QuizResultScreenProps = {
  quizId: number | null;
  quizPublicId: string | null;
  quizTitle: string | null;
  score: number;
  totalQuestions: number;
  showRanking: boolean;
  ranking: QuizResultRanking | null;
  isRankingLoading: boolean;
  rankingError: unknown;
  showAlert: ShowQuizAlert;
  onRestart: () => void;
};

type NormalDistributionChartProps = {
  topPercent: number;
  totalAttempts: number;
};

const NormalDistributionChart = ({
  topPercent,
  totalAttempts,
}: NormalDistributionChartProps) => {
  const userBarIndex = getNormalDistributionUserBarIndex(topPercent);
  const markerPosition = getNormalDistributionMarkerPosition(topPercent);

  return (
    <div
      className="rounded-md border border-sky-200 bg-white px-3 pb-3 pt-4 dark:border-zinc-600 dark:bg-zinc-700"
      aria-label={`一般的な分布上で上位${topPercent}%に相当する位置`}
    >
      <p className="mb-4 text-xs font-bold text-slate-600 dark:text-zinc-200">
        ランキング位置の目安
      </p>

      <div className="relative h-24 border-b border-slate-300">
        <div className="absolute inset-0 flex items-end gap-[2px]">
          {NORMAL_DISTRIBUTION_BARS.map((height, index) => {
            const isUserBar = index === userBarIndex;
            const isTopRange = index >= userBarIndex;

            return (
              <motion.div
                key={index}
                className={`min-w-0 flex-1 rounded-t-sm ${
                  isUserBar
                    ? "bg-blue-600"
                    : isTopRange
                      ? "bg-slate-300"
                      : "bg-blue-300"
                }`}
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(2, height * 100)}%` }}
                transition={{ duration: 0.5, delay: index * 0.015 }}
              />
            );
          })}
        </div>

        <div
          className="absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-blue-700"
          style={{ left: `${markerPosition}%` }}
        >
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm bg-blue-700 px-1.5 py-0.5 text-[10px] font-bold text-white">
            あなた
          </span>
        </div>
      </div>

      <div className="mt-2 flex justify-between text-[10px] font-medium text-slate-500 dark:text-zinc-300">
        <span>下位</span>
        <span>中央値</span>
        <span>上位</span>
      </div>

      <p className="mt-3 text-[10px] font-medium text-slate-500 dark:text-zinc-300">
        {totalAttempts}回のプレイ結果をもとに算出
      </p>
    </div>
  );
};

const RankingPendingPanel = () => (
  <div className="flex min-h-[205px] flex-col items-center justify-center rounded-md border border-sky-200 bg-white px-5 text-center dark:border-zinc-600 dark:bg-zinc-700">
    <p className="text-sm font-bold text-slate-700 dark:text-zinc-200">
      ランキングを集計中です
    </p>
    <p className="mt-2 text-xs font-medium leading-5 text-slate-500 dark:text-zinc-300">
      十分なプレイ結果が集まり次第、表示されます
    </p>
  </div>
);

export const QuizResultScreen = ({
  quizId,
  quizPublicId,
  quizTitle,
  score,
  totalQuestions,
  showRanking,
  ranking,
  isRankingLoading,
  rankingError,
  showAlert,
  onRestart,
}: QuizResultScreenProps) => {
  // totalQuestions가 0일 가능성까지 방어해서 NaN 표시를 막는다.
  const percentage =
    totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  const availableTopPercent = ranking?.is_available
    ? ranking.top_percent
    : null;

  const isPerfect = totalQuestions > 0 && score === totalQuestions;

  const title = isPerfect ? "パーフェクト！" : "クイズ終了！";

  const message = isPerfect
    ? "素晴らしい！全問正解です！"
    : percentage >= 70
      ? "よくできました！"
      : percentage >= 40
        ? "お疲れ様でした！"
        : "もう一度チャレンジ！";

  return (
    <div className="hide-site-footer min-h-screen w-full bg-back relative overflow-x-hidden">
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-4 py-10 relative z-10">
        <motion.div
          className="relative max-w-lg w-full bg-white rounded-lg shadow-lg px-6 py-10 text-center border border-slate-100 dark:bg-zinc-700 dark:border-zinc-600"
          initial={{ scale: 0.8, opacity: 0, y: 50 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: "spring", duration: 0.6 }}
        >
          {quizId && quizId > 0 && (
            <div className="absolute right-3 top-0 z-20 flex items-start gap-1">
              {quizPublicId && quizTitle && (
                <QuizShareButton
                  publicId={quizPublicId}
                  quizTitle={quizTitle}
                  showAlert={showAlert}
                />
              )}

              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById(`quiz-result-comments-${quizId}`)
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
                className="group inline-flex h-10 w-9 cursor-pointer items-center justify-center rounded-b-md border-x border-b border-slate-200 bg-slate-50 text-slate-500 shadow-sm transition-colors hover:bg-slate-200 hover:text-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-600 dark:hover:text-sky-400"
                aria-label="コメントを見る"
                aria-controls={`quiz-result-comments-${quizId}`}
                title="コメントを見る"
              >
                <MessageSquare className="h-4 w-4 group-hover:fill-current" />
              </button>

              <QuizReportButton quizId={quizId} showAlert={showAlert} />
            </div>
          )}

          <h2 className="text-4xl font-black text-slate-800 dark:text-zinc-200 mb-2">
            {title}
          </h2>

          <p className="text-slate-600 dark:text-zinc-300 mb-8 font-medium">
            {message}
          </p>

          <div className="bg-sky-50 rounded-md p-6 mb-6 border-2 border-sky-200 dark:bg-zinc-800 dark:border-zinc-600">
            <p className="text-sm text-sky-600 dark:text-zinc-200 font-bold mb-3">
              あなたのスコア
            </p>

            <div className="flex items-end justify-center gap-2 mb-4">
              <motion.div
                className="text-7xl font-black text-sky-500 dark:text-zinc-300"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
              >
                {score}
              </motion.div>

              <div className="text-3xl text-sky-300 dark:text-zinc-400 font-bold pb-2">
                / {totalQuestions}
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-zinc-950 rounded-md h-4 overflow-hidden mb-4 shadow-inner shadow-black/10">
              <motion.div
                className="h-full bg-gradient-to-r from-sky-500 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 rounded-md"
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                transition={{ duration: 1, delay: 0.5 }}
              />
            </div>

            <div
              className={`grid gap-4 text-sm ${
                showRanking ? "grid-cols-2" : "grid-cols-1"
              }`}
            >
              <div className="bg-white dark:bg-zinc-700 dark:border dark:border-zinc-600 rounded-lg p-3 shadow-sm">
                <p className="text-slate-500 dark:text-zinc-300 font-medium mb-1">
                  正解率
                </p>
                <p className="text-2xl font-black text-gray-800 dark:text-zinc-200">
                  {percentage}%
                </p>
              </div>

              {showRanking && (
                <div className="bg-white dark:bg-zinc-700 dark:border dark:border-zinc-600 rounded-lg p-3 shadow-sm">
                  <div className="flex items-center justify-center gap-1 text-slate-500 dark:text-zinc-300 font-medium mb-1">
                    <ChartNoAxesColumnIncreasing className="w-4 h-4" />
                    <span className="font-medium tracking-tighter">
                      全プレイ中
                    </span>
                  </div>
                  <div className="flex items-center justify-center text-lg font-bold text-sky-500 dark:text-zinc-200">
                    {isRankingLoading ? (
                      <span className="mt-1">集計中...</span>
                    ) : availableTopPercent !== null ? (
                      <div className="space-x-2">
                        <span className="mt-1">上位</span>
                        <span className="text-2xl font-black">
                          {availableTopPercent}%
                        </span>
                      </div>
                    ) : ranking ? (
                      <span className="mt-1">集計中</span>
                    ) : (
                      "--"
                    )}
                  </div>
                </div>
              )}
            </div>

            {showRanking && (
              <div className="mt-4">
                {ranking && availableTopPercent !== null ? (
                  <NormalDistributionChart
                    topPercent={availableTopPercent}
                    totalAttempts={ranking.total_attempts}
                  />
                ) : ranking ? (
                  <RankingPendingPanel />
                ) : isRankingLoading ? (
                  <div className="min-h-[205px] animate-pulse rounded-md border border-sky-200 bg-white dark:border-zinc-600 dark:bg-zinc-700/70" />
                ) : rankingError ? (
                  <p className="rounded-md border border-slate-200 bg-white px-3 py-5 text-sm font-medium text-slate-500 dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-300">
                    順位を取得できませんでした。
                  </p>
                ) : null}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <motion.button
              type="button"
              onClick={onRestart}
              className="group relative overflow-hidden w-full bg-blue-500 hover:bg-blue-700 text-white dark:from-zinc-100 dark:to-zinc-400 dark:hover:from-zinc-50 dark:hover:to-zinc-300 dark:text-zinc-700 font-bold py-4 rounded-md shadow-md flex items-center justify-center gap-2 cursor-pointer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="absolute inset-0 bg-cyan-200/60 blur-lg rounded-full scale-100 transform -translate-y-1/2" />
              <RotateCw className="w-5 h-5 z-10 block origin-center transition-transform duration-1000 ease-in-out group-hover:rotate-360" />
              <span className="z-10">もう一度プレイ</span>
            </motion.button>

            <Link
              href="/"
              className="group relative overflow-hidden block w-full hover:scale-102 bg-slate-500 dark:from-zinc-800 dark:to-zinc-950 hover:bg-slate-700 dark:hover:from-zinc-700 dark:hover:to-zinc-800 text-white dark:text-zinc-300 font-bold py-4 rounded-md shadow-md transition-all flex items-center justify-center gap-2"
            >
              <div className="absolute inset-0 bg-white/50 blur-lg rounded-full scale-100 transform -translate-y-1/2" />
              <Home className="w-5 h-5 z-10 group-hover:fill-current" />
              <span className="z-10">他のクイズを探す</span>
            </Link>
          </div>
        </motion.div>

        {quizId && quizId > 0 ? (
          <div
            id={`quiz-result-comments-${quizId}`}
            className="w-full max-w-lg scroll-mt-20"
          >
            <QuizComments quizId={quizId} />
          </div>
        ) : null}
      </div>
    </div>
  );
};
