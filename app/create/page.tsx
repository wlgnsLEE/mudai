"use client";

import React, { useState, Suspense, useRef, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CustomAlert } from "@/components/custom_alert";
import type { CleanupFile } from "@/types/api";

import { QUIZ_TAG_LIST } from "@/features/quiz-create/constants";

// 각종 hook들
import { useCreateQuizBootstrap } from "@/features/quiz-create/hooks/useCreateQuizBootstrap";
import { useQuizThumbnailBuilder } from "@/features/quiz-create/hooks/useQuizThumbnailBuilder";
import { useCreateQuestions } from "@/features/quiz-create/hooks/useCreateQuestions";
import { useQuizSubmit } from "@/features/quiz-create/hooks/useQuizSubmit";
import { usePendingUploadCleanup } from "@/features/quiz-create/hooks/usePendingUploadCleanup";

// 페이지 컴포넌트들
import { CreateHeader } from "@/features/quiz-create/components/CreateHeader";
import { SaveQuizButton } from "@/features/quiz-create/components/SaveQuizButton";
import { BasicInfoModal } from "@/features/quiz-create/components/BasicInfoModal";
import { useQuizImageUpload } from "@/features/quiz-create/hooks/useQuizImageUpload";
import { QuestionCardGrid } from "@/features/quiz-create/components/QuestionCardGrid";
import { QuestionEditModal } from "@/features/quiz-create/components/QuestionEditModal";

function CreateQuizContent() {
  const router = useRouter();
  const TAG_LIST = QUIZ_TAG_LIST;

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [type, setType] = useState("画像");
  const [isPublic, setIsPublic] = useState(true);

  const [isSettingsOpen, setIsSettingsOpen] = useState(true); // 기본정보 모달 오픈 여부
  const [isSettingsComplete, setIsSettingsComplete] = useState(false); // 기본정보 설정 완료 여부
  const [isTagListOpen, setIsTagListOpen] = useState(false); // 태그목록 토글 상태

  const pendingUploads = useRef<CleanupFile[]>([]);
  const accessTokenRef = useRef<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info" as "success" | "error" | "info",
    onConfirm: () => {},
  });

  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");

  const closeAlert = useCallback(() => {
    setAlertConfig((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const showAlert = useCallback(
    (
      title: string,
      message: string,
      type: "success" | "error" | "info",
      onConfirm = closeAlert,
    ) => {
      setAlertConfig({ isOpen: true, title, message, type, onConfirm });
    },
    [closeAlert],
  );

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag))
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    else {
      if (selectedTags.length >= 2) {
        showAlert("制限", "タグは最大2つまで選択できます！", "info");
        return;
      }

      setSelectedTags([...selectedTags, tag]);
    }
  };

  const {
    questions,
    setQuestions,
    editingQuestionIndex,
    setEditingQuestionIndex,
    previewPlayer,
    setPreviewPlayer,
    videoDuration,
    setVideoDuration,
    handleAddNewQuestion,
    removeQuestion,
    updateQuestion,
    currentEditingQuestion,
  } = useCreateQuestions({
    showAlert,
  });

  useCreateQuizBootstrap({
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
  });

  const handleLoginRequired = useCallback(() => {
    showAlert(
      "ログインが必要",
      "もう一度ログインしてください。",
      "info",
      () => {
        closeAlert();
        router.push("/login");
      },
    );
  }, [closeAlert, router, showAlert]);

  const handleSaveSuccess = useCallback(
    (isEdit: boolean) => {
      showAlert(
        "完了",
        isEdit ? "クイズを更新しました！ 🎉" : "クイズが完成しました！ 🎉",
        "success",
        () => {
          closeAlert();
          router.push("/my-quizzes");
        },
      );
    },
    [closeAlert, router, showAlert],
  );

  // 이미지 업로드 로직
  const { handleImageUpload, handleAnswerImageUpload } = useQuizImageUpload({
    userId,
    pendingUploads,
    updateQuestion,
    showAlert,
  });

  const { buildThumbnailUrl } = useQuizThumbnailBuilder({
    userId,
    quizType: type,
    thumbnailFile,
    thumbnailPreview,
    questions,
    pendingUploads,
  });

  // 최종 제출 로직
  const { handleSubmit } = useQuizSubmit({
    editId,
    title,
    author,
    userId,
    quizType: type,
    selectedTags,
    description,
    isPublic,
    questions,
    accessTokenRef,
    pendingUploads,
    setIsSubmitting,
    buildThumbnailUrl,
    showAlert,
    onLoginRequired: handleLoginRequired,
    onSaveSuccess: handleSaveSuccess,
  });

  usePendingUploadCleanup({
    pendingUploads,
    accessTokenRef,
  });

  return (
    <div className="min-h-screen bg-gradient-back relative overflow-hidden">
      {/* Header (기본 정보 수정 모달이 열리지 않았을 때만 노출) */}
      <CreateHeader
        title={title}
        isSettingsComplete={isSettingsComplete}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* 메인 대시보드 (그리드 문제 카드 리스트) */}
      <main
        className={`relative z-10 px-6 pb-20 transition-all duration-500 ${
          isSettingsOpen || editingQuestionIndex !== null
            ? "blur-md pointer-events-none opacity-50 scale-95"
            : "blur-0 opacity-100 scale-100"
        }`}
      >
        <div className="max-w-7xl mx-auto space-y-8">
          <QuestionCardGrid
            questions={questions}
            quizType={type}
            onOpenQuestion={setEditingQuestionIndex}
            onRemoveQuestion={removeQuestion}
            onAddQuestion={handleAddNewQuestion}
          />

          {/* 최종 공개 저장 버튼 */}
          <SaveQuizButton
            isSubmitting={isSubmitting}
            isEditMode={Boolean(editId)}
            isPublic={isPublic}
            onSubmit={handleSubmit}
          />
        </div>
      </main>

      {/* 개별 문제 편집 모달: 영상/이미지/텍스트 입력 UI는 별도 컴포넌트로 분리 */}
      <QuestionEditModal
        question={currentEditingQuestion}
        questionIndex={editingQuestionIndex}
        quizType={type}
        videoDuration={videoDuration}
        previewPlayer={previewPlayer}
        onClose={() => setEditingQuestionIndex(null)}
        onUpdateQuestion={updateQuestion}
        onImageUpload={handleImageUpload}
        onAnswerImageUpload={handleAnswerImageUpload}
        onPreviewPlayerReady={setPreviewPlayer}
        onVideoDurationChange={setVideoDuration}
      />

      {/* 기본 정보 모달: 제목/설명/썸네일/타입/공개설정/태그 입력을 담당 */}
      <BasicInfoModal
        isOpen={isSettingsOpen}
        title={title}
        description={description}
        thumbnailPreview={thumbnailPreview}
        quizType={type}
        isPublic={isPublic}
        selectedTags={selectedTags}
        tagList={TAG_LIST}
        isTagListOpen={isTagListOpen}
        onTitleChange={setTitle}
        onDescriptionChange={setDescription}
        onThumbnailSelect={(file) => {
          // 실제 파일은 저장 시 Supabase Storage에 업로드되므로 여기서는 미리보기만 생성한다.
          setThumbnailFile(file);
          setThumbnailPreview(URL.createObjectURL(file));
        }}
        onThumbnailClear={() => {
          setThumbnailFile(null);
          setThumbnailPreview("");
        }}
        onQuizTypeChange={setType}
        onPublicChange={setIsPublic}
        onTagListOpenChange={setIsTagListOpen}
        onToggleTag={toggleTag}
        onComplete={() => {
          setIsSettingsComplete(true);
          setIsSettingsOpen(false);
        }}
      />

      <CustomAlert
        isOpen={alertConfig.isOpen}
        onClose={closeAlert}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        onConfirm={alertConfig.onConfirm}
      />
    </div>
  );
}

export default function CreateQuizPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-back flex items-center justify-center text-white font-bold">
          読み込み中...
        </div>
      }
    >
      <CreateQuizContent />
    </Suspense>
  );
}
