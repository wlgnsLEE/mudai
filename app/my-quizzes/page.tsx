"use client";

import { useCallback, useState } from "react";
import { motion } from "motion/react";
import { CustomAlert } from "@/components/custom_alert";
import Loader from "@/components/my_list_loader";

// 각종 hook들
import { useMyQuizzes } from "@/features/my-quizzes/hooks/useMyQuizzes";
import { useDeleteMyQuiz } from "@/features/my-quizzes/hooks/useDeleteMyQuiz";

// 페이지 컴포넌트들
import { MyQuizzesHeader } from "@/features/my-quizzes/components/MyQuizzesHeader";
import { EmptyMyQuizzesScreen } from "@/features/my-quizzes/components/EmptyMyQuizzesScreen";
import { MyQuizzesStats } from "@/features/my-quizzes/components/MyQuizzesStats";
import { MyQuizzesList } from "@/features/my-quizzes/components/MyQuizzesList";

export default function MyQuizzesPage() {
  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info" as "success" | "error" | "info",
    showCancel: false,
    onConfirm: () => {},
  });

  type AlertType = "success" | "error" | "info";

  type AlertOptions = {
    title?: string;
    message: string;
    type?: AlertType;
    showCancel?: boolean;
    onConfirm?: () => void;
  };

  const closeAlert = useCallback(() => {
    setAlertConfig((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const showAlert = useCallback(
    (options: AlertOptions) => {
      setAlertConfig({
        isOpen: true,
        title: options.title || "",
        message: options.message,
        type: options.type || "info",
        showCancel: options.showCancel || false,
        onConfirm: options.onConfirm || closeAlert,
      });
    },
    [closeAlert],
  );

  const { accessToken, quizzes, loading, refreshMyQuizzes } = useMyQuizzes({
    showAlert,
    closeAlert,
  });

  const { handleDelete } = useDeleteMyQuiz({
    accessToken,
    showAlert,
    closeAlert,
    refreshMyQuizzes,
  });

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

      {/* 약간의 데코 요소 (하찮은 선 하나) */}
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
