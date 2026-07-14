import Link from "next/link";
import { motion } from "motion/react";
import { Flame, Home, RotateCw } from "lucide-react";
import { GridHoles } from "@/components/grid_cell_render";

type QuizResultScreenProps = {
  score: number;
  totalQuestions: number;
  maxCombo: number;
  onRestart: () => void;
};

export const QuizResultScreen = ({
  score,
  totalQuestions,
  maxCombo,
  onRestart,
}: QuizResultScreenProps) => {
  // totalQuestions가 0일 가능성까지 방어해서 NaN 표시를 막는다.
  const percentage =
    totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

  const isPerfect = totalQuestions > 0 && score === totalQuestions;

  const resultIcon = isPerfect
    ? "🏆"
    : percentage >= 70
      ? "🎉"
      : percentage >= 40
        ? "👍"
        : "💪";

  const title = isPerfect ? "パーフェクト！" : "クイズ終了！";

  const message = isPerfect
    ? "素晴らしい！全問正解です！"
    : percentage >= 70
      ? "よくできました！"
      : percentage >= 40
        ? "お疲れ様でした！"
        : "もう一度チャレンジ！";

  return (
    <div className="min-h-screen w-full bg-gradient-back relative overflow-hidden">
      <div className="bg-grid-fade" />

      <GridHoles />

      {/* 全問正解時の軽い 축하 이펙트 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Math.random()부분에서 impure function 에러가 뜸 -> 나중에 개선 */}
        {/* {isPerfect && (
          <>
            {[...Array(20)].map((_, index) => (
              <motion.div
                key={index}
                className="absolute text-4xl"
                initial={{
                  y: -100,
                  // client component 안에서만 렌더링되므로 window 사용 가능
                  x: Math.random() * window.innerWidth,
                  opacity: 0,
                }}
                animate={{
                  y: window.innerHeight + 100,
                  opacity: [0, 1, 1, 0],
                }}
                transition={{
                  duration: 3 + Math.random() * 2,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                }}
              >
                🎉
              </motion.div>
            ))}
          </>
        )} */}
      </div>

      <div className="min-h-screen flex items-center justify-center p-4 relative z-10">
        <motion.div
          className="max-w-lg w-full bg-white rounded-lg shadow-lg px-6 py-10 text-center border border-slate-100 dark:bg-zinc-700 dark:border-zinc-600"
          initial={{ scale: 0.8, opacity: 0, y: 50 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: "spring", duration: 0.6 }}
        >
          {/* <motion.div
            className="inline-block mb-6"
            animate={{ rotate: [0, -10, 10, -10, 0] }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="text-8xl mb-2">{resultIcon}</div>
          </motion.div> */}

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

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="bg-white dark:bg-zinc-700 dark:border dark:border-zinc-600 rounded-xl p-3 shadow-sm">
                <p className="text-gray-500 dark:text-zinc-300 font-medium mb-1">
                  正解率
                </p>
                <p className="text-2xl font-black text-gray-800 dark:text-zinc-200">
                  {percentage}%
                </p>
              </div>

              <div className="bg-white dark:bg-zinc-700 dark:border dark:border-zinc-600 rounded-xl p-3 shadow-sm">
                <div className="flex items-center justify-center gap-1 text-gray-500 dark:text-zinc-300 font-medium mb-1">
                  <Flame className="w-4 h-4" />
                  <span>最大コンボ</span>
                </div>
                <p className="text-2xl font-black text-sky-500 dark:text-zinc-200">
                  {maxCombo}
                </p>
              </div>
            </div>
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
              href="/list"
              className="group relative overflow-hidden block w-full hover:scale-102 bg-slate-500 dark:from-zinc-800 dark:to-zinc-950 hover:bg-slate-700 dark:hover:from-zinc-700 dark:hover:to-zinc-800 text-white dark:text-zinc-300 font-bold py-4 rounded-md shadow-md transition-all flex items-center justify-center gap-2"
            >
              <div className="absolute inset-0 bg-white/50 blur-lg rounded-full scale-100 transform -translate-y-1/2" />
              <Home className="w-5 h-5 z-10 group-hover:fill-current" />
              <span className="z-10">他のクイズを探す</span>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
