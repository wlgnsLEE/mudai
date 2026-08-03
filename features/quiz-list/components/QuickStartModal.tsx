import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import type { YoutubeTrack } from "@/types/api";
import type {
  QuickStartDuration,
  QuickStartQuestionCount,
  QuickStartQuizType,
} from "@/features/quiz-list/types";
import { Dices, Info, Play, RefreshCw, Search, X } from "lucide-react";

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
  artistOfficialName?: string;
  artistThumbnailUrl?: string;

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
  artistOfficialName,
  artistThumbnailUrl,
  onClose,
  onArtistChange,
  onCountChange,
  onQuizTypeChange,
  onDurationChange,
  onSearch,
  onStart,
  onResetTracks,
}: QuickStartModalProps) => {
  const [isAnswerInfoOpen, setIsAnswerInfoOpen] = useState(false);
  const answerInfoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAnswerInfoOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      const target = event.target;

      if (
        target instanceof Node &&
        !answerInfoRef.current?.contains(target)
      ) {
        setIsAnswerInfoOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const activeElement = document.activeElement;

        if (
          activeElement instanceof HTMLElement &&
          answerInfoRef.current?.contains(activeElement)
        ) {
          activeElement.blur();
        }

        setIsAnswerInfoOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isAnswerInfoOpen]);

  const closeModal = () => {
    setIsAnswerInfoOpen(false);
    onClose();
  };

  const toggleAnswerInfo = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (isAnswerInfoOpen) {
      event.currentTarget.blur();
    }

    setIsAnswerInfoOpen((current) => !current);
  };

  return (
    <AnimatePresence onExitComplete={() => setIsAnswerInfoOpen(false)}>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeModal}
        >
          <motion.div
            className="bg-slate-50 dark:bg-zinc-700 rounded-lg px-4 py-6 max-w-md w-full shadow-2xl relative max-h-[90vh] overflow-y-auto"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div
              ref={answerInfoRef}
              className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-start justify-end gap-1"
            >
              <button
                type="button"
                onClick={toggleAnswerInfo}
                aria-label="正解について"
                aria-describedby="quick-start-answer-info"
                aria-expanded={isAnswerInfoOpen}
                aria-controls="quick-start-answer-info"
                className="peer pointer-events-auto flex h-11 w-11 cursor-help items-center justify-center rounded-lg text-gray-400 transition-all hover:bg-sky-50 hover:text-sky-600 focus-visible:bg-sky-50 focus-visible:text-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-sky-300 dark:focus-visible:bg-zinc-900 dark:focus-visible:text-sky-300"
              >
                <Info className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>

              <div
                id="quick-start-answer-info"
                role="tooltip"
                className={`pointer-events-none absolute left-1/2 top-full z-30 mt-2 w-[calc(100%-2rem)] -translate-x-1/2 origin-top rounded-md border border-slate-600 bg-slate-800 px-4 py-3 text-left shadow-xl transition duration-200 sm:left-auto sm:right-12 sm:w-80 sm:translate-x-0 sm:origin-top-right sm:peer-hover:visible sm:peer-hover:translate-y-0 sm:peer-hover:opacity-100 sm:peer-focus:visible sm:peer-focus:translate-y-0 sm:peer-focus:opacity-100 ${
                  isAnswerInfoOpen
                    ? "visible translate-y-0 opacity-100"
                    : "invisible translate-y-1 opacity-0"
                }`}
              >
                <div className="absolute -top-1.5 right-12 h-3 w-3 rotate-45 border-l border-t border-slate-600 bg-slate-800 sm:right-3" />

                <p className="relative text-sm font-bold text-white">
                  正解について
                </p>
                <ul className="relative mt-2 list-disc space-y-1.5 pl-4 text-xs font-medium leading-5 text-slate-200 marker:text-blue-400">
                  <li>
                    正解判定は、YouTube
                    Musicに表示される曲名を基準にしています。
                  </li>
                  <li>
                    「!」「?」など、記号の有無や表記にもご注意ください。
                  </li>
                  <li>
                    日本国外のアーティストの場合、原題ではなく、YouTube
                    Musicに登録されている英語タイトルが正解として扱われることがあります。
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="クイックスタート設定を閉じる"
                className="pointer-events-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition-all hover:bg-gray-100 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
              >
                <X className="h-5 w-5 sm:h-6 sm:w-6 stroke-3" />
              </button>
            </div>

            <div className="mb-6 flex items-center gap-3 pr-24">
              <h2 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-zinc-200 tracking-tighter">
                クイックスタート設定
              </h2>
            </div>

            {tracks.length === 0 ? (
              <div className="space-y-6">
                {/* 아티스트 검색어 */}
                <div>
                  <label className="block text-sm sm:text-base text-gray-700 dark:text-zinc-200 mb-2 flex items-center gap-2 tracking-tighter">
                    アーティスト名
                  </label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 sm:h-5 sm:w-5 -translate-y-1/2 text-slate-500 dark:text-zinc-500" />

                    <input
                      type="text"
                      value={artist}
                      onChange={(event) => onArtistChange(event.target.value)}
                      placeholder="例: Vaundy"
                      className="w-full rounded-sm text-base dark:text-zinc-300 bg-slate-200/50 dark:bg-zinc-900 border border-slate-300/70 dark:border-zinc-900 focus:border-b-sky-500 dark:focus:border-b-zinc-400 pl-9 pr-4 py-3 outline-none font-medium"
                    />
                  </div>
                </div>

                {/* 문제 수 */}
                <div>
                  <label className="block text-sm sm:text-base text-gray-700 dark:text-zinc-200 mb-3 flex items-center gap-2">
                    問題数
                  </label>

                  <div className="grid grid-cols-3 gap-3">
                    {QUESTION_COUNT_OPTIONS.map((num) => {
                      const isSelected = count === num;
                      return (
                        <motion.button
                          key={num}
                          type="button"
                          onClick={() => onCountChange(num)}
                          className={`relative overflow-hidden py-3 text-sm rounded-sm sm:text-base font-bold border transition-all cursor-pointer ${
                            isSelected
                              ? "border-none bg-blue-500 dark:bg-zinc-100 text-white dark:text-zinc-700"
                              : "bg-slate-200/60 dark:bg-zinc-800 border-slate-300/80 dark:border-zinc-800 text-slate-600 dark:text-zinc-200 hover:border-slate-400 hover:bg-slate-300 dark:hover:border-zinc-400"
                          }`}
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {isSelected && (
                            <div className="absolute inset-0 z-0 bg-cyan-200/60 blur-lg rounded-full scale-100 transform -translate-y-1/2" />
                          )}
                          <span className="relative z-10">{num}問</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* 퀴즈 타입 */}
                <div>
                  <label className="block text-sm sm:text-base text-gray-700 dark:text-zinc-200 mb-3 flex items-center gap-2 tracking-tighter">
                    クイズタイプ
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <motion.button
                      type="button"
                      onClick={() => onQuizTypeChange("intro")}
                      className={`relative overflow-hidden text-sm sm:text-base py-4 rounded-sm font-bold border transition-all flex justify-center items-center cursor-pointer ${
                        quizType === "intro"
                          ? "bg-blue-500 dark:bg-zinc-400 text-white dark:text-zinc-700 border-none"
                          : "bg-slate-200/60 dark:bg-zinc-800 border-slate-300/80 dark:border-zinc-800 text-slate-600 dark:text-zinc-200 hover:border-slate-400 hover:bg-slate-300 dark:hover:border-zinc-400"
                      }`}
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {quizType === "intro" && (
                        <div className="absolute inset-0 bg-cyan-200/60 blur-lg rounded-full scale-100 transform -translate-y-1/2" />
                      )}
                      <Play className="w-5 h-5 fill-current z-10" />
                      <span className="px-2 z-10">イントロ</span>
                    </motion.button>

                    <motion.button
                      type="button"
                      onClick={() => onQuizTypeChange("random")}
                      className={`relative overflow-hidden text-sm sm:text-base py-4 rounded-sm font-bold border transition-all flex justify-center items-center cursor-pointer ${
                        quizType === "random"
                          ? "bg-blue-500 dark:bg-zinc-400 text-white dark:text-zinc-700 border-none"
                          : "bg-slate-200/60 dark:bg-zinc-800 border-slate-300/80 dark:border-zinc-800 text-gray-600 dark:text-zinc-200 hover:border-slate-400 hover:bg-slate-300 dark:hover:border-zinc-400"
                      }`}
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {quizType === "random" && (
                        <div className="absolute inset-0 bg-cyan-200/60 blur-lg rounded-full scale-100 transform -translate-y-1/2" />
                      )}
                      <Dices className="w-6 h-6 z-10" />
                      <span className="px-2 z-10">ランダム</span>
                    </motion.button>
                  </div>
                </div>

                {/* 재생 시간 */}
                <div>
                  <label className="block text-sm sm:text-base text-gray-700 dark:text-zinc-200 mb-3 flex items-center gap-2">
                    再生時間
                  </label>

                  <div className="grid grid-cols-4 gap-2">
                    {DURATION_OPTIONS.map((sec) => {
                      const isSelected = duration === sec;
                      return (
                        <motion.button
                          key={sec}
                          type="button"
                          onClick={() => onDurationChange(sec)}
                          className={`relative overflow-hidden py-3 rounded-sm font-bold border transition-all text-sm sm:text-base cursor-pointer ${
                            isSelected
                              ? "bg-blue-500 dark:bg-zinc-400 text-white dark:text-zinc-700 border-none"
                              : "bg-slate-200/60 dark:bg-zinc-800 border-slate-300/80 dark:border-zinc-800 text-gray-600 dark:text-zinc-200 hover:border-slate-400 hover:bg-slate-300 dark:hover:border-zinc-400"
                          }`}
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {isSelected && (
                            <div className="absolute inset-0 bg-cyan-200/60 blur-lg rounded-full scale-100 transform -translate-y-1/2" />
                          )}
                          <span className="relative z-10">{sec}秒</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* 검색 실행 */}
                <motion.button
                  type="button"
                  onClick={onSearch}
                  disabled={isFetching}
                  className="relative overflow-hidden w-full bg-blue-500 dark:bg-zinc-400 hover:bg-blue-700 disabled:hover:bg-blue-500 dark:hover:from-zinc-50 dark:hover:to-zinc-100 text-white dark:text-zinc-700 font-bold text-base sm:text-lg py-4 rounded-sm transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  whileHover={{ scale: isFetching ? 1 : 1.02 }}
                  whileTap={{ scale: isFetching ? 1 : 0.98 }}
                >
                  {isFetching ? (
                    <span className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      検索中...
                    </span>
                  ) : (
                    <>
                      <div className="absolute inset-0 bg-cyan-200/60 blur-lg rounded-full scale-100 transform -translate-y-1/2" />

                      <span className="relative z-10 flex items-center justify-center gap-2">
                        <Search className="stroke-2" />
                        曲を探す
                      </span>
                    </>
                  )}
                </motion.button>
              </div>
            ) : (
              <div className="space-y-2 text-center pt-6">
                {artistThumbnailUrl && (
                  <Image
                    src={artistThumbnailUrl}
                    alt={artistOfficialName || artist}
                    width={450}
                    height={450}
                    quality={95}
                    sizes="(max-width: 448px) 100vw, 448px"
                    className="mx-auto h-65 w-full rounded-sm object-cover mb-6"
                  />
                )}

                <h3 className="text-lg sm:text-xl font-black text-gray-800 dark:text-zinc-200 mb-2 tracking-tighter">
                  「{artistOfficialName || artist}」の曲を{" "}
                  <span className="text-emerald-500">{count}曲</span>{" "}
                  見つけました！
                </h3>

                <p className="text-xs sm:text-sm text-gray-600 dark:text-zinc-400 font-medium mb-5">
                  すぐに始めますか？それとも問題を確認しますか？
                </p>

                <motion.button
                  type="button"
                  onClick={onStart}
                  className="relative group w-full flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-black text-base sm:text-lg py-4 rounded-sm gap-2 transition-all overflow-hidden cursor-pointer"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="absolute inset-0 bg-emerald-200/60 blur-lg rounded-full scale-100 transform -translate-y-1/2" />

                  <Play className="z-10 w-5 h-5 block origin-center transition-transform duration-500 ease-in-out group-hover:translate-x-[5em] group-hover:rotate-120 group-hover:scale-140 group-hover:fill-current" />

                  <span className="z-10 block ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-x-[20em]">
                    すぐにクイズ開始！
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  onClick={onResetTracks}
                  className="w-full bg-slate-200/60 dark:bg-zinc-500 border border-slate-300/80 hover:border-slate-400 hover:bg-slate-300 dark:hover:bg-zinc-300 text-gray-700 dark:text-zinc-200 dark:hover:text-zinc-800 font-bold text-base sm:text-lg py-4 rounded-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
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
