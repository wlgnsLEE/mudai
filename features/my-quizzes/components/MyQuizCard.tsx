import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { Edit2, Play, Tag, Trash2 } from "lucide-react";
import type { Quiz } from "@/types/api";

type MyQuizCardProps = {
  quiz: Quiz;
  onDelete: (quizId: number) => void;
};

const TYPE_ICONS: Record<string, string> = {
  画像: "🖼️",
  一部表示: "🔍",
  文字だけ: "🎵",
  動画: "🎬",
};

const TYPE_COLORS: Record<string, string> = {
  画像: "from-blue-500 to-cyan-500",
  一部表示: "from-cyan-500 to-sky-500",
  文字だけ: "from-teal-500 to-cyan-500",
  動画: "from-blue-400 to-indigo-500",
};

export const MyQuizCard = ({ quiz, onDelete }: MyQuizCardProps) => {
  return (
    <motion.div
      className="bg-white rounded-md shadow-md hover:shadow-xl transition-all border border-slate-100 overflow-hidden dark:bg-zinc-700 dark:border-zinc-600"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      whileHover={{ y: -6 }}
      layout
    >
      <div className="flex items-center md:justify-between p-3 pr-6 gap-4">
        {/* 퀴즈 정보 */}
        <div className="flex-1">
          <div className="flex items-start gap-4">
            {/* 썸네일 */}
            <div className="relative sm:w-48 sm:h-28 overflow-hidden rounded-md bg-zinc-200 dark:bg-zinc-900">
              {quiz.thumbnail_url ? (
                <Image
                  src={quiz.thumbnail_url}
                  alt={`${quiz.title} thumbnail`}
                  fill
                  sizes="192px"
                  className="object-cover z-10"
                />
              ) : (
                <div
                  className={`flex-shrink-0 w-48 h-28 rounded-xl bg-gradient-to-br ${
                    TYPE_COLORS[quiz.type] || "from-gray-400 to-gray-500"
                  } dark:from-zinc-400 dark:to-zinc-600 flex items-center justify-center text-2xl shadow-lg`}
                >
                  {TYPE_ICONS[quiz.type] || "🎮"}
                </div>
              )}

              {/* 플레이 수 배지 */}
              <div className="absolute top-1 right-1 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-lg flex items-center gap-1.5 z-15">
                <Play className="w-3 h-3 text-white fill-current" />
                <span className="text-xs font-bold text-white">
                  {quiz.plays}
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-slate-800 mb-2 line-clamp-1 dark:text-zinc-200">
                {quiz.title}
              </h2>

              <div className="flex flex-wrap items-center gap-3 mt-3">
                <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-sky-200 to-sky-200 text-sky-700 px-3 py-1 rounded-lg text-xs font-medium dark:from-zinc-300 dark:to-zinc-400 dark:text-zinc-800">
                  <Tag className="w-3 h-3" />
                  {quiz.type}
                </span>
              </div>

              {/* 태그 영역 */}
              {/* 일단 화면에 출력하지 않고, 추후에 표시 여부 결정할 예정 */}
              {/* {quiz.tags && quiz.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {quiz.tags.map((tag: string) => (
                    <span
                      key={tag}
                      className="text-xs font-bold bg-gray-100 text-gray-600 px-2.5 py-1 rounded-lg dark:bg-zinc-900 dark:text-zinc-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )} */}
            </div>
          </div>
        </div>

        {/* 플레이 / 수정 / 삭제 버튼 */}
        <div className="flex gap-3 md:flex-shrink-0">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex-1 md:flex-initial "
          >
            <Link
              href={`/quiz/${quiz.public_id}`}
              className="relative overflow-hidden w-full inline-flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-md transition-all shadow-md dark:bg-zinc-100 dark:hover:bg-zinc-50 dark:text-zinc-700"
            >
              <div className="absolute inset-0 bg-cyan-200/60 blur-lg rounded-full scale-100 transform -translate-y-1/2" />
              <Play className="w-4 h-4 fill-current z-100" />
              <span className="z-100 hidden lg:inline">プレイ</span>
            </Link>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex-1 md:flex-initial"
          >
            <Link
              href={`/create?edit=${quiz.id}`}
              className="relative overflow-hidden w-full inline-flex items-center justify-center gap-2 bg-slate-500 hover:bg-slate-600 text-white font-medium px-5 py-3 rounded-md transition-all shadow-md dark:bg-slate-500  dark:text-slate-200 dark:hover:bg-slate-300 dark:hover:text-slate-700"
            >
              <div className="absolute inset-0 bg-white/50 blur-lg rounded-full scale-100 transform -translate-y-1/2" />
              <Edit2 className="w-4 h-4" />
              <span className="z-100 hidden lg:inline">編集</span>
            </Link>
          </motion.div>

          <motion.button
            type="button"
            onClick={() => onDelete(quiz.id)}
            className="relative overflow-hidden inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-medium px-5 py-3 rounded-md transition-all cursor-pointer dark:bg-zinc-800"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <div className="absolute inset-0 bg-amber-400/50 blur-lg rounded-full scale-100 transform -translate-y-1/2" />
            <Trash2 className="w-4 h-4 z-100" />
            <span className="hidden lg:inline z-100">削除</span>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};
