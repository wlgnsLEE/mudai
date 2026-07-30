import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { submitQuizResult } from "@/lib/api/quizzes";
import type { Quiz, QuizResultRanking } from "@/types/api";

type UseSubmitQuizResultParams = {
  isFinished: boolean;
  quiz: Quiz | null;
  mode: string | null;
  attemptId: string;
  score: number;
  totalQuestions: number;
};

export const useSubmitQuizResult = ({
  isFinished,
  quiz,
  mode,
  attemptId,
  score,
  totalQuestions,
}: UseSubmitQuizResultParams) => {
  const submittedAttemptRef = useRef<string | null>(null);
  const [ranking, setRanking] = useState<QuizResultRanking | null>(null);
  const [isRankingLoading, setIsRankingLoading] = useState(false);
  const [rankingError, setRankingError] = useState<unknown>(null);
  const [resultAttemptId, setResultAttemptId] = useState<string | null>(null);

  useEffect(() => {
    if (!isFinished) {
      submittedAttemptRef.current = null;
      return;
    }

    if (
      !quiz ||
      mode === "quickstart" ||
      !attemptId ||
      submittedAttemptRef.current === attemptId
    ) {
      return;
    }

    submittedAttemptRef.current = attemptId;

    const submitResult = async () => {
      setResultAttemptId(attemptId);
      setRanking(null);
      setIsRankingLoading(true);
      setRankingError(null);

      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        const result = await submitQuizResult(
          quiz.id,
          {
            attempt_id: attemptId,
            score,
            total_questions: totalQuestions,
          },
          session?.access_token,
        );

        setRanking(result.ranking);
      } catch (error) {
        console.error("クイズ結果の集計エラー:", error);
        setRankingError(error);
      } finally {
        setIsRankingLoading(false);
      }
    };

    void submitResult();
  }, [attemptId, isFinished, mode, quiz, score, totalQuestions]);

  const isCurrentAttempt = isFinished && resultAttemptId === attemptId;

  return {
    ranking: isCurrentAttempt ? ranking : null,
    isRankingLoading: isCurrentAttempt && isRankingLoading,
    rankingError: isCurrentAttempt ? rankingError : null,
  };
};
