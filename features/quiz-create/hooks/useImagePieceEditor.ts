import { useCallback, useEffect, useRef, useState } from "react";

const IMAGE_EXTENSION_BY_TYPE: Record<string, string> = {
  "image/avif": "avif",
  "image/gif": "gif",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/svg+xml": "svg",
  "image/webp": "webp",
};

export const createSourceFileFromImageUrl = async (imageUrl: string) => {
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new Error(`Failed to load image: ${response.status}`);
  }

  // Blob의 원본 바이트를 그대로 File로 감싸므로 재압축이나 리사이즈가 발생하지 않는다.
  const blob = await response.blob();
  const contentType = (
    blob.type ||
    response.headers.get("content-type") ||
    ""
  )
    .split(";", 1)[0]
    .trim()
    .toLowerCase();

  if (!contentType.startsWith("image/")) {
    throw new Error("The downloaded file is not an image");
  }

  const extension = IMAGE_EXTENSION_BY_TYPE[contentType] ?? "png";

  return new File([blob], `question-source-${Date.now()}.${extension}`, {
    type: contentType,
    lastModified: Date.now(),
  });
};

export type ImagePieceEditorSession = {
  questionIndex: number;
  sourceFile: File;
  sourceUrl: string;
};

export const useImagePieceEditor = () => {
  const [session, setSession] = useState<ImagePieceEditorSession | null>(null);
  const sessionRef = useRef<ImagePieceEditorSession | null>(null);

  const revokeSessionUrl = useCallback(() => {
    if (!sessionRef.current) return;

    URL.revokeObjectURL(sessionRef.current.sourceUrl);
    sessionRef.current = null;
  }, []);

  const openEditor = useCallback(
    (questionIndex: number, sourceFile: File) => {
      revokeSessionUrl();

      const nextSession = {
        questionIndex,
        sourceFile,
        sourceUrl: URL.createObjectURL(sourceFile),
      };

      sessionRef.current = nextSession;
      setSession(nextSession);
    },
    [revokeSessionUrl],
  );

  const closeEditor = useCallback(() => {
    revokeSessionUrl();
    setSession(null);
  }, [revokeSessionUrl]);

  useEffect(() => {
    return revokeSessionUrl;
  }, [revokeSessionUrl]);

  return {
    session,
    openEditor,
    closeEditor,
  };
};
