import { useEffect } from "react";
import type { Dispatch, SetStateAction } from "react";
import { supabase } from "@/lib/supabase";
import { ApiError } from "@/lib/api/client";
import { getQuizDetail } from "@/lib/api/quizzes";
import type { Question, Quiz } from "@/types/api";
import type { ShowQuizAlert } from "../types";
import { parseQuickStartSession } from "../utils/quickStartStorage";

type UseQuizLoaderParams = {
  quizId: string | null;
  mode: string | null;

  showAlert: ShowQuizAlert;
  onNavigateToList: () => void;

  setQuiz: Dispatch<SetStateAction<Quiz | null>>;
  setQuestions: Dispatch<SetStateAction<Question[]>>;
  setActiveQuestions: Dispatch<SetStateAction<Question[]>>;
  setReserveQuestions: Dispatch<SetStateAction<Question[]>>;
  setSelectedCount: Dispatch<SetStateAction<number>>;
  setTimeLimit: Dispatch<SetStateAction<number>>;
  setIsReady: Dispatch<SetStateAction<boolean>>;
  setCountdown: Dispatch<SetStateAction<number | null>>;
  setIsLoading: Dispatch<SetStateAction<boolean>>;
};

const shuffleQuestions = (questions: Question[]) => {
  // 원본 배열을 직접 바꾸지 않기 위해 복사 후 셔플한다.
  return [...questions].sort(() => 0.5 - Math.random());
};

export const useQuizLoader = ({
  quizId,
  mode,
  showAlert,
  onNavigateToList,
  setQuiz,
  setQuestions,
  setActiveQuestions,
  setReserveQuestions,
  setSelectedCount,
  setTimeLimit,
  setIsReady,
  setCountdown,
  setIsLoading,
}: UseQuizLoaderParams) => {
  useEffect(() => {
    const loadQuickStartQuiz = () => {
      let storedQuiz: string | null = null;
      let storedQuestions: string | null = null;

      try {
        storedQuiz = sessionStorage.getItem("quickStartQuiz");
        storedQuestions = sessionStorage.getItem("quickStartQuestions");
      } catch (error) {
        console.error("Quick Start 저장 데이터 접근 실패:", error);
      }

      const sessionData =
        storedQuiz && storedQuestions
          ? parseQuickStartSession(storedQuiz, storedQuestions)
          : null;

      if (!sessionData) {
        try {
          sessionStorage.removeItem("quickStartQuiz");
          sessionStorage.removeItem("quickStartQuestions");
        } catch (error) {
          console.error("Quick Start 저장 데이터 정리 실패:", error);
        }

        showAlert({
          title: "エラー",
          message:
            "クイックスタートのデータを読み込めませんでした。もう一度お試しください。",
          type: "error",
          showCancel: false,
          onConfirm: onNavigateToList,
        });
        return;
      }

      const { quiz: parsedQuiz, questions: parsedQuestions } = sessionData;

      setQuiz(parsedQuiz);
      setQuestions(parsedQuestions);

      const shuffledQuestions = shuffleQuestions(parsedQuestions);
      const targetCount = parsedQuiz.questionCount;

      const selected = shuffledQuestions.slice(0, targetCount);
      const reserve = shuffledQuestions.slice(targetCount);

      // quickstart는 재생 불가 영상 교체를 위해 예비 문제를 별도로 보관한다.
      setActiveQuestions(selected);
      setReserveQuestions(reserve);

      setTimeLimit(parsedQuiz.timeLimit);
      setIsReady(true);
      setCountdown(3);
    };

    const loadStoredQuiz = async () => {
      if (!quizId) {
        showAlert({
          title: "エラー",
          message: "クイズIDが見つかりません。",
          type: "error",
          onConfirm: onNavigateToList,
        });
        return;
      }

      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        // 비공개 퀴즈의 작성자 테스트 플레이를 허용하기 위해
        // 세션이 있으면 token을 보내고, 없으면 공개 퀴즈 조회로 처리한다.
        const result = await getQuizDetail(
          quizId,
          session?.access_token ?? null,
        );

        const { quiz: quizData, questions: questionsData } = result;

        setQuiz(quizData);
        setQuestions(questionsData);
        setSelectedCount(questionsData.length);

        // 動画 / 文字だけ 타입은 별도 시간 제한을 사용하지 않는다.
        if (quizData.type === "動画" || quizData.type === "文字だけ") {
          setTimeLimit(0);
        }
      } catch (error) {
        console.error("문제 로딩 에러:", error);

        if (error instanceof ApiError && error.status === 403) {
          showAlert({
            title: "アクセスできません",
            message: "このクイズは非公開です。",
            type: "error",
            onConfirm: onNavigateToList,
          });
          return;
        }

        if (error instanceof ApiError && error.status === 404) {
          showAlert({
            title: "見つかりません",
            message: "クイズが見つかりませんでした。",
            type: "error",
            onConfirm: onNavigateToList,
          });
          return;
        }

        showAlert({
          title: "エラー",
          message: "クイズを読み込めませんでした。",
          type: "error",
          onConfirm: onNavigateToList,
        });
      }
    };

    const loadQuiz = async () => {
      setIsLoading(true);

      try {
        if (mode === "quickstart") {
          loadQuickStartQuiz();
          return;
        }

        await loadStoredQuiz();
      } finally {
        setIsLoading(false);
      }
    };

    loadQuiz();
  }, [
    mode,
    quizId,
    onNavigateToList,
    showAlert,
    setActiveQuestions,
    setCountdown,
    setIsLoading,
    setIsReady,
    setQuestions,
    setQuiz,
    setReserveQuestions,
    setSelectedCount,
    setTimeLimit,
  ]);
};
