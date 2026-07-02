import { motion } from "motion/react";
import { Settings2 } from "lucide-react";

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
      className="relative z-10 px-6 pt-8 pb-6"
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-3 text-slate-700 dark:text-zinc-200">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-xs sm:text-sm font-bold text-cyan-600 dark:text-zinc-400">
              Quiz Builder
            </p>

            <h1 className="text-2xl sm:text-4xl font-black">
              {isSettingsComplete && title ? `「${title}」` : "クイズを作る"}
            </h1>

            <p className="mt-2 text-xs sm:text-sm font-medium text-slate-500 dark:text-zinc-400">
              基本情報を設定して、問題カードを追加しましょう。
            </p>
          </div>

          {isSettingsComplete && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="flex w-fit items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-sky-600 shadow-lg ring-1 ring-slate-200 transition hover:bg-slate-50 dark:bg-zinc-700 dark:text-zinc-200 dark:ring-zinc-600 dark:hover:bg-zinc-600"
            >
              <Settings2 className="w-4 h-4" />
              基本情報の編集
            </button>
          )}
        </div>
      </div>
    </motion.header>
  );
};
