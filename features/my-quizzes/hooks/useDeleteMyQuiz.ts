import { useCallback } from "react";
import { useRouter } from "next/navigation";

import { ApiError } from "@/lib/api/client";
import { deleteQuiz } from "@/lib/api/quizzes";

type AlertType = "success" | "error" | "info";

type ShowAlert = (options: {
  title?: string;
  message: string;
  type?: AlertType;
  showCancel?: boolean;
  onConfirm?: () => void;
}) => void;

type UseDeleteMyQuizParams = {
  accessToken: string | null;
  showAlert: ShowAlert;
  closeAlert: () => void;
  refreshMyQuizzes: () => void | Promise<unknown>;
};

export const useDeleteMyQuiz = ({
  accessToken,
  showAlert,
  closeAlert,
  refreshMyQuizzes,
}: UseDeleteMyQuizParams) => {
  const router = useRouter();

  const executeDelete = useCallback(
    async (quizId: number) => {
      closeAlert();

      try {
        if (!accessToken) {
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

        const result = await deleteQuiz(quizId, accessToken);

        if (result.status === "success") {
          showAlert({
            title: "削除完了",
            message: "削除しました！",
            type: "success",
          });

          // 삭제 성공 후 SWR 캐시를 갱신해서 화면 목록을 최신 상태로 맞춘다.
          refreshMyQuizzes();
        }
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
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

        if (error instanceof ApiError && error.status === 403) {
          showAlert({
            title: "アクセスできません",
            message: "このクイズを削除する権限がありません。",
            type: "error",
          });
          return;
        }

        if (error instanceof ApiError && error.status === 404) {
          showAlert({
            title: "見つかりません",
            message: "クイズが見つかりませんでした。",
            type: "error",
          });
          return;
        }

        showAlert({
          title: "エラー",
          message: "削除に失敗しました。",
          type: "error",
        });
      }
    },
    [accessToken, closeAlert, refreshMyQuizzes, router, showAlert],
  );

  const handleDelete = useCallback(
    (quizId: number) => {
      showAlert({
        title: "クイズの削除",
        message: "本当に削除しますか？",
        type: "error",
        showCancel: true,
        onConfirm: () => executeDelete(quizId),
      });
    },
    [executeDelete, showAlert],
  );

  return {
    handleDelete,
  };
};
