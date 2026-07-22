import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { CreatePreviewImage } from "./CreatePreviewImage";
import { BasicInfoModalSkeleton } from "./BasicInfoModalSkeleton";
import type { QuizTag, QuizType } from "@/types/api";
import type { LucideIcon } from "lucide-react";
import { QUIZ_INPUT_LIMITS } from "../constants";
import {
  ArrowRight,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  PencilLine,
  Plus,
  Ungroup,
  Upload,
  Video,
  X,
} from "lucide-react";

type BasicInfoModalProps = {
  isOpen: boolean;
  isEditMode: boolean;
  isLoading: boolean;

  title: string;
  description: string;
  thumbnailPreview: string;
  quizType: QuizType;
  isPublic: boolean;
  isPolicyAccepted: boolean;

  selectedTags: QuizTag[];
  tagList: readonly QuizTag[];
  isTagListOpen: boolean;

  onPolicyAcceptedChange: (value: boolean) => void;
  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onThumbnailSelect: (file: File) => void;
  onThumbnailClear: () => void;
  onQuizTypeChange: (value: QuizType) => void;
  onPublicChange: (value: boolean) => void;
  onTagListOpenChange: (value: boolean) => void;
  onToggleTag: (tag: QuizTag) => void;
  onComplete: () => void;
};

const TYPE_OPTIONS = [
  {
    value: "画像",
    label: "画像",
    icon: ImageIcon,
  },
  {
    value: "一部表示",
    label: "一部表示",
    icon: Ungroup,
  },
  {
    value: "文字だけ",
    label: "文字だけ",
    icon: PencilLine,
  },
  {
    value: "動画",
    label: "動画",
    icon: Video,
  },
] satisfies {
  value: QuizType;
  label: string;
  icon: LucideIcon;
}[];

export const BasicInfoModal = ({
  isOpen,
  isEditMode,
  isLoading,
  title,
  description,
  thumbnailPreview,
  quizType,
  isPublic,
  selectedTags,
  tagList,
  isTagListOpen,
  isPolicyAccepted,
  onPolicyAcceptedChange,
  onTitleChange,
  onDescriptionChange,
  onThumbnailSelect,
  onThumbnailClear,
  onQuizTypeChange,
  onPublicChange,
  onTagListOpenChange,
  onToggleTag,
  onComplete,
}: BasicInfoModalProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* 기본 정보 입력 중에는 배경을 눌러도 닫히지 않게 한다. */}
          <motion.div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.div
            className="relative w-full max-w-5xl lg:min-h-170 bg-white dark:bg-zinc-800 rounded-lg shadow-lg overflow-hidden border border-slate-200"
            role="dialog"
            aria-modal="true"
            aria-busy={isLoading}
            aria-labelledby="basic-info-modal-title"
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
          >
            {isLoading ? (
              <BasicInfoModalSkeleton />
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 pb-2 sm:p-6 sm:pb-3 border-b dark:border-zinc-700">
                  <div>
                    <h2
                      id="basic-info-modal-title"
                      className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-zinc-200"
                    >
                      {isEditMode ? "基本情報を編集" : "基本情報設定"}
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-zinc-400">
                      {isEditMode
                        ? "クイズの基本情報を確認・変更してください"
                        : "クイズの基本情報を入力してください"}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 px-4">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-zinc-200 mb-2">
                          タイトル
                        </label>
                        <input
                          type="text"
                          value={title}
                          maxLength={QUIZ_INPUT_LIMITS.title}
                          onChange={(e) => onTitleChange(e.target.value)}
                          placeholder="タイトルを入力"
                          className="w-full bg-slate-50 border border-slate-200 focus:border-blue-400 rounded-md px-5 py-4 outline-none transition-all font-medium text-sm sm:text-lg dark:bg-zinc-900 dark:border-zinc-900 dark:placeholder-zinc-400 dark:text-zinc-200 shadow-sm dark:focus:border-b-zinc-400 ease-in-out duration-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-zinc-200 mb-2">
                          説明
                        </label>
                        <textarea
                          value={description}
                          maxLength={QUIZ_INPUT_LIMITS.description}
                          onChange={(e) => onDescriptionChange(e.target.value)}
                          placeholder="クイズの説明を入力"
                          rows={3}
                          className="w-full lg:h-50 bg-slate-50 border border-slate-200 focus:border-blue-400 rounded-md px-5 py-4 outline-none transition-all resize-none font-medium text-sm sm:text-lg dark:bg-zinc-900 dark:border-zinc-900 dark:placeholder-zinc-400 dark:text-zinc-200 shadow-sm  dark:focus:border-b-zinc-400 ease-in-out duration-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2 dark:text-zinc-200">
                        サムネイル
                      </label>

                      <div className="w-full h-48 sm:h-56 lg:h-76 aspect-video rounded-md bg-gradient-to-br from-slate-100 to-slate-200 dark:from-zinc-800 dark:to-zinc-950 flex items-center justify-center relative group dark:hover:bg-zinc-950 ease-in-out duration-500">
                        {thumbnailPreview ? (
                          <>
                            <CreatePreviewImage
                              src={thumbnailPreview}
                              alt="thumbnail preview"
                              sizes="(max-width: 1024px) 100vw, 480px"
                              className="object-cover rounded-md"
                            />
                            <button
                              type="button"
                              onClick={onThumbnailClear}
                              className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white w-8 h-8 rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                            >
                              <X className="w-4 h-4 stroke-4" />
                            </button>
                          </>
                        ) : (
                          <label className="flex-1 text-center cursor-pointer">
                            <div className="w-full h-48 sm:h-56 lg:h-76 rounded-md px-6 py-4 text-slate-500 hover:bg-blue-100 transition-all flex flex-col justify-center items-center gap-3 dark:text-zinc-400 dark:hover:bg-zinc-950 ease-in-out duration-500">
                              <Upload className="w-5 h-5" />
                              <p className="font-bold text-xs sm:text-sm">
                                サムネイルをアップロード
                              </p>
                            </div>

                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];

                                if (!file) return;

                                // 실제 File state는 부모가 관리한다.
                                // 모달은 선택된 파일을 부모로 전달하는 역할만 한다.
                                onThumbnailSelect(file);
                              }}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-zinc-200 mb-2">
                        タイプ
                      </label>

                      <div className="grid grid-cols-2 gap-2">
                        {TYPE_OPTIONS.map((option) => {
                          const Icon = option.icon;
                          const isSelected = quizType === option.value;

                          return (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => onQuizTypeChange(option.value)}
                              className={`flex relative overflow-hidden items-center justify-center gap-2 p-3 rounded-md transition-all font-medium text-sm cursor-pointer ${
                                quizType === option.value
                                  ? "bg-blue-500 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700"
                                  : "bg-slate-200/80 dark:bg-zinc-700 text-slate-500 dark:text-zinc-400"
                              }`}
                            >
                              {isSelected && (
                                <div className="pointer-events-none absolute inset-0 z-0 -translate-y-1/2 scale-100 rounded-full bg-cyan-200/70 blur-lg" />
                              )}
                              <Icon className="w-4 h-4 z-10" />
                              <span className="z-10">{option.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-zinc-200 mb-2">
                          公開設定
                        </label>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => onPublicChange(true)}
                            className={`relative overflow-hidden cursor-pointer text-sm flex-1 flex items-center justify-center gap-2 p-3 rounded-md transition-all ${
                              isPublic
                                ? "bg-blue-500 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700 font-bold"
                                : "bg-slate-200/80 dark:bg-zinc-700 text-slate-500 font-medium"
                            }`}
                          >
                            {isPublic && (
                              <div className="pointer-events-none absolute inset-0 z-0 -translate-y-1/2 scale-100 rounded-full bg-cyan-200/70 blur-lg" />
                            )}
                            <Eye className="w-4 h-4 z-10" />
                            <span className="z-10">公開</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onPublicChange(false)}
                            className={`relative overflow-hidden cursor-pointer text-sm flex-1 flex items-center justify-center gap-2 p-3 rounded-md transition-all ${
                              !isPublic
                                ? "bg-slate-800 text-white shadow-md font-bold"
                                : "bg-slate-200/80 dark:bg-zinc-700 text-slate-500 font-medium"
                            }`}
                          >
                            {!isPublic && (
                              <div className="pointer-events-none absolute inset-0 z-0 -translate-y-1/2 scale-100 rounded-full bg-white/50 blur-lg" />
                            )}
                            <EyeOff className="w-4 h-4" />
                            非公開
                          </button>
                        </div>
                      </div>

                      {/* 태그 기능 -> 일단 폐기 하고 추후에 넣을지 결정 */}
                      <div className="pt-2">
                        <div className="flex gap-2">
                          {/* <button
                          type="button"
                          onClick={() => onTagListOpenChange(!isTagListOpen)}
                          className={`flex items-center gap-2 px-4 py-3 rounded-xl font-bold text-sm transition-all cursor-pointer ${
                            selectedTags.length > 0
                              ? "bg-gradient-to-br from-sky-400 to-blue-500 text-white dark:from-zinc-200 dark:to-zinc-400 dark:text-zinc-700 dark:hover:bg-zinc-200"
                              : "bg-gray-200 text-gray-600 hover:bg-gray-100 dark:bg-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                          }`}
                        >
                          <Plus
                            className={`w-4 h-4 transition-transform duration-300 ${
                              isTagListOpen ? "rotate-45" : ""
                            }`}
                          />
                          <span>
                            タグを追加{" "}
                            {selectedTags.length > 0 &&
                              `(${selectedTags.length}/2)`}
                          </span>
                        </button> */}

                          {/* 태그 리스트가 닫혀 있어도 선택된 태그는 요약 배지로 보여준다. */}
                          {/* {!isTagListOpen && selectedTags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2 mb-2">
                            {selectedTags.map((tag) => (
                              <span
                                key={tag}
                                className="bg-sky-50 dark:bg-zinc-900 text-sky-600 dark:text-zinc-400 text-xs font-bold px-2.5 py-1 rounded-lg"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )} */}
                        </div>

                        {/* <AnimatePresence>
                        {isTagListOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden mt-1"
                          >
                            <div className="flex flex-wrap gap-2 p-3 bg-gray-50 dark:bg-zinc-900 rounded-2xl border-2 border-dashed border-gray-200 dark:border-zinc-700">
                              {tagList.map((tag) => {
                                const isSelected = selectedTags.includes(tag);

                                return (
                                  <button
                                    key={tag}
                                    type="button"
                                    onClick={() => onToggleTag(tag)}
                                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                                      isSelected
                                        ? "bg-gradient-to-br from-sky-400 to-blue-500 text-white shadow-sm dark:from-zinc-400 dark:to-zinc-700"
                                        : "bg-white border text-gray-500 hover:bg-gray-100 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-700"
                                    }`}
                                  >
                                    #{tag}
                                  </button>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence> */}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-4">
                  <label className="flex cursor-pointer gap-3 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-100">
                    <input
                      type="checkbox"
                      checked={isPolicyAccepted}
                      onChange={(event) =>
                        onPolicyAcceptedChange(event.target.checked)
                      }
                      className="mt-1 h-4 w-4 shrink-0 accent-amber-500"
                    />

                    <span>
                      投稿する内容について、必要な権利・許可を確認しました。
                      また、
                      <Link
                        href="/terms"
                        className="font-bold underline"
                        target="_blank"
                      >
                        利用規約
                      </Link>
                      、
                      <Link
                        href="/copyright"
                        className="font-bold underline"
                        target="_blank"
                      >
                        著作権・通報について
                      </Link>
                      を確認し、第三者の権利を侵害しない内容を投稿します。
                    </span>
                  </label>
                </div>

                <div className="flex gap-3 px-4 py-3 sm:px-6 sm:py-3 border-t dark:border-zinc-700">
                  <button
                    type="button"
                    disabled={!title || !isPolicyAccepted}
                    onClick={onComplete}
                    className="relative overflow-hidden w-full bg-blue-500 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700 font-extrabold py-4 rounded-lg shadow-md flex items-center justify-center gap-2 disabled:opacity-30 cursor-pointer"
                  >
                    <div className="pointer-events-none absolute inset-0 z-0 -translate-y-1/2 scale-100 rounded-full bg-cyan-200/60 blur-lg" />
                    <span className="z-10">
                      {!isPolicyAccepted
                        ? "確認事項に同意してください"
                        : isEditMode
                          ? "変更を適用する"
                          : "問題を作成する"}
                    </span>
                    <ArrowRight className="w-5 h-5 z-10 stroke-3" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
