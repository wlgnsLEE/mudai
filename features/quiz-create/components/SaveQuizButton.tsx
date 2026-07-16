import { motion } from "motion/react";
import { Save } from "lucide-react";
import ButtonLoader from "@/components/button_loader";

type SaveQuizButtonProps = {
  isSubmitting: boolean;
  isEditMode: boolean;
  isPublic: boolean;
  onSubmit: (event: React.FormEvent) => void;
};

export const SaveQuizButton = ({
  isSubmitting,
  isEditMode,
  isPublic,
  onSubmit,
}: SaveQuizButtonProps) => {
  return (
    <motion.button
      type="button"
      onClick={onSubmit}
      disabled={isSubmitting}
      className="w-full relative overflow-hidden bg-blue-500 hover:bg-blue-700 disabled:hover:bg-blue-500 text-white font-bold text-xl py-5 h-16 rounded-lg shadow-lg flex items-center justify-center gap-3 disabled:opacity-50 cursor-pointer dark:from-zinc-400 dark:to-zinc-600"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="absolute inset-0 bg-cyan-200/60 blur-lg rounded-full scale-100 transform -translate-y-1/2" />
      {isSubmitting ? (
        // 저장 중에는 중복 제출을 막고 로딩 상태를 명확히 보여준다.
        <ButtonLoader />
      ) : (
        <>
          <Save className="w-6 h-6 z-10" />
          <span className="z-10">
            {isEditMode || !isPublic ? "変更を保存する" : "クイズを公開する！"}
          </span>
        </>
      )}
    </motion.button>
  );
};
