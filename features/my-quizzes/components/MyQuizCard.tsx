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
      className="bg-white backdrop-blur-xl rounded-2xl shadow-xl hover:shadow-2xl transition-all border border-white/50 overflow-hidden dark:bg-zinc-700 dark:border-zinc-600"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      whileHover={{ y: -6 }}
      layout
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between p-3 pr-6 gap-4">
        {/* 퀴즈 정보 */}
        <div className="flex-1">
          <div className="flex items-start gap-4">
            {/* 썸네일 */}
            <div className="relative w-48 h-28 overflow-hidden rounded-xl bg-zinc-200 dark:bg-zinc-900">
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
              <div className="absolute top-1 right-1 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-1.5 z-15">
                <Play className="w-3 h-3 text-white fill-current" />
                <span className="text-xs font-bold text-white">
                  {quiz.plays}
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-black text-gray-800 mb-2 line-clamp-1 dark:text-zinc-200">
                {quiz.title}
              </h2>

              <div className="flex flex-wrap items-center gap-3 mt-3">
                <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-sky-100 to-sky-200 text-cyan-700 px-3 py-1 rounded-full text-xs font-bold dark:from-zinc-300 dark:to-zinc-400 dark:text-zinc-800">
                  <Tag className="w-3 h-3" />
                  {quiz.type}
                </span>
              </div>

              {/* 태그 영역 */}
              {quiz.tags && quiz.tags.length > 0 && (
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
              )}
            </div>
          </div>
        </div>

        {/* 플레이 / 수정 / 삭제 버튼 */}
        <div className="flex gap-3 md:flex-shrink-0">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex-1 md:flex-initial"
          >
            <Link
              href={`/quiz?id=${quiz.id}`}
              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-sky-400 to-blue-500 hover:from-blue-600 hover:to-sky-600 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md dark:from-zinc-100 dark:to-zinc-400 dark:hover:from-zinc-50 dark:hover:to-zinc-300 dark:text-zinc-700"
            >
              <Play className="w-4 h-4" />
              <span>プレイ</span>
            </Link>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex-1 md:flex-initial"
          >
            <Link
              href={`/create?edit=${quiz.id}`}
              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-zinc-300 to-zinc-400 hover:from-zinc-100 hover:to-zinc-200 text-white hover:text-zinc-700 font-bold px-5 py-3 rounded-xl transition-all shadow-md dark:from-zinc-500 dark:to-zinc-600 dark:text-zinc-200 dark:hover:from-zinc-300 dark:hover:to-zinc-400 dark:hover:text-zinc-700"
            >
              <Edit2 className="w-4 h-4" />
              <span className="inline">編集</span>
            </Link>
          </motion.div>

          <motion.button
            type="button"
            onClick={() => onDelete(quiz.id)}
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white font-bold px-5 py-3 rounded-xl transition-all cursor-pointer dark:from-zinc-800 dark:to-zinc-950"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">削除</span>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};
