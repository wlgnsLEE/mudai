import { AnimatePresence, motion } from "motion/react";
import { Check, X } from "lucide-react";
import { ImageQuestionFields } from "./ImageQuestionFields";
import { VideoQuestionFields } from "./VideoQuestionFields";
import { TextQuestionFields } from "./TextQuestionFields";
import { AnswerFields } from "./AnswerFields";
import type {
  CreateQuestion,
  UpdateQuestion,
  YoutubePreviewPlayer,
} from "../types";

type QuestionEditModalProps = {
  question: CreateQuestion | null;
  questionIndex: number | null;
  quizType: string;
  videoDuration: number;
  previewPlayer: YoutubePreviewPlayer | null;
  onClose: () => void;
  onUpdateQuestion: UpdateQuestion;
  onImageUpload: (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => void;
  onAnswerImageUpload: (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => void;
  onPreviewPlayerReady: (player: YoutubePreviewPlayer) => void;
  onVideoDurationChange: (duration: number) => void;
};

export const QuestionEditModal = ({
  question,
  questionIndex,
  quizType,
  videoDuration,
  previewPlayer,
  onClose,
  onUpdateQuestion,
  onImageUpload,
  onAnswerImageUpload,
  onPreviewPlayerReady,
  onVideoDurationChange,
}: QuestionEditModalProps) => {
  const isOpen = questionIndex !== null && question !== null;

  return (
    <AnimatePresence>
      {isOpen && questionIndex !== null && question && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 overflow-y-auto">
          {/* 모달 바깥 클릭 시 닫기 */}
          <motion.div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.div
            className={`relative w-full md:h-full bg-white dark:bg-zinc-800 rounded-[1.5rem] shadow-2xl border border-white/20 z-10 flex flex-col 
              ${
                quizType === "文字だけ"
                  ? "max-h-[90vh] md:max-h-[68vh] max-w-4xl"
                  : "max-h-[90vh] md:max-h-[76vh] lg:max-h-[90vh] max-w-6xl"
              }`}
            initial={{ scale: 0.95, y: 15, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 15, opacity: 0 }}
          >
            {/* 상단 타이틀 구역 */}
            <div className="p-6 border-b dark:border-zinc-700 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white px-3 py-1 rounded-xl font-black dark:from-zinc-400 dark:to-zinc-700">
                  Q{questionIndex + 1}
                </span>
                <h3 className="text-xl font-black text-gray-800 dark:text-zinc-200">
                  問題カードの編集
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-700 transition-all cursor-pointer"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* 중앙 컨텐츠 작성 구역 (스크롤 지원) */}
            <div className="p-6 sm:p-6 overflow-y-auto space-y-6 flex-1">
              {/* 영상 / 텍스트 / 이미지 입력부 분기 처리 */}
              {quizType === "動画" ? (
                <VideoQuestionFields
                  question={question}
                  questionIndex={questionIndex}
                  videoDuration={videoDuration}
                  previewPlayer={previewPlayer}
                  onUpdateQuestion={onUpdateQuestion}
                  onPreviewPlayerReady={onPreviewPlayerReady}
                  onVideoDurationChange={onVideoDurationChange}
                />
              ) : quizType === "文字だけ" ? (
                /* 텍스트 퀴즈는 image_text 필드를 문제 문장으로 사용한다. */
                <TextQuestionFields
                  question={question}
                  questionIndex={questionIndex}
                  onUpdateQuestion={onUpdateQuestion}
                />
              ) : (
                /* 画像 / 一部表示 타입의 문제 이미지와 정답 이미지를 관리한다. */
                <ImageQuestionFields
                  question={question}
                  questionIndex={questionIndex}
                  onUpdateQuestion={onUpdateQuestion}
                  onImageUpload={onImageUpload}
                  onAnswerImageUpload={onAnswerImageUpload}
                />
              )}

              {/* 정답 및 힌트 공통 기입 구역 */}
              <AnswerFields
                question={question}
                questionIndex={questionIndex}
                onUpdateQuestion={onUpdateQuestion}
              />
            </div>
            {/* 하단 확인 버튼 구역 */}
            <div className="p-4 border-t dark:border-zinc-700 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="bg-gradient-to-r from-sky-400 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700 px-8 py-3.5 rounded-xl font-black shadow-md flex items-center gap-2 cursor-pointer text-sm"
              >
                <Check className="w-5 h-5" strokeWidth={4} /> 変更を適用
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
