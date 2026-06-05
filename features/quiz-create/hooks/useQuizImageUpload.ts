import { useCallback } from "react";
import type { MutableRefObject } from "react";
import { supabase } from "@/lib/supabase";
import type { CleanupFile } from "@/types/api";
import type { UpdateQuestion } from "../types";
import { createStorageFileName } from "../utils";

type AlertType = "success" | "error" | "info";

type ShowAlert = (
  title: string,
  message: string,
  type: AlertType,
  onConfirm?: () => void,
) => void;

type UseQuizImageUploadParams = {
  userId: string | null;
  pendingUploads: MutableRefObject<CleanupFile[]>;
  updateQuestion: UpdateQuestion;
  showAlert: ShowAlert;
};

export const useQuizImageUpload = ({
  userId,
  pendingUploads,
  updateQuestion,
  showAlert,
}: UseQuizImageUploadParams) => {
  const uploadQuizImage = useCallback(
    async ({ file, prefix }: { file: File; prefix: "question" | "answer" }) => {
      if (!userId) {
        throw new Error("Missing userId");
      }

      const fileExt = file.name.split(".").pop() || "png";

      // Storage policy와 cleanup 검증 기준에 맞춰 userId prefix를 포함한다.
      const fileName = createStorageFileName({
        userId,
        prefix,
        fileExt,
      });

      const { error: uploadError } = await supabase.storage
        .from("quiz-images")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from("quiz-images")
        .getPublicUrl(fileName);

      // 저장 실패나 페이지 이탈 시 cleanup API가 지울 수 있도록 추적한다.
      pendingUploads.current.push({
        bucket: "quiz-images",
        path: fileName,
      });

      return data.publicUrl;
    },
    [userId, pendingUploads],
  );

  const handleImageUpload = useCallback(
    async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!userId) {
        showAlert(
          "ログインが必要",
          "画像をアップロードするにはログインが必要です。",
          "error",
        );
        return;
      }

      updateQuestion(index, "isUploading", true);

      try {
        const publicUrl = await uploadQuizImage({
          file,
          prefix: "question",
        });

        // 문제 이미지는 image_text 필드에 public URL로 저장한다.
        updateQuestion(index, "image_text", publicUrl);
      } catch (error) {
        console.error("question image upload error:", error);
        showAlert(
          "アップロード失敗",
          "画像のアップロード中にエラーが発生しました。",
          "error",
        );
      } finally {
        updateQuestion(index, "isUploading", false);
      }
    },
    [showAlert, updateQuestion, uploadQuizImage, userId],
  );

  const handleAnswerImageUpload = useCallback(
    async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!userId) {
        showAlert(
          "ログインが必要",
          "画像をアップロードするにはログインが必要です。",
          "error",
        );
        return;
      }

      updateQuestion(index, "isAnswerUploading", true);

      try {
        const publicUrl = await uploadQuizImage({
          file,
          prefix: "answer",
        });

        // 정답 이미지는 선택 항목이므로 answer_image에만 반영한다.
        updateQuestion(index, "answer_image", publicUrl);
      } catch (error) {
        console.error("answer image upload error:", error);
        showAlert(
          "アップロード失敗",
          "正解画像のアップロード中にエラーが発生しました。",
          "error",
        );
      } finally {
        updateQuestion(index, "isAnswerUploading", false);
      }
    },
    [showAlert, updateQuestion, uploadQuizImage, userId],
  );

  return {
    handleImageUpload,
    handleAnswerImageUpload,
  };
};
