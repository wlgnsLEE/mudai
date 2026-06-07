import { useCallback } from "react";
import type { Dispatch, SetStateAction } from "react";
import { normalizeText } from "@/lib/api/normalize";
import type { Question } from "@/types/api";

type UseAnswerCheckerParams = {
  userInput: string;
  currentIndex: number;
  activeQuestions: Question[];
  timeLimit: number;

  setUserInput: Dispatch<SetStateAction<string>>;
  setFeedback: Dispatch<SetStateAction<string>>;
  setIsCorrect: Dispatch<SetStateAction<boolean>>;
  setCombo: Dispatch<SetStateAction<number>>;
  setMaxCombo: Dispatch<SetStateAction<number>>;
  setScore: Dispatch<SetStateAction<number>>;
  setCurrentIndex: Dispatch<SetStateAction<number>>;
  setTimeLeft: Dispatch<SetStateAction<number>>;
  setIsFinished: Dispatch<SetStateAction<boolean>>;
  setIsPlaying: Dispatch<SetStateAction<boolean>>;
  setIsCheckingAnswer: Dispatch<SetStateAction<boolean>>;
};

const normalizeAnswer = (value: string) => {
  if (!value) return "";

  // 히라가나를 가타카나로 맞춰서 발음 기준 비교를 쉽게 만든다.
  const katakanaValue = value.replace(/[\u3041-\u3096]/g, (match) =>
    String.fromCharCode(match.charCodeAt(0) + 0x60),
  );

  return katakanaValue
    .toLowerCase()
    .trim()
    .replace(/[。.]/g, "")
    .replace(/\s+/g, "");
};

const splitAltAnswers = (altAnswers?: string | null) => {
  if (!altAnswers) return [];

  // 일본어/중국어/영어 콤마를 모두 별해 구분자로 허용한다.
  return altAnswers
    .split(/\s*[、，,]\s*/)
    .map((answer) => normalizeAnswer(answer))
    .filter(Boolean);
};

export const useAnswerChecker = ({
  userInput,
  currentIndex,
  activeQuestions,
  timeLimit,
  setUserInput,
  setFeedback,
  setIsCorrect,
  setCombo,
  setMaxCombo,
  setScore,
  setCurrentIndex,
  setTimeLeft,
  setIsFinished,
  setIsPlaying,
  setIsCheckingAnswer,
}: UseAnswerCheckerParams) => {
  const goToNextQuestion = useCallback(() => {
    setFeedback("");
    setIsCorrect(false);
    setUserInput("");
    setIsPlaying(false);

    if (currentIndex + 1 < activeQuestions.length) {
      setCurrentIndex(currentIndex + 1);
      setTimeLeft(timeLimit);
      return;
    }

    setIsFinished(true);
  }, [
    activeQuestions.length,
    currentIndex,
    setCurrentIndex,
    setFeedback,
    setIsCorrect,
    setIsFinished,
    setIsPlaying,
    setTimeLeft,
    setUserInput,
    timeLimit,
  ]);

  const passCurrentQuestion = useCallback(() => {
    const currentQuestion = activeQuestions[currentIndex];

    if (!currentQuestion) return;

    // 패스는 오답 처리와 동일하게 combo를 초기화한다.
    setFeedback(`残念！正解は「${currentQuestion.answer}」🥲`);
    setIsCorrect(false);
    setCombo(0);
  }, [activeQuestions, currentIndex, setCombo, setFeedback, setIsCorrect]);

  const checkAnswer = useCallback(async () => {
    if (!userInput) return;

    const currentQuestion = activeQuestions[currentIndex];

    if (!currentQuestion) return;

    setIsCheckingAnswer(true);

    try {
      const normalizedInput = normalizeAnswer(userInput);
      const normalizedMainAnswer = normalizeAnswer(currentQuestion.answer);
      const altAnswersArray = splitAltAnswers(currentQuestion.alt_answers);

      let isAnswerCorrect =
        normalizedInput === normalizedMainAnswer ||
        altAnswersArray.includes(normalizedInput);

      // 1차 비교에서 실패한 경우에만 백엔드 발음 정규화 API로 2차 검증한다.
      if (!isAnswerCorrect) {
        try {
          const [inputData, answerData] = await Promise.all([
            normalizeText(userInput),
            normalizeText(currentQuestion.answer),
          ]);

          if (
            inputData.status === "success" &&
            answerData.status === "success"
          ) {
            const inputKana = normalizeAnswer(inputData.normalized);
            const inputRomaji = inputData.romaji
              ? inputData.romaji.toLowerCase().trim().replace(/'/g, "")
              : "";

            const answerKana = normalizeAnswer(answerData.normalized);
            const answerRomaji = answerData.romaji
              ? answerData.romaji.toLowerCase().trim().replace(/'/g, "")
              : "";

            if (
              (inputKana && inputKana === answerKana) ||
              (inputRomaji && inputRomaji === answerRomaji) ||
              altAnswersArray.includes(inputKana) ||
              (inputRomaji && altAnswersArray.includes(inputRomaji))
            ) {
              isAnswerCorrect = true;
            }
          }
        } catch (error) {
          // normalize API 실패 시에도 1차 판정 결과 기준으로 계속 진행한다.
          console.error("error-normalize(back):", error);
        }
      }

      if (isAnswerCorrect) {
        setFeedback("正解！🎉");
        setIsCorrect(true);

        setCombo((prevCombo) => {
          const nextCombo = prevCombo + 1;

          // combo 업데이트와 동시에 maxCombo도 최신값 기준으로 갱신한다.
          setMaxCombo((prevMaxCombo) => Math.max(prevMaxCombo, nextCombo));

          return nextCombo;
        });

        setScore((prevScore) => prevScore + 1);
        return;
      }

      setFeedback(`残念！正解は「${currentQuestion.answer}」🥲`);
      setIsCorrect(false);
      setCombo(0);
    } finally {
      setIsCheckingAnswer(false);
    }
  }, [
    activeQuestions,
    currentIndex,
    setCombo,
    setFeedback,
    setIsCheckingAnswer,
    setIsCorrect,
    setMaxCombo,
    setScore,
    userInput,
  ]);

  return {
    checkAnswer,
    passCurrentQuestion,
    goToNextQuestion,
  };
};
