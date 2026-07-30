"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Scissors, X } from "lucide-react";
import ButtonLoader from "@/components/button_loader";
import {
  ImagePieceEditorCanvas,
  type ImagePieceEditorCanvasHandle,
} from "./ImagePieceEditorCanvas";
import type { ImagePieceEditorSession } from "../hooks/useImagePieceEditor";

type ImagePieceEditorModalProps = {
  session: ImagePieceEditorSession | null;
  onCancel: () => void;
  onApply: (file: File) => Promise<boolean>;
};

export default function ImagePieceEditorModal({
  session,
  onCancel,
  onApply,
}: ImagePieceEditorModalProps) {
  const canvasRef = useRef<ImagePieceEditorCanvasHandle>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleCancel = useCallback(() => {
    setErrorMessage("");
    setIsApplying(false);
    onCancel();
  }, [onCancel]);

  useEffect(() => {
    if (!session) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isApplying) handleCancel();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleCancel, isApplying, session]);

  const handleApply = async () => {
    if (!canvasRef.current || isApplying) return;

    setErrorMessage("");
    setIsApplying(true);

    try {
      const file = await canvasRef.current.exportFile();
      const didUpload = await onApply(file);

      if (!didUpload) {
        setErrorMessage(
          "画像のアップロードに失敗しました。もう一度お試しください。",
        );
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "編集結果を作成できませんでした。",
      );
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <AnimatePresence>
      {session && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <motion.div
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="image-piece-editor-title"
            aria-busy={isApplying}
            className="relative z-10 flex max-h-[94dvh] w-full max-w-7xl flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl dark:border-zinc-700 dark:bg-zinc-800"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
          >
            <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-zinc-700 sm:px-6">
              <div className="flex items-center gap-2">
                <Scissors className="size-5" />

                <h2
                  id="image-piece-editor-title"
                  className="text-lg font-bold text-slate-900 dark:text-zinc-100 sm:text-xl"
                >
                  問題画像を編集
                </h2>
              </div>

              <button
                type="button"
                onClick={handleCancel}
                disabled={isApplying}
                aria-label="画像編集を閉じる"
                className="flex size-11 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-700 cursor-pointer"
              >
                <X className="size-5 stroke-4" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              <ImagePieceEditorCanvas
                key={session.sourceUrl}
                ref={canvasRef}
                sourceUrl={session.sourceUrl}
              />
            </div>

            <footer className="border-t border-slate-200 px-5 py-4 dark:border-zinc-700 sm:px-6">
              {errorMessage && (
                <p
                  role="alert"
                  className="mb-3 text-sm font-medium text-red-600"
                >
                  {errorMessage}
                </p>
              )}

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={isApplying}
                  className="min-h-11 rounded-md border border-slate-300 px-5 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
                >
                  キャンセル
                </button>
                <button
                  type="button"
                  onClick={handleApply}
                  disabled={isApplying}
                  className="relative flex min-h-11 min-w-40 items-center justify-center gap-2 overflow-hidden rounded-md bg-blue-500 px-6 text-sm font-bold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                >
                  <div className="absolute inset-0 bg-cyan-200/60 blur-lg rounded-full scale-100 transform -translate-y-1/2" />
                  {isApplying ? (
                    <ButtonLoader size={24} color="#ffffff" />
                  ) : (
                    <>
                      <Check className="relative z-10 size-4" />
                      <span className="relative z-10">編集を適用</span>
                    </>
                  )}
                </button>
              </div>
            </footer>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
