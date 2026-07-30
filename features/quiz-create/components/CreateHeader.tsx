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
      className="relative z-10 px-4 pt-2 pb-2 mb-4 sm:pt-6 sm:pb-4 sm:mb-4 "
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
    >
      <div className="absolute top-0 left-0 w-full h-[75px] sm:h-[115px] bg-back border-b border-slate-300" />
      <div className="max-w-8xl mx-auto flex flex-col gap-3 text-slate-800 dark:text-zinc-200">
        <div className="z-10 flex gap-2 flex-row items-end justify-between">
          <div>
            {/* <p className="mb-2 text-xs sm:text-sm font-bold text-cyan-600 dark:text-zinc-400">
              Quiz Builder
            </p> */}

            <h1 className="ml-3 sm:ml-4 text-2xl sm:text-4xl font-extrabold">
              {isSettingsComplete && title ? `${title}` : "クイズを作る"}
            </h1>

            <p className="mt-2 ml-3 sm:ml-4 text-xs sm:text-sm font-medium text-slate-500 dark:text-zinc-400">
              基本情報を設定して、問題カードを追加しましょう。
            </p>
          </div>

          {isSettingsComplete && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="flex w-fit items-center gap-1.5 rounded-md bg-white px-4 py-2.5 text-xs sm:text-sm font-medium text-blue-500 shadow-md border border-slate-200 transition hover:bg-sky-100 dark:bg-zinc-700 dark:text-zinc-200 dark:border-zinc-600 dark:hover:bg-zinc-600 cursor-pointer"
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
