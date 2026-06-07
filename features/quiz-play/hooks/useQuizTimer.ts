import { useEffect } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { Question } from "@/types/api";

type UseQuizTimerParams = {
  countdown: number | null;
  timeLimit: number;
  timeLeft: number;

  isReady: boolean;
  isFinished: boolean;
  feedback: string;
  isAlertOpen: boolean;

  currentIndex: number;
  activeQuestions: Question[];

  setCountdown: Dispatch<SetStateAction<number | null>>;
  setTimeLeft: Dispatch<SetStateAction<number>>;
  setFeedback: Dispatch<SetStateAction<string>>;
  setIsCorrect: Dispatch<SetStateAction<boolean>>;
  setCombo: Dispatch<SetStateAction<number>>;
};

export const useQuizTimer = ({
  countdown,
  timeLimit,
  timeLeft,
  isReady,
  isFinished,
  feedback,
  isAlertOpen,
  currentIndex,
  activeQuestions,
  setCountdown,
  setTimeLeft,
  setFeedback,
  setIsCorrect,
  setCombo,
}: UseQuizTimerParams) => {
  // 시작 전 3, 2, 1 카운트다운.
  // 0이 되면 실제 문제 제한 시간 타이머를 초기화한다.
  useEffect(() => {
    if (countdown === null || countdown <= 0) {
      if (countdown === 0) {
        setCountdown(null);
        setTimeLeft(timeLimit);
      }

      return;
    }

    const timer = setTimeout(() => {
      setCountdown(countdown - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, setCountdown, setTimeLeft, timeLimit]);

  // 일반 이미지/텍스트 퀴즈용 제한 시간 타이머.
  // 動画 / 文字だけ 타입은 timeLimit이 0이므로 여기서 동작하지 않는다.
  useEffect(() => {
    if (
      !isReady ||
      isFinished ||
      timeLimit === 0 ||
      feedback !== "" ||
      countdown !== null ||
      isAlertOpen
    ) {
      return;
    }

    if (timeLeft < 0) {
      const currentQuestion = activeQuestions[currentIndex];

      if (!currentQuestion) return;

      setFeedback(`時間切れ！正解は「${currentQuestion.answer}」⏳`);
      setIsCorrect(false);
      setCombo(0);
      return;
    }

    const timerId = setInterval(() => {
      // 0.1초 단위로 줄여 progress bar가 부드럽게 감소하게 한다.
      setTimeLeft((prev) => prev - 0.1);
    }, 100);

    return () => clearInterval(timerId);
  }, [
    activeQuestions,
    countdown,
    currentIndex,
    feedback,
    isAlertOpen,
    isFinished,
    isReady,
    setCombo,
    setFeedback,
    setIsCorrect,
    setTimeLeft,
    timeLeft,
    timeLimit,
  ]);
};
