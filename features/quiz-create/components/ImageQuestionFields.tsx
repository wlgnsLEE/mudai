import { useState } from "react";
import { Crop, Image as ImageIcon, Upload, X } from "lucide-react";
import { CreatePreviewImage } from "./CreatePreviewImage";
import type { CreateQuestion, UpdateQuestion } from "../types";
import ButtonLoader from "@/components/button_loader";

type ImageQuestionFieldsProps = {
  question: CreateQuestion;
  questionIndex: number;
  onUpdateQuestion: UpdateQuestion;
  onImageUpload: (
    index: number,
    file: File,
  ) => void;
  onAnswerImageUpload: (
    index: number,
    file: File,
  ) => void;
  canEditQuestionImage: boolean;
  onEditQuestionImage: (index: number, imageUrl: string) => Promise<void>;
};

export const ImageQuestionFields = ({
  question,
  questionIndex,
  onUpdateQuestion,
  onImageUpload,
  onAnswerImageUpload,
  canEditQuestionImage,
  onEditQuestionImage,
}: ImageQuestionFieldsProps) => {
  const [isOpeningEditor, setIsOpeningEditor] = useState(false);
  const hasQuestionImage = question.image_text.startsWith("http");
  const hasAnswerImage = Boolean(question.answer_image);

  const handleEditQuestionImage = async () => {
    if (isOpeningEditor) return;

    setIsOpeningEditor(true);

    try {
      await onEditQuestionImage(questionIndex, question.image_text);
    } finally {
      setIsOpeningEditor(false);
    }
  };

  return (
    <div className="grid sm:grid-cols-2 gap-6">
      {/* 문제 이미지 영역: 画像 / 一部表示 타입에서 실제 문제 이미지로 사용한다. */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-3 dark:text-zinc-200 flex items-center gap-1">
          <ImageIcon className="w-4 h-4" />
          画像アップロード
        </label>

        {!hasQuestionImage && (
          <label className="block cursor-pointer">
            <div className="relative h-42 md:h-64 lg:h-92 group bg-slate-200 rounded-md px-6 py-10 hover:bg-blue-100 transition-all flex justify-center items-center dark:bg-zinc-900 dark:border-zinc-900 dark:hover:bg-zinc-950 ease-in-out duration-500">
              {question.isUploading ? (
                <ButtonLoader size={50} color="#94a3b8" />
              ) : (
                <div className="text-center">
                  <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2 dark:text-zinc-400" />
                  <p className="font-bold text-slate-700 text-sm dark:text-zinc-400">
                    クリックしてアップロード
                  </p>
                </div>
              )}
            </div>

            <input
              type="file"
              accept="image/*"
              onChange={(event) => {
                const file = event.target.files?.[0];

                if (file) onImageUpload(questionIndex, file);
                event.currentTarget.value = "";
              }}
              disabled={question.isUploading}
              className="hidden"
            />
          </label>
        )}

        <div className="flex items-center justify-center mt-2">
          {hasQuestionImage ? (
            <div className="relative group w-full h-42 md:h-64 lg:h-92 rounded-md bg-white dark:bg-zinc-900 shadow-sm">
              <CreatePreviewImage
                src={question.image_text}
                alt="preview"
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover rounded-md"
              />

              <div className="absolute -right-2 -top-2 z-10 flex gap-1">
                {canEditQuestionImage && (
                  <button
                    type="button"
                    onClick={() => void handleEditQuestionImage()}
                    disabled={isOpeningEditor}
                    aria-label="問題画像を再編集する"
                    title="画像を再編集"
                    className="flex size-6 cursor-pointer items-center justify-center rounded-full bg-blue-500 text-white shadow-md transition-colors hover:bg-blue-600 disabled:cursor-wait disabled:opacity-70"
                  >
                    {isOpeningEditor ? (
                      <ButtonLoader size={14} color="#ffffff" />
                    ) : (
                      <Crop className="size-3.5 stroke-[2.5]" />
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    // 문제 이미지를 비우면 다시 업로드 영역이 보인다.
                    onUpdateQuestion(questionIndex, "image_text", "")
                  }
                  disabled={isOpeningEditor}
                  aria-label="問題画像を削除する"
                  title="画像を削除"
                  className="flex size-6 cursor-pointer items-center justify-center rounded-full bg-red-500 text-white shadow-md transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <X className="size-4 stroke-3" />
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* 정답 이미지 영역: 선택 항목이며, 지정하지 않았을 시 문제 이미지를 그대로 사용한다. */}
      <div className="sm:border-l border-gray-200 dark:border-zinc-700 sm:pl-6">
        <label className="block text-sm font-medium text-slate-700 mb-3 flex items-center gap-1 dark:text-zinc-200">
          <ImageIcon className="w-4 h-4 text-slate-700 dark:text-zinc-200" />
          正解の画像（任意）
        </label>

        <div className="flex items-center gap-4 justify-center">
          {hasAnswerImage ? (
            <div className="relative group w-full h-42 md:h-64 lg:h-92 rounded-md bg-white dark:bg-zinc-900 shadow-sm">
              {/* <img
                src={question.answer_image}
                alt="answer preview"
                className="h-42 md:h-64 lg:h-92 w-full object-cover rounded-xl shadow-md bg-white dark:bg-zinc-900"
              /> */}
              <CreatePreviewImage
                src={question.answer_image}
                alt="answer preview"
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover rounded-md"
              />

              <button
                type="button"
                onClick={() =>
                  // 정답 이미지만 제거하고 텍스트 정답은 그대로 유지한다.
                  onUpdateQuestion(questionIndex, "answer_image", "")
                }
                className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white w-6 h-6 rounded-full flex items-center justify-center shadow-md transition-all cursor-pointer"
              >
                <X className="w-4 h-4 stroke-3" />
              </button>
            </div>
          ) : (
            <label className="block cursor-pointer w-full">
              <div className="relative h-42 md:h-64 lg:h-92 bg-slate-200 rounded-md px-6 py-10 hover:bg-blue-100 transition-all flex justify-center items-center dark:bg-zinc-900 dark:border-zinc-900 dark:hover:bg-zinc-950  ease-in-out duration-500">
                {question.isAnswerUploading ? (
                  <ButtonLoader size={50} color="#94a3b8" />
                ) : (
                  <div className="text-center">
                    <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2 dark:text-zinc-400" />
                    <p className="font-bold text-slate-700 text-sm dark:text-zinc-400">
                      クリックしてアップロード
                    </p>
                  </div>
                )}
              </div>

              <input
                type="file"
                accept="image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0];

                  if (file) onAnswerImageUpload(questionIndex, file);
                  event.currentTarget.value = "";
                }}
                disabled={question.isAnswerUploading}
                className="hidden"
              />
            </label>
          )}
        </div>
      </div>
    </div>
  );
};
