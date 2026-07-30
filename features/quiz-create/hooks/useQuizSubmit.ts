import { useCallback } from "react";
import type { RefObject } from "react";
import { supabase } from "@/lib/supabase";
import { ApiError } from "@/lib/api/client";
import { createQuiz, updateQuiz } from "@/lib/api/quizzes";
import type {
  CleanupFile,
  QuizMutationPayload,
  QuizTag,
  QuizType,
} from "@/types/api";
import type { CreateQuestion, ShowAlert } from "../types";
import { toSecondsNumber } from "../utils";
import { QUIZ_INPUT_LIMITS } from "../constants";

type UseQuizSubmitParams = {
  editId: string | null;

  title: string;
  userId: string | null;
  quizType: QuizType;
  selectedTags: QuizTag[];
  description: string;
  isPublic: boolean;
  questions: CreateQuestion[];

  accessTokenRef: RefObject<string | null>;
  pendingUploads: RefObject<CleanupFile[]>;

  setIsSubmitting: (value: boolean) => void;
  buildThumbnailUrl: () => Promise<string>;

  showAlert: ShowAlert;

  // 로그인 만료/누락 시 페이지 이동은 page.tsx가 담당하게 해서 hook의 역할을 줄인다.
  onLoginRequired: () => void;

  // 저장 성공 후 alert와 이동도 page.tsx에서 처리한다.
  onSaveSuccess: (isEdit: boolean) => void;
};

const hasInvalidQuestion = ({
  questions,
  quizType,
}: {
  questions: CreateQuestion[];
  quizType: QuizType;
}) => {
  if (questions.length === 0) return true;

  return questions.some((question) => {
    if (!question.answer.trim()) return true;

    // 動画 타입은 youtube_url이 필수, 나머지는 image_text가 필수다.
    return quizType === "動画"
      ? !question.youtube_url.trim()
      : !question.image_text.trim();
  });
};

const hasExceededInputLimit = ({
  title,
  description,
  selectedTags,
  questions,
  quizType,
}: {
  title: string;
  description: string;
  selectedTags: QuizTag[];
  questions: CreateQuestion[];
  quizType: QuizType;
}) => {
  if (
    title.trim().length > QUIZ_INPUT_LIMITS.title ||
    description.length > QUIZ_INPUT_LIMITS.description ||
    selectedTags.length > 2 ||
    questions.length > QUIZ_INPUT_LIMITS.questions
  ) {
    return true;
  }

  return questions.some((question) => {
    const promptLimit =
      quizType === "文字だけ"
        ? QUIZ_INPUT_LIMITS.textPrompt
        : QUIZ_INPUT_LIMITS.url;
    const startTime = toSecondsNumber(question.start_time);
    const endTime = toSecondsNumber(question.end_time);

    return (
      question.image_text.length > promptLimit ||
      question.answer.trim().length > QUIZ_INPUT_LIMITS.answer ||
      question.alt_answers.length > QUIZ_INPUT_LIMITS.altAnswers ||
      question.hint.length > QUIZ_INPUT_LIMITS.hint ||
      question.answer_image.length > QUIZ_INPUT_LIMITS.url ||
      question.youtube_url.length > QUIZ_INPUT_LIMITS.url ||
      startTime < 0 ||
      startTime > QUIZ_INPUT_LIMITS.videoTimeSeconds ||
      endTime < 0 ||
      endTime > QUIZ_INPUT_LIMITS.videoTimeSeconds
    );
  });
};

const buildQuizPayload = ({
  title,
  userId,
  quizType,
  selectedTags,
  description,
  finalThumbnailUrl,
  isPublic,
  questions,
}: {
  title: string;
  userId: string | null;
  quizType: QuizType;
  selectedTags: QuizTag[];
  description: string;
  finalThumbnailUrl: string;
  isPublic: boolean;
  questions: CreateQuestion[];
}): QuizMutationPayload => {
  return {
    title,
    type: quizType,
    user_id: userId,
    tags: selectedTags,
    description,
    thumbnail_url: finalThumbnailUrl,
    is_public: isPublic,
    questions: questions.map((question) => ({
      // UI 전용 상태(isUploading 등)는 제외하고 백엔드 schema에 맞는 값만 보낸다.
      image_text: question.image_text,
      answer: question.answer,
      alt_answers: question.alt_answers,
      hint: question.hint,
      answer_image:
        question.answer_image ||
        (question.image_text.startsWith("http") ? question.image_text : ""),
      youtube_url: question.youtube_url,
      start_time: toSecondsNumber(question.start_time),
      end_time: toSecondsNumber(question.end_time),
    })),
  };
};

export const useQuizSubmit = ({
  editId,
  title,
  userId,
  quizType,
  selectedTags,
  description,
  isPublic,
  questions,
  accessTokenRef,
  pendingUploads: pendingUploadsRef,
  setIsSubmitting,
  buildThumbnailUrl,
  showAlert,
  onLoginRequired,
  onSaveSuccess,
}: UseQuizSubmitParams) => {
  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();

      if (questions.length < QUIZ_INPUT_LIMITS.minQuestions) {
        showAlert(
          "問題数を確認してください",
          `クイズを保存するには、問題を${QUIZ_INPUT_LIMITS.minQuestions}問以上作成してください。`,
          "error",
        );
        return;
      }

      if (!title.trim() || hasInvalidQuestion({ questions, quizType })) {
        showAlert(
          "入力確認",
          "問題の内容(画像/URL)と答えをすべて入力してください。",
          "error",
        );
        return;
      }

      if (
        hasExceededInputLimit({
          title,
          description,
          selectedTags,
          questions,
          quizType,
        })
      ) {
        showAlert(
          "入力制限",
          "文字数または問題数の上限を超えている項目があります。入力内容を確認してください。",
          "error",
        );
        return;
      }

      setIsSubmitting(true);

      try {
        // 퀴즈 타입과 입력 상태에 맞춰 최종 thumbnail_url을 결정한다.
        const finalThumbnailUrl = await buildThumbnailUrl();

        const quizPayload = buildQuizPayload({
          title,
          userId,
          quizType,
          selectedTags,
          description,
          finalThumbnailUrl,
          isPublic,
          questions,
        });

        const {
          data: { session },
        } = await supabase.auth.getSession();

        const token = session?.access_token ?? accessTokenRef.current;

        if (!token) {
          onLoginRequired();
          return;
        }

        // 최신 토큰을 cleanup에서도 재사용할 수 있게 보관한다.
        accessTokenRef.current = token;

        const result = editId
          ? await updateQuiz(editId, quizPayload, token)
          : await createQuiz(quizPayload, token);

        if (result.status === "success") {
          // 저장이 성공하면 임시 업로드 파일은 더 이상 cleanup 대상이 아니다.
          pendingUploadsRef.current = [];
          onSaveSuccess(Boolean(editId));
        }
      } catch (error) {
        console.error("Quiz submit error:", error);

        if (error instanceof ApiError && error.status === 401) {
          onLoginRequired();
          return;
        }

        if (error instanceof ApiError && error.status === 403) {
          showAlert(
            "アクセスできません",
            "このクイズを保存する権限がありません。",
            "error",
          );
          return;
        }

        showAlert(
          "エラー",
          "エラーが発生しました。もう一度お試しください。",
          "error",
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      accessTokenRef,
      buildThumbnailUrl,
      description,
      editId,
      isPublic,
      onLoginRequired,
      onSaveSuccess,
      pendingUploadsRef,
      questions,
      quizType,
      selectedTags,
      setIsSubmitting,
      showAlert,
      title,
      userId,
    ],
  );

  return {
    handleSubmit,
  };
};
