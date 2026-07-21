import { useCallback } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { Question } from "@/types/api";

type UseQuizSessionControlsParams = {
  mode: string | null;
  questions: Question[];
  selectedCount: number;

  setActiveQuestions: Dispatch<SetStateAction<Question[]>>;
  setIsReady: Dispatch<SetStateAction<boolean>>;
  setCountdown: Dispatch<SetStateAction<number | null>>;

  setCurrentIndex: Dispatch<SetStateAction<number>>;
  setAttemptId: Dispatch<SetStateAction<string>>;
  setCombo: Dispatch<SetStateAction<number>>;
  setScore: Dispatch<SetStateAction<number>>;
  setIsFinished: Dispatch<SetStateAction<boolean>>;
  setUserInput: Dispatch<SetStateAction<string>>;
  setFeedback: Dispatch<SetStateAction<string>>;
  setIsCorrect: Dispatch<SetStateAction<boolean>>;
  setIsPlaying: Dispatch<SetStateAction<boolean>>;
  setIsBuffering: Dispatch<SetStateAction<boolean>>;
};

const shuffleQuestions = (questions: Question[]) => {
  // 원본 questions 배열을 직접 변경하지 않도록 복사 후 섞는다.
  return [...questions].sort(() => 0.5 - Math.random());
};

export const useQuizSessionControls = ({
  mode,
  questions,
  selectedCount,
  setActiveQuestions,
  setIsReady,
  setCountdown,
  setCurrentIndex,
  setAttemptId,
  setCombo,
  setScore,
  setIsFinished,
  setUserInput,
  setFeedback,
  setIsCorrect,
  setIsPlaying,
  setIsBuffering,
}: UseQuizSessionControlsParams) => {
  const handleStartQuiz = useCallback(() => {
    const shuffled = shuffleQuestions(questions);
    const selected = shuffled.slice(0, selectedCount);

    // 시작 전 설정에서 고른 출제 수만큼 activeQuestions를 구성한다.
    setAttemptId(crypto.randomUUID());
    setActiveQuestions(selected);
    setIsReady(true);
    setCountdown(3);
  }, [
    questions,
    selectedCount,
    setActiveQuestions,
    setAttemptId,
    setCountdown,
    setIsReady,
  ]);

  const restartQuiz = useCallback(() => {
    // quickstart는 시작 전 설정 화면 없이 바로 카운트다운으로 재시작한다.
    // 일반 퀴즈는 다시 출제 수/제한 시간을 고를 수 있게 시작 전 화면으로 되돌린다.
    if (mode === "quickstart") {
      setCountdown(3);
    } else {
      setIsReady(false);
    }

    setCurrentIndex(0);
    setCombo(0);
    setScore(0);
    setIsFinished(false);
    setUserInput("");
    setFeedback("");
    setIsCorrect(false);
    setIsPlaying(false);
    setIsBuffering(false);
  }, [
    mode,
    setCombo,
    setCountdown,
    setCurrentIndex,
    setFeedback,
    setIsBuffering,
    setIsCorrect,
    setIsFinished,
    setIsPlaying,
    setIsReady,
    setScore,
    setUserInput,
  ]);

  return {
    handleStartQuiz,
    restartQuiz,
  };
};
