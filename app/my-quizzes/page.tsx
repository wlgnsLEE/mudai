"use client";

import useSWR from "swr";
import { deleteQuiz, getMyQuizzes } from "@/lib/api/quizzes";
import type { Quiz } from "@/types/api";
import { ApiError } from "@/lib/api/client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase"; //  진짜 DB 연동
import { motion } from "motion/react";
import { CustomAlert } from "@/components/custom_alert";
import Loader from "@/components/my_list_loader";

// 페이지 컴포넌트들
import { MyQuizzesHeader } from "@/features/my-quizzes/components/MyQuizzesHeader";
import { EmptyMyQuizzesScreen } from "@/features/my-quizzes/components/EmptyMyQuizzesScreen";
import { MyQuizzesStats } from "@/features/my-quizzes/components/MyQuizzesStats";
import { MyQuizzesList } from "@/features/my-quizzes/components/MyQuizzesList";

export default function MyQuizzesPage() {
  const router = useRouter();
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info" as "success" | "error" | "info",
    showCancel: false,
    onConfirm: () => {},
  });

  const closeAlert = () =>
    setAlertConfig((prev) => ({ ...prev, isOpen: false }));

  // 알림창 호출 헬퍼 함수
  const showAlert = (options: {
    title?: string;
    message: string;
    type?: "success" | "error" | "info";
    showCancel?: boolean;
    onConfirm?: () => void;
  }) => {
    setAlertConfig({
      isOpen: true,
      title: options.title || "",
      message: options.message,
      type: options.type || "info",
      showCancel: options.showCancel || false,
      onConfirm: options.onConfirm || closeAlert,
    });
  };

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
  }, [router]);

  const {
    data: myQuizzesData,
    error: myQuizzesError,
    isLoading: isMyQuizzesLoading,
    mutate: mutateMyQuizzes,
  } = useSWR(
    accessToken ? ["/api/my-quizzes", accessToken] : null,
    ([, token]) => getMyQuizzes(token),
  );

  const quizzes: Quiz[] = myQuizzesData?.data ?? [];
  const loading = isCheckingSession || isMyQuizzesLoading;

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
  }, [myQuizzesError, router]);

  const executeDelete = async (quizId: number) => {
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

        mutateMyQuizzes();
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
  };

  // 퀴즈 삭제 함수 (문제부터 먼저 지우는 폭포수 삭제 로직 완벽 유지)
  const handleDelete = async (quizId: number) => {
    showAlert({
      title: "クイズの削除",
      message: "本当に削除しますか？",
      type: "error",
      showCancel: true, // 취소 버튼 표시
      onConfirm: () => executeDelete(quizId), // 확인 시 진짜 삭제 실행
    });
  };

  //  로딩 화면
  if (loading) {
    return <Loader />;
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-back">
      {/* Header */}
      <MyQuizzesHeader />

      {/* Main Content */}
      <main className="relative z-10 px-3 sm:px-6 pb-20">
        <div className="max-w-6xl mx-auto">
          {quizzes.length === 0 ? (
            //  만든 퀴즈가 없을 때 화면
            <EmptyMyQuizzesScreen />
          ) : (
            <>
              {/* 내 퀴즈 통계 대시보드 */}
              <MyQuizzesStats quizzes={quizzes} />

              {/*  퀴즈 리스트 */}
              <MyQuizzesList quizzes={quizzes} onDelete={handleDelete} />
            </>
          )}
        </div>
      </main>

      {/* Bottom Decorative Gradient */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-cyan-300 via-blue-300 to-indigo-300 dark:from-zinc-300 dark:via-zinc-500 dark:to-zinc-800"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.8, duration: 1 }}
      />

      <CustomAlert
        isOpen={alertConfig.isOpen}
        onClose={closeAlert}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        showCancel={alertConfig.showCancel}
        onConfirm={alertConfig.onConfirm}
      />
    </div>
  );
}
