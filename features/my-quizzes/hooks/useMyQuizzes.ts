import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";

import { ApiError } from "@/lib/api/client";
import { getMyQuizzes } from "@/lib/api/quizzes";
import { supabase } from "@/lib/supabase";
import type { Quiz } from "@/types/api";

type AlertType = "success" | "error" | "info";

type ShowAlert = (options: {
  title?: string;
  message: string;
  type?: AlertType;
  showCancel?: boolean;
  onConfirm?: () => void;
}) => void;

type UseMyQuizzesParams = {
  showAlert: ShowAlert;
  closeAlert: () => void;
};

export const useMyQuizzes = ({ showAlert, closeAlert }: UseMyQuizzesParams) => {
  const router = useRouter();

  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          showAlert({
            title: "ログインが必要",
            message: "ログインが必要です。",
            type: "info",
            onConfirm: () => {
              closeAlert();
              router.push("/login");
            },
          });
          return;
        }

        setAccessToken(session.access_token);
      } catch (error) {
        console.error("session check error:", error);

        showAlert({
          title: "エラー",
          message: "ログイン情報の確認に失敗しました。",
          type: "error",
        });
      } finally {
        setIsCheckingSession(false);
      }
    };

    checkSession();
  }, [closeAlert, router, showAlert]);

  const {
    data: myQuizzesData,
    error: myQuizzesError,
    isLoading: isMyQuizzesLoading,
    mutate: mutateMyQuizzes,
  } = useSWR(
    accessToken ? ["/api/my-quizzes", accessToken] : null,
    ([, token]) => getMyQuizzes(token),
  );

  useEffect(() => {
    if (!myQuizzesError) return;

    if (myQuizzesError instanceof ApiError && myQuizzesError.status === 401) {
      showAlert({
        title: "ログインが必要",
        message: "もう一度ログインしてください。",
        type: "info",
        onConfirm: () => {
          closeAlert();
          router.push("/login");
        },
      });
      return;
    }

    showAlert({
      title: "エラー",
      message: "クイズの読み込みに失敗しました。",
      type: "error",
    });
  }, [closeAlert, myQuizzesError, router, showAlert]);

  const quizzes: Quiz[] = myQuizzesData?.data ?? [];
  const loading = isCheckingSession || isMyQuizzesLoading;

  return {
    accessToken,
    quizzes,
    loading,
    refreshMyQuizzes: mutateMyQuizzes,
  };
};
