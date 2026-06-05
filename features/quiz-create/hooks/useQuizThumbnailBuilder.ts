import { useCallback } from "react";
import type { MutableRefObject } from "react";
import { supabase } from "@/lib/supabase";
import type { CleanupFile } from "@/types/api";
import type { CreateQuestion } from "../types";
import { createStorageFileName, getYoutubeThumbnail } from "../utils";

type UseQuizThumbnailBuilderParams = {
  userId: string | null;
  quizType: string;
  thumbnailFile: File | null;
  thumbnailPreview: string;
  questions: CreateQuestion[];
  pendingUploads: MutableRefObject<CleanupFile[]>;
};

const isExistingStoredThumbnail = (thumbnailPreview: string) => {
  // 수정 모드에서 이미 저장된 썸네일 URL이면 새로 업로드하지 않고 그대로 사용한다.
  // placehold, auto_thumb, YouTube thumbnail은 자동 생성 후보이므로 제외한다.
  return (
    thumbnailPreview.startsWith("http") &&
    !thumbnailPreview.includes("auto_thumb") &&
    !thumbnailPreview.includes("placehold") &&
    !thumbnailPreview.includes("img")
  );
};

export const useQuizThumbnailBuilder = ({
  userId,
  quizType,
  thumbnailFile,
  thumbnailPreview,
  questions,
  pendingUploads,
}: UseQuizThumbnailBuilderParams) => {
  const uploadThumbnailFile = useCallback(
    async (file: File) => {
      if (!userId) {
        throw new Error("Missing userId");
      }

      const fileExt = file.name.split(".").pop() || "png";

      // quiz-thumbnails bucket도 cleanup 검증을 위해 userId prefix를 붙인다.
      const fileName = createStorageFileName({
        userId,
        prefix: "thumb",
        fileExt,
      });

      const { error: uploadError } = await supabase.storage
        .from("quiz-thumbnails")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // 저장 실패 또는 페이지 이탈 시 cleanup API가 삭제할 수 있도록 추적한다.
      pendingUploads.current.push({
        bucket: "quiz-thumbnails",
        path: fileName,
      });

      return supabase.storage.from("quiz-thumbnails").getPublicUrl(fileName)
        .data.publicUrl;
    },
    [pendingUploads, userId],
  );

  const copyQuestionImageAsThumbnail = useCallback(
    async (imageUrl: string) => {
      if (!userId) {
        throw new Error("Missing userId");
      }

      // 첫 번째 문제 이미지를 가져와 썸네일 bucket에 복사한다.
      // 원본 이미지를 그대로 thumbnail_url로 쓰지 않고 별도 파일로 관리하기 위한 처리다.
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const ext = blob.type.split("/")[1] || "png";

      const fileName = createStorageFileName({
        userId,
        prefix: "auto_thumb",
        fileExt: ext,
      });

      const { error: uploadError } = await supabase.storage
        .from("quiz-thumbnails")
        .upload(fileName, blob, { contentType: blob.type });

      if (uploadError) throw uploadError;

      // 자동 생성 썸네일도 저장 실패 시 제거 대상에 포함한다.
      pendingUploads.current.push({
        bucket: "quiz-thumbnails",
        path: fileName,
      });

      return supabase.storage.from("quiz-thumbnails").getPublicUrl(fileName)
        .data.publicUrl;
    },
    [pendingUploads, userId],
  );

  const buildThumbnailUrl = useCallback(async () => {
    // 1. 유저가 직접 썸네일 파일을 선택한 경우
    if (thumbnailFile) {
      return uploadThumbnailFile(thumbnailFile);
    }

    // 2. 수정 모드에서 기존 썸네일을 그대로 유지하는 경우
    if (isExistingStoredThumbnail(thumbnailPreview)) {
      return thumbnailPreview;
    }

    const firstQuestion = questions[0];

    if (!firstQuestion) {
      return "";
    }

    // 3. 動画 타입은 첫 번째 YouTube URL에서 썸네일을 추출한다.
    if (quizType === "動画" && firstQuestion.youtube_url) {
      return getYoutubeThumbnail(firstQuestion.youtube_url) || "";
    }

    // 4. 文字だけ 타입은 첫 문제 텍스트로 placehold.jp 썸네일을 만든다.
    if (quizType === "文字だけ" && firstQuestion.image_text) {
      const fallbackText = encodeURIComponent(
        firstQuestion.image_text.substring(0, 15) +
          (firstQuestion.image_text.length > 15 ? "..." : ""),
      );

      return `https://placehold.jp/40/38bdf8/ffffff/600x400.png?text=${fallbackText}`;
    }

    // 5. 이미지 타입은 첫 번째 문제 이미지를 썸네일 bucket에 복사한다.
    if (firstQuestion.image_text.startsWith("http")) {
      try {
        return await copyQuestionImageAsThumbnail(firstQuestion.image_text);
      } catch (error) {
        console.error("auto thumbnail copy failed:", error);

        // 복사 실패 시에는 퀴즈 저장 자체를 막지 않고 원본 이미지를 fallback으로 사용한다.
        return firstQuestion.image_text;
      }
    }

    return "";
  }, [
    copyQuestionImageAsThumbnail,
    questions,
    quizType,
    thumbnailFile,
    thumbnailPreview,
    uploadThumbnailFile,
  ]);

  return {
    buildThumbnailUrl,
  };
};
