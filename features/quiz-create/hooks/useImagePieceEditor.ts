import { useCallback, useEffect, useRef, useState } from "react";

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
