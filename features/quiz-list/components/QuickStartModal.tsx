import { AnimatePresence, motion } from "motion/react";
import type { YoutubeTrack } from "@/types/api";
import type {
  QuickStartDuration,
  QuickStartQuestionCount,
  QuickStartQuizType,
} from "@/features/quiz-list/types";
import {
  CirclePlay,
  Clock,
  Dices,
  Grid,
  Music,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  X,
  Zap,
} from "lucide-react";

const QUESTION_COUNT_OPTIONS = [10, 20, 30] as const;
const DURATION_OPTIONS = [1, 3, 5, 10] as const;

type QuickStartModalProps = {
  isOpen: boolean;

  artist: string;
  count: QuickStartQuestionCount;
  quizType: QuickStartQuizType;
  duration: QuickStartDuration;
  tracks: YoutubeTrack[];
  isFetching: boolean;

  onClose: () => void;
  onArtistChange: (value: string) => void;
  onCountChange: (value: QuickStartQuestionCount) => void;
  onQuizTypeChange: (value: QuickStartQuizType) => void;
  onDurationChange: (value: QuickStartDuration) => void;
  onSearch: () => void;
  onStart: () => void;
  onResetTracks: () => void;
};

export const QuickStartModal = ({
  isOpen,
  artist,
  count,
  quizType,
  duration,
  tracks,
  isFetching,
  onClose,
  onArtistChange,
  onCountChange,
  onQuizTypeChange,
  onDurationChange,
  onSearch,
  onStart,
  onResetTracks,
}: QuickStartModalProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="bg-white dark:bg-zinc-700 rounded-3xl p-8 max-w-md w-full shadow-2xl relative max-h-[90vh] overflow-y-auto"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3 right-3 text-gray-400 dark:text-zinc-300 hover:text-gray-600 dark:hover:text-zinc-100 hover:bg-gray-100 dark:hover:bg-zinc-900 p-2 rounded-full transition-all"
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="bg-white/95 dark:bg-zinc-800 p-3 shadow-lg rounded-2xl">
                <Zap className="w-6 h-6 text-yellow-400 dark:text-zinc-300 fill-current" />
              </div>

              <h2 className="text-lg sm:text-2xl font-black text-gray-800 dark:text-zinc-200">
                クイックスタート設定
              </h2>
            </div>

            {tracks.length === 0 ? (
              <div className="space-y-6">
                {/* 아티스트 검색어 */}
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-gray-700 dark:text-zinc-200 mb-2 flex items-center gap-2">
                    <Music className="w-4 h-4" />
                    アーティスト名
                  </label>

                  <input
                    type="text"
                    value={artist}
                    onChange={(event) => onArtistChange(event.target.value)}
                    placeholder="例: 米津玄師, Vaundy..."
                    className="w-full text-base dark:text-zinc-300 bg-gray-50 dark:bg-zinc-900 border-2 border-gray-100 dark:border-zinc-900 focus:border-b-sky-400 dark:focus:border-b-zinc-400 rounded-xl px-4 py-3 outline-none font-medium transition-all shadow-lg focus:shadow-2xl focus:-translate-y-1 ease-in-out duration-500"
                  />
                </div>

                {/* 문제 수 */}
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-gray-700 dark:text-zinc-200 mb-3 flex items-center gap-2">
                    <Grid className="w-4 h-4" />
                    問題数
                  </label>

                  <div className="grid grid-cols-3 gap-3">
                    {QUESTION_COUNT_OPTIONS.map((num) => (
                      <motion.button
                        key={num}
                        type="button"
                        onClick={() => onCountChange(num)}
                        className={`py-3 text-sm sm:text-base rounded-xl font-bold border-2 transition-all cursor-pointer ${
                          count === num
                            ? "bg-gradient-to-br border-none from-cyan-400 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700 shadow-xl"
                            : "bg-white dark:bg-zinc-800 border-white dark:border-zinc-800 text-gray-600 dark:text-zinc-200 shadow-xl hover:border-sky-400 dark:hover:border-zinc-400"
                        }`}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {num}問
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* 퀴즈 타입 */}
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-gray-700 dark:text-zinc-200 mb-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    クイズタイプ
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <motion.button
                      type="button"
                      onClick={() => onQuizTypeChange("intro")}
                      className={`text-sm sm:text-base py-4 rounded-xl font-bold border-2 transition-all flex justify-center items-center cursor-pointer ${
                        quizType === "intro"
                          ? "bg-gradient-to-br from-cyan-400 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700 shadow-xl border-none"
                          : "bg-white dark:bg-zinc-800 border-white dark:border-zinc-800 shadow-xl text-gray-600 dark:text-zinc-200 hover:border-sky-400 dark:hover:border-zinc-400"
                      }`}
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <CirclePlay className="w-6 h-6" />
                      <span className="px-2">イントロ</span>
                    </motion.button>

                    <motion.button
                      type="button"
                      onClick={() => onQuizTypeChange("random")}
                      className={`text-sm sm:text-base py-4 rounded-xl font-bold border-2 transition-all flex justify-center items-center cursor-pointer ${
                        quizType === "random"
                          ? "bg-gradient-to-br from-cyan-400 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700 shadow-xl border-none"
                          : "bg-white dark:bg-zinc-800 border-white dark:border-zinc-800 shadow-xl text-gray-600 dark:text-zinc-200 hover:border-sky-400 dark:hover:border-zinc-400"
                      }`}
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Dices className="w-6 h-6" />
                      <span className="px-2">ランダム</span>
                    </motion.button>
                  </div>
                </div>

                {/* 재생 시간 */}
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-gray-700 dark:text-zinc-200 mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    再生時間
                  </label>

                  <div className="grid grid-cols-4 gap-2">
                    {DURATION_OPTIONS.map((sec) => (
                      <motion.button
                        key={sec}
                        type="button"
                        onClick={() => onDurationChange(sec)}
                        className={`py-3 rounded-xl font-bold border-2 transition-all text-sm sm:text-base cursor-pointer ${
                          duration === sec
                            ? "bg-gradient-to-br from-cyan-400 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700 shadow-xl border-none"
                            : "bg-white dark:bg-zinc-800 border-white dark:border-zinc-800 text-gray-600 dark:text-zinc-200 shadow-xl hover:border-sky-400 dark:hover:border-zinc-400"
                        }`}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {sec}秒
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* 검색 실행 */}
                <motion.button
                  type="button"
                  onClick={onSearch}
                  disabled={isFetching}
                  className="w-full bg-gradient-to-r from-cyan-400 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 hover:from-cyan-600 hover:to-blue-700 dark:hover:from-zinc-50 dark:hover:to-zinc-100 text-white dark:text-zinc-700 font-black text-base sm:text-lg py-4 rounded-xl transition-all shadow-xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  whileHover={{ scale: isFetching ? 1 : 1.02 }}
                  whileTap={{ scale: isFetching ? 1 : 0.98 }}
                >
                  {isFetching ? (
                    <span className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      検索中...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <Search className="stroke-3" />
                      曲を探す
                    </span>
                  )}
                </motion.button>
              </div>
            ) : (
              <div className="space-y-6 text-center py-6">
                <div className="text-5xl sm:text-6xl mb-4">🎉</div>

                <h3 className="text-lg sm:text-xl font-black text-gray-800 dark:text-zinc-200 mb-2">
                  「{artist}」の曲を{" "}
                  <span className="text-emerald-500">{count}曲</span>{" "}
                  見つけました！
                </h3>

                <p className="text-xs sm:text-sm text-gray-600 dark:text-zinc-400 font-medium">
                  すぐに始めますか？それとも問題を確認しますか？
                </p>

                <motion.button
                  type="button"
                  onClick={onStart}
                  className="group w-full flex items-center justify-center bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-black text-base sm:text-lg py-4 rounded-xl gap-2 transition-all shadow-lg overflow-hidden cursor-pointer"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Play className="w-5 h-5 block origin-center transition-transform duration-500 ease-in-out group-hover:translate-x-[4.5em] group-hover:rotate-120 group-hover:scale-140 group-hover:fill-current" />

                  <span className="block ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-x-[20em]">
                    すぐにクイズ開始！
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  onClick={onResetTracks}
                  className="w-full bg-gray-100 dark:bg-zinc-500 hover:bg-gray-200 dark:hover:bg-zinc-300 text-gray-700 dark:text-zinc-200 dark:hover:text-zinc-800 shadow-lg font-bold text-base sm:text-lg py-4 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  ← 条件を変えてやり直す
                </motion.button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
