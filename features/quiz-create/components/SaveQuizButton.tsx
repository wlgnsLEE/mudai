import { motion } from "motion/react";
import { Save } from "lucide-react";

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
      className="w-full bg-gradient-to-r from-blue-600 to-sky-500 text-white font-black text-xl py-5 rounded-2xl shadow-2xl flex items-center justify-center gap-3 disabled:opacity-50 cursor-pointer dark:from-zinc-400 dark:to-zinc-600"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      {isSubmitting ? (
        // 저장 중에는 중복 제출을 막고 로딩 상태를 명확히 보여준다.
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white" />
      ) : (
        <>
          <Save className="w-6 h-6" />
          {isEditMode || !isPublic ? "変更を保存する" : "クイズを公開する！"}
        </>
      )}
    </motion.button>
  );
};
