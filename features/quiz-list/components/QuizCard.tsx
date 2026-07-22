import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import {
  Gamepad2,
  Image as ImageIcon,
  TextInitial,
  Play,
  Ungroup,
  Video,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Quiz } from "@/types/api";

type QuizCardProps = {
  quiz: Quiz;
  isMobile: boolean;
};

const TYPE_ICONS: Record<string, LucideIcon> = {
  画像: ImageIcon,
  一部表示: Ungroup,
  文字だけ: TextInitial,
  動画: Video,
};

const TYPE_COLORS: Record<string, string> = {
  画像: "from-blue-500 to-cyan-500",
  一部表示: "from-cyan-500 to-sky-500",
  文字だけ: "from-teal-500 to-cyan-500",
  動画: "from-blue-400 to-indigo-500",
};

export const QuizCard = ({ quiz, isMobile }: QuizCardProps) => {
  const TypeIcon = TYPE_ICONS[quiz.type] || Gamepad2;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ delay: 0.05 }}
      whileHover={isMobile ? {} : { y: -8, scale: 1.04 }}
    >
      <Link
        href={`/quiz/${quiz.public_id}`}
        className="group block bg-white dark:bg-zinc-800 duration-300 overflow-hidden h-full rounded-sm border border-slate-200"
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
              <TypeIcon className="h-20 w-20 text-white/50 group-hover:scale-110 transition-transform" />
            </div>
          )}
          <div className="absolute top-2 right-2 z-15 flex flex-row sm:flex-col items-end gap-1">
            {/* 퀴즈 타입 배지 */}
            <div className="bg-black/60 dark:bg-zinc-700 backdrop-blur-sm px-2 sm:px-3 py-1.5 rounded-sm flex items-center gap-2">
              <TypeIcon className="h-4 w-4 text-white dark:text-zinc-100" />
              <span className="hidden sm:inline text-xs font-medium text-white dark:text-zinc-100">
                {quiz.type}
              </span>
            </div>

            {/* 플레이 수 배지 */}
            <div className="bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-sm flex items-center gap-1.5">
              <Play className="w-3 h-3 text-white fill-current" />
              <span className="text-xs font-medium text-white">
                {quiz.plays}
              </span>
            </div>
          </div>
        </div>

        <div className="px-2 py-1 border-t border-slate-200 flex flex-col h-22 sm:h-24">
          <h3 className="text-sm sm:text-base font-bold text-gray-800 dark:text-zinc-200 mb-2.5 group-hover:text-blue-600 dark:group-hover:text-zinc-100 transition-colors line-clamp-1 tracking-tighter">
            {quiz.title}
          </h3>

          {quiz.description && (
            <p className="text-xs sm:text-sm text-gray-600 dark:text-zinc-300 sm:mb-4 line-clamp-2 leading-relaxed tracking-tight">
              {quiz.description}
            </p>
          )}
        </div>
      </Link>
    </motion.div>
  );
};
