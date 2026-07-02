import Link from "next/link";
import { motion } from "motion/react";
import { Home, Settings2 } from "lucide-react";

type CreateHeaderProps = {
  title: string;
  isSettingsComplete: boolean;
  onOpenSettings: () => void;
};

export const CreateHeader = ({
  title,
  isSettingsComplete,
  onOpenSettings,
}: CreateHeaderProps) => {
  return (
    <motion.header
      className="relative z-10 p-6"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-2xl sm:text-4xl font-black text-slate-700 dark:text-zinc-200 mb-1 -mx-3 sm:-mx-6">
            {isSettingsComplete ? `「 ${title} 」` : "クイズを作る"}
          </h1>

          {isSettingsComplete && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="flex items-center gap-1.5 text-sky-600 dark:text-zinc-300 font-bold text-sm hover:underline cursor-pointer w-fit"
            >
              {/* 기본 정보 모달을 다시 열어 제목/타입/공개설정을 수정한다. */}
              <Settings2 className="w-4 h-4" />
              基本情報の編集
            </button>
          )}
        </div>

        <Link href="/list">
          <motion.div
            className="group flex overflow-hidden items-center gap-2 bg-white px-5 py-3 rounded-full border border-white/30 text-slate-700 font-bold hover:bg-white/30 shadow-lg transition-all cursor-pointer dark:bg-zinc-700 dark:hover:bg-zinc-400 dark:border-zinc-600 dark:text-zinc-200"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {/* 취소 버튼: 홈으로 돌아가며 작성 중인 임시 업로드는 cleanup hook이 정리한다. */}
            <Home className="w-4 h-4 block origin-center transition-transform duration-500 ease-in-out sm:group-hover:translate-x-[3em] sm:group-hover:rotate-360 group-hover:scale-160 group-hover:fill-current" />
            <span className="hidden sm:inline block ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-y-[5em]">
              キャンセル
            </span>
          </motion.div>
        </Link>
      </div>
    </motion.header>
  );
};
