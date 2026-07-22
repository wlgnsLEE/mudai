"use client";

import React, {
  useState,
  Suspense,
  useRef,
  useCallback,
  useEffect,
} from "react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { CustomAlert } from "@/components/custom_alert";
import type { CleanupFile, QuizType } from "@/types/api";
import type { AlertType } from "@/features/quiz-create/types";

// 각종 hook들
import { useCreateQuizBootstrap } from "@/features/quiz-create/hooks/useCreateQuizBootstrap";
import { useQuizImageUpload } from "@/features/quiz-create/hooks/useQuizImageUpload";
import { useQuizThumbnailBuilder } from "@/features/quiz-create/hooks/useQuizThumbnailBuilder";
import { useQuizTags } from "@/features/quiz-create/hooks/useQuizTags";
import { useCreateQuestions } from "@/features/quiz-create/hooks/useCreateQuestions";
import { useQuizSubmit } from "@/features/quiz-create/hooks/useQuizSubmit";
import { usePendingUploadCleanup } from "@/features/quiz-create/hooks/usePendingUploadCleanup";
import {
  createSourceFileFromImageUrl,
  useImagePieceEditor,
} from "@/features/quiz-create/hooks/useImagePieceEditor";

// 페이지 컴포넌트들
import { CreateHeader } from "@/features/quiz-create/components/CreateHeader";
import { SaveQuizButton } from "@/features/quiz-create/components/SaveQuizButton";
import { BasicInfoModal } from "@/features/quiz-create/components/BasicInfoModal";
import { QuestionCardGrid } from "@/features/quiz-create/components/QuestionCardGrid";
import { QuestionEditModal } from "@/features/quiz-create/components/QuestionEditModal";
import { AppNavbar } from "@/components/app_navbar";
import { GridHoles } from "@/components/grid_cell_render";

const ImagePieceEditorModal = dynamic(
  () => import("@/features/quiz-create/components/ImagePieceEditorModal"),
  { ssr: false },
);

function CreateQuizContent() {
  const router = useRouter();

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [title, setTitle] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [type, setType] = useState<QuizType>("画像");
  const [isPublic, setIsPublic] = useState(true);
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const [isPolicyAccepted, setIsPolicyAccepted] = useState(() =>
    Boolean(editId),
  );

  const [isSettingsOpen, setIsSettingsOpen] = useState(true); // 기본정보 모달 오픈 여부
  const [isSettingsComplete, setIsSettingsComplete] = useState(false); // 기본정보 설정 완료 여부

  const pendingUploads = useRef<CleanupFile[]>([]);
  const accessTokenRef = useRef<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [description, setDescription] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info" as AlertType,
    onConfirm: () => {},
  });

  useEffect(() => {
    if (!thumbnailPreview.startsWith("blob:")) return;

    return () => URL.revokeObjectURL(thumbnailPreview);
  }, [thumbnailPreview]);

  const closeAlert = useCallback(() => {
    setAlertConfig((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const showAlert = useCallback(
    (
      title: string,
      message: string,
      type: AlertType,
      onConfirm = closeAlert,
    ) => {
      setAlertConfig({ isOpen: true, title, message, type, onConfirm });
    },
    [closeAlert],
  );

  const {
    tagList,
    selectedTags,
    setSelectedTags,
    isTagListOpen,
    setIsTagListOpen,
    toggleTag,
  } = useQuizTags({
    showAlert,
  });

  const {
    questions,
    setQuestions,
    editingQuestionIndex,
    openQuestionEditor,
    closeQuestionEditor,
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

  const { isEditQuizLoading } = useCreateQuizBootstrap({
    editId,
    router,
    closeAlert,
    showAlert,
    accessTokenRef,
    setIsCheckingAuth,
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
        isEdit ? "クイズを更新しました！" : "クイズが完成しました！",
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
  const { uploadQuestionImage, uploadAnswerImage } = useQuizImageUpload({
    userId,
    pendingUploads,
    updateQuestion,
    showAlert,
  });

  const { session: imageEditorSession, openEditor, closeEditor } =
    useImagePieceEditor();

  const handleQuestionImageSelect = useCallback(
    (index: number, file: File) => {
      if (!file.type.startsWith("image/")) {
        showAlert(
          "画像を確認してください",
          "画像ファイルを選択してください。",
          "error",
        );
        return;
      }

      if (type === "一部表示") {
        openEditor(index, file);
        return;
      }

      void uploadQuestionImage(index, file);
    },
    [openEditor, showAlert, type, uploadQuestionImage],
  );

  const handleAnswerImageSelect = useCallback(
    (index: number, file: File) => {
      if (!file.type.startsWith("image/")) {
        showAlert(
          "画像を確認してください",
          "画像ファイルを選択してください。",
          "error",
        );
        return;
      }

      void uploadAnswerImage(index, file);
    },
    [showAlert, uploadAnswerImage],
  );

  const handleEditQuestionImage = useCallback(
    async (index: number, imageUrl: string) => {
      try {
        const sourceFile = await createSourceFileFromImageUrl(imageUrl);

        openEditor(index, sourceFile);
      } catch (error) {
        console.error("question image editor open error:", error);
        showAlert(
          "画像を読み込めませんでした",
          "編集する画像の読み込みに失敗しました。もう一度お試しください。",
          "error",
        );
      }
    },
    [openEditor, showAlert],
  );

  const handleApplyEditedImage = useCallback(
    async (file: File) => {
      if (!imageEditorSession) return false;

      const didUpload = await uploadQuestionImage(
        imageEditorSession.questionIndex,
        file,
      );

      if (didUpload) closeEditor();
      return didUpload;
    },
    [closeEditor, imageEditorSession, uploadQuestionImage],
  );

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
    <div className="min-h-screen bg-back relative overflow-hidden">
      <div className="bg-grid-fade" />

      <GridHoles />

      <AppNavbar />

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
            onOpenQuestion={openQuestionEditor}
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
        onClose={closeQuestionEditor}
        onUpdateQuestion={updateQuestion}
        onImageUpload={handleQuestionImageSelect}
        onAnswerImageUpload={handleAnswerImageSelect}
        onEditQuestionImage={handleEditQuestionImage}
        onPreviewPlayerReady={setPreviewPlayer}
        onVideoDurationChange={setVideoDuration}
      />

      <ImagePieceEditorModal
        session={imageEditorSession}
        onCancel={closeEditor}
        onApply={handleApplyEditedImage}
      />

      {/* 기본 정보 모달: 제목/설명/썸네일/타입/공개설정/태그 입력을 담당 */}
      <BasicInfoModal
        isOpen={isSettingsOpen}
        isEditMode={Boolean(editId)}
        isLoading={Boolean(editId) && isEditQuizLoading}
        title={title}
        description={description}
        thumbnailPreview={thumbnailPreview}
        quizType={type}
        isPublic={isPublic}
        selectedTags={selectedTags}
        tagList={tagList}
        isTagListOpen={isTagListOpen}
        onTitleChange={setTitle}
        onDescriptionChange={setDescription}
        isPolicyAccepted={isPolicyAccepted}
        onPolicyAcceptedChange={setIsPolicyAccepted}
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
    <Suspense>
      <CreateQuizContent />
    </Suspense>
  );
}
