import { useEffect, useState } from "react";
import type { RefObject } from "react";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { supabase } from "@/lib/supabase";
import { ApiError } from "@/lib/api/client";
import { getQuizForEdit } from "@/lib/api/quizzes";
import type { CreateQuestion, ShowAlert } from "../types";
import type { QuizType } from "@/types/api";

type UseCreateQuizBootstrapParams = {
  editId: string | null;
  router: AppRouterInstance;
  closeAlert: () => void;
  showAlert: ShowAlert;

  accessTokenRef: RefObject<string | null>;

  setIsCheckingAuth: (value: boolean) => void;
  setAuthor: (value: string) => void;
  setUserId: (value: string | null) => void;

  setTitle: (value: string) => void;
  setType: (value: QuizType) => void;
  setDescription: (value: string) => void;
  setSelectedTags: (value: string[]) => void;
  setThumbnailPreview: (value: string) => void;
  setIsPublic: (value: boolean) => void;
  setQuestions: (value: CreateQuestion[]) => void;
};

export const useCreateQuizBootstrap = ({
  editId,
  router,
  closeAlert,
  showAlert,
  accessTokenRef,
  setIsCheckingAuth,
  setAuthor,
  setUserId,
  setTitle,
  setType,
  setDescription,
  setSelectedTags,
  setThumbnailPreview,
  setIsPublic,
  setQuestions,
}: UseCreateQuizBootstrapParams) => {
  const [isEditQuizLoading, setIsEditQuizLoading] = useState(Boolean(editId));

  // create 페이지 진입 시 모바일 접근, 로그인 상태, 작성자 nickname을 확인한다.
  useEffect(() => {
    const checkAccess = async () => {
      const isWidthMobile = window.innerWidth < 512;
      const isUserAgentMobile = /iPhone|iPad|iPod|Android/i.test(
        navigator.userAgent,
      );

      if (isWidthMobile || isUserAgentMobile) {
        showAlert(
          "モバイルではご利用いただけません。",
          "クイズの作成はPCで可能です！",
          "info",
          () => {
            closeAlert();
            router.push("/");
          },
        );
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        showAlert(
          "ログインが必要",
          "クイズを作るにはログインが必要です。",
          "info",
          () => {
            closeAlert();
            router.push("/login");
          },
        );
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("nickname")
        .eq("id", session.user.id)
        .single();

      if (!profile?.nickname) {
        showAlert(
          "エラー",
          "サーバとの通信中にエラーが発生しました",
          "error",
          () => {
            closeAlert();
            router.push("../");
          },
        );
        return;
      }

      // 이후 저장/cleanup 요청에서 재사용할 수 있도록 최신 access token을 보관한다.
      accessTokenRef.current = session.access_token;
      setAuthor(profile.nickname);
      setUserId(session.user.id);
      setIsCheckingAuth(false);
    };

    checkAccess();
  }, [
    router,
    closeAlert,
    showAlert,
    accessTokenRef,
    setAuthor,
    setIsCheckingAuth,
    setUserId,
  ]);

  // editId가 있는 경우 기존 퀴즈 데이터를 불러와 수정 화면 상태에 채운다.
  useEffect(() => {
    if (!editId) {
      setIsEditQuizLoading(false);
      return;
    }

    let isCancelled = false;
    setIsEditQuizLoading(true);

    const fetchQuizData = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (isCancelled) return;

        if (!session) {
          showAlert(
            "ログインが必要",
            "クイズを編集するにはログインが必要です。",
            "info",
            () => {
              closeAlert();
              router.push("/login");
            },
          );
          return;
        }

        // 수정용 API는 공개 여부와 관계없이 작성자 본인만 접근할 수 있다.
        const result = await getQuizForEdit(editId, session.access_token);

        if (isCancelled) return;

        if (result.status !== "success") {
          throw new Error("Failed to load quiz data");
        }

        const { quiz, questions: questionData } = result;

        if (quiz.user_id !== session.user.id) {
          showAlert(
            "アクセスできません",
            "このクイズを編集する権限がありません。",
            "error",
            () => {
              closeAlert();
              router.push("/my-quizzes");
            },
          );
          return;
        }

        // 기존 퀴즈 정보를 create 화면의 상태 구조에 맞춰 주입한다.
        setTitle(quiz.title);
        setType(quiz.type);
        setDescription(quiz.description || "");
        setSelectedTags(quiz.tags || []);
        setThumbnailPreview(quiz.thumbnail_url || "");
        setIsPublic(quiz.is_public ?? true);

        setQuestions(
          questionData.map((question) => ({
            ...question,
            // 업로드 UI 전용 상태는 DB에 없으므로 수정 모드 로딩 시 false로 보정한다.
            isUploading: false,
            isAnswerUploading: false,
            start_time: question.start_time ?? "",
            end_time: question.end_time ?? "",
            hint: question.hint ?? "",
            alt_answers: question.alt_answers ?? "",
            answer_image: question.answer_image ?? "",
            youtube_url: question.youtube_url ?? "",
          })),
        );
        setIsEditQuizLoading(false);
      } catch (error) {
        if (isCancelled) return;

        console.error("データ読み込みエラー:", error);

        if (error instanceof ApiError && error.status === 403) {
          showAlert(
            "アクセスできません",
            "このクイズを編集する権限がありません。",
            "error",
            () => {
              closeAlert();
              router.push("/my-quizzes");
            },
          );
          return;
        }

        if (error instanceof ApiError && error.status === 404) {
          showAlert(
            "見つかりません",
            "クイズが見つかりませんでした。",
            "error",
            () => {
              closeAlert();
              router.push("/my-quizzes");
            },
          );
          return;
        }

        showAlert(
          "エラー",
          "クイズ情報の読み込みに失敗しました。",
          "error",
          () => {
            closeAlert();
            router.push("/my-quizzes");
          },
        );
      }
    };

    fetchQuizData();

    return () => {
      isCancelled = true;
    };
  }, [
    editId,
    router,
    closeAlert,
    showAlert,
    setDescription,
    setIsPublic,
    setQuestions,
    setSelectedTags,
    setThumbnailPreview,
    setTitle,
    setType,
  ]);

  return { isEditQuizLoading };
};
