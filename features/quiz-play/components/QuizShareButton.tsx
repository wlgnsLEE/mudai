"use client";

import { useState } from "react";
import { Share } from "lucide-react";

import type { ShowQuizAlert } from "@/features/quiz-play/types";
import { shareQuiz } from "@/features/quiz-play/utils/shareQuiz";

type QuizShareButtonProps = {
  publicId: string;
  quizTitle: string;
  showAlert: ShowQuizAlert;
};

export const QuizShareButton = ({
  publicId,
  quizTitle,
  showAlert,
}: QuizShareButtonProps) => {
  const [isSharing, setIsSharing] = useState(false);

  const handleShare = async () => {
    if (isSharing) return;

    try {
      setIsSharing(true);

      const result = await shareQuiz({
        title: `${quizTitle} | Quiz Home`,
        // 필요시 text추가 (예시: text: `「${quizTitle}」に挑戦しよう！`,)
        url: new URL(`/quiz/${publicId}`, window.location.origin).toString(),
      });

      if (result === "copied") {
        showAlert({
          title: "リンクをコピーしました",
          message: "クイズの共有リンクをクリップボードにコピーしました。",
          type: "success",
        });
      }
    } catch {
      showAlert({
        title: "共有できませんでした",
        message: "時間をおいてもう一度お試しください。",
        type: "error",
      });
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleShare()}
      disabled={isSharing}
      className="group inline-flex h-10 w-9 cursor-pointer items-center justify-center rounded-b-md border-x border-b border-slate-200 bg-slate-50 text-slate-500 shadow-sm transition-colors hover:bg-slate-200 hover:text-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-600 dark:hover:text-sky-400"
      aria-label="このクイズを共有"
      title="このクイズを共有"
    >
      <Share className="h-4 w-4 transition-transform group-hover:scale-110" />
    </button>
  );
};
