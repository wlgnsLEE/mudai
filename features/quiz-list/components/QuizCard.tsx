import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { Play } from "lucide-react";
import type { Quiz } from "@/types/api";

type QuizCardProps = {
  quiz: Quiz;
  isMobile: boolean;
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

export const QuizCard = ({ quiz, isMobile }: QuizCardProps) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ delay: 0.05 }}
      whileHover={isMobile ? {} : { y: -8, scale: 1.04 }}
    >
      {/* Link로 감싸서 카드 전체를 클릭 가능하게 만든다. */}
      <Link
        href={`/quiz?id=${quiz.id}`}
        className="group block bg-white dark:bg-zinc-800 rounded-3xl shadow-xl hover:shadow-2xl dark:hover:shadow-[0_0_24px_4px_rgba(113,113,122,1.0)] transition-shadow duration-300 overflow-hidden h-full"
      >
        <div className="relative h-44 overflow-hidden">
          <div
            className={`absolute inset-0 bg-gradient-to-br ${
              TYPE_COLORS[quiz.type] || "from-gray-400 to-gray-500"
            }`}
          />

          {quiz.thumbnail_url ? (
            <Image
              src={quiz.thumbnail_url}
              alt={`${quiz.title} thumbnail`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover z-10"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <span className="text-7xl opacity-30 group-hover:scale-110 transition-transform">
                {TYPE_ICONS[quiz.type] || "🎮"}
              </span>
            </div>
          )}

          {/* 퀴즈 타입 배지 */}
          <div className="absolute top-2 left-2 bg-white/95 dark:bg-zinc-700 backdrop-blur-sm px-4 py-1.5 rounded-full flex items-center gap-2 shadow-lg z-15">
            <span className="text-sm">{TYPE_ICONS[quiz.type]}</span>
            <span className="text-xs font-bold text-gray-700 dark:text-zinc-100">
              {quiz.type}
            </span>
          </div>

          {/* 플레이 수 배지 */}
          <div className="absolute top-2 right-2 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-1.5 z-15">
            <Play className="w-3 h-3 text-white fill-current" />
            <span className="text-xs font-bold text-white">{quiz.plays}</span>
          </div>
        </div>

        <div className="px-2 py-1 flex flex-col h-22 sm:h-24">
          <h3 className="text-sm sm:text-base font-black text-gray-800 dark:text-zinc-200 mb-2.5 group-hover:text-cyan-600 dark:group-hover:text-zinc-100 transition-colors line-clamp-1">
            {quiz.title}
          </h3>

          {quiz.description && (
            <p className="text-xs sm:text-sm text-gray-600 dark:text-zinc-300 sm:mb-4 line-clamp-2 leading-relaxed">
              {quiz.description}
            </p>
          )}
        </div>
      </Link>
    </motion.div>
  );
};
