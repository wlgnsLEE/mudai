import { motion } from "motion/react";
import {
  CheckCircle,
  Image as ImageIcon,
  PencilLine,
  Plus,
  Trash2,
  Video,
} from "lucide-react";
import type { CreateQuestion } from "../types";
import { getYoutubeThumbnail } from "../utils";
import type { QuizType } from "@/types/api";
import { CreatePreviewImage } from "./CreatePreviewImage";

type QuestionCardGridProps = {
  questions: CreateQuestion[];
  quizType: QuizType;
  onOpenQuestion: (index: number) => void;
  onRemoveQuestion: (index: number, e: React.MouseEvent) => void;
  onAddQuestion: () => void;
};

export const QuestionCardGrid = ({
  questions,
  quizType,
  onOpenQuestion,
  onRemoveQuestion,
  onAddQuestion,
}: QuestionCardGridProps) => {
  return (
    <div className="bg-white/95 backdrop-blur-xl rounded-[2rem] p-6 shadow-2xl border dark:bg-zinc-700 dark:border-zinc-600">
      <h2 className="text-xl sm:text-2xl font-black text-gray-800 dark:text-zinc-200 mb-6 flex items-center gap-2">
        <CheckCircle className="w-6 h-6 text-sky-500 dark:text-zinc-200" />
        問題の構成
        <span className="text-sm font-bold text-gray-400">
          ({questions.length}問)
        </span>
      </h2>

      {/* 문제 카드 그리드: 문제 선택/삭제/추가만 담당한다. */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {questions.map((question, index) => {
          const youtubeThumbnail =
            quizType === "動画"
              ? getYoutubeThumbnail(question.youtube_url)
              : null;

          return (
            <motion.div
              key={index}
              onClick={() => onOpenQuestion(index)}
              className="relative aspect-[3/4] rounded-2xl bg-gray-50 border-2 border-gray-200 p-3 flex flex-col justify-between shadow-lg hover:shadow-xl hover:border-sky-400 transition-all cursor-pointer dark:bg-zinc-800 dark:border-zinc-800 dark:hover:border-zinc-300 group overflow-hidden"
              whileHover={{ y: -4 }}
            >
              {/* 카드 상단: 문제 번호와 삭제 버튼 */}
              <div className="flex items-center justify-between z-10">
                <span className="bg-sky-500 text-white font-black text-xs px-2.5 py-1 rounded-lg dark:bg-zinc-600">
                  Q{index + 1}
                </span>

                <motion.button
                  type="button"
                  onClick={(e) => onRemoveQuestion(index, e)}
                  className="opacity-0 group-hover:opacity-100 bg-red-500 text-white p-1.5 rounded-full shadow-md hover:bg-red-600 transition-all cursor-pointer"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Trash2 className="w-4 h-4" />
                </motion.button>
              </div>

              {/* 카드 중앙: 퀴즈 타입에 맞춰 미리보기 표시 */}
              <div className="flex-1 flex items-center justify-center my-3 relative overflow-hidden rounded-xl bg-gray-100 dark:bg-zinc-900 border border-gray-200/50 dark:border-none">
                {quizType === "動画" && youtubeThumbnail ? (
                  <CreatePreviewImage
                    src={youtubeThumbnail}
                    alt="yt-thumb"
                    sizes="(max-width: 640px) 50vw, 220px"
                    className="object-cover"
                  />
                ) : quizType === "文字だけ" && question.image_text ? (
                  <p className="text-xs font-black text-center px-2 text-gray-700 dark:text-zinc-300 line-clamp-4">
                    {question.image_text}
                  </p>
                ) : question.image_text.startsWith("http") ? (
                  <CreatePreviewImage
                    src={question.image_text}
                    alt="img-thumb"
                    sizes="(max-width: 640px) 50vw, 220px"
                    className="object-cover"
                  />
                ) : (
                  <div className="text-gray-300 dark:text-zinc-600 flex flex-col items-center gap-1">
                    {quizType === "動画" ? (
                      <Video className="w-6 h-6" />
                    ) : quizType === "文字だけ" ? (
                      <PencilLine className="w-6 h-6" />
                    ) : (
                      <ImageIcon className="w-6 h-6" />
                    )}

                    <span className="text-[10px] font-bold">未入力</span>
                  </div>
                )}
              </div>

              {/* 카드 하단: 정답 미리보기 */}
              <div className="text-center truncate z-10">
                <p className="text-xs font-black text-gray-800 dark:text-zinc-200">
                  {question.answer || "答えを入力"}
                </p>
              </div>
            </motion.div>
          );
        })}

        {/* 문제 추가 카드 */}
        <motion.button
          type="button"
          onClick={onAddQuestion}
          className="aspect-[3/4] rounded-2xl bg-sky-50/50 hover:bg-sky-50 border-2 border-dashed border-sky-200 flex flex-col items-center justify-center gap-2 cursor-pointer dark:bg-zinc-800/30 dark:border-zinc-600 dark:hover:bg-zinc-800 group transition-all"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="bg-sky-500 text-white p-3 rounded-full group-hover:scale-110 transition-transform shadow-lg dark:bg-zinc-500">
            <Plus className="w-6 h-6" />
          </div>

          <span className="font-bold text-sm text-sky-700 dark:text-zinc-400">
            問題を増やす
          </span>
        </motion.button>
      </div>
    </div>
  );
};
