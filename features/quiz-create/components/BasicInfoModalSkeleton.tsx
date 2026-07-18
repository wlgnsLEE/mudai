const SkeletonBlock = ({ className }: { className: string }) => (
  <div
    aria-hidden="true"
    className={`rounded-md bg-slate-200 dark:bg-zinc-700 ${className}`}
  />
);

export const BasicInfoModalSkeleton = () => {
  return (
    <div className="space-y-4" role="status" aria-live="polite">
      <div className="border-b p-4 pb-2 dark:border-zinc-700 sm:p-6 sm:pb-3">
        <h2
          id="basic-info-modal-title"
          className="text-xl font-bold text-slate-800 dark:text-zinc-200 sm:text-2xl"
        >
          クイズ情報を読み込んでいます
        </h2>
        <p className="text-sm text-slate-500 dark:text-zinc-400">
          編集するクイズの基本情報を準備しています
        </p>
      </div>

      <div className="animate-pulse space-y-4 px-4 motion-reduce:animate-none">
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="space-y-2">
              <SkeletonBlock className="h-5 w-16" />
              <SkeletonBlock className="h-14 w-full" />
            </div>
            <div className="space-y-2">
              <SkeletonBlock className="h-5 w-12" />
              <SkeletonBlock className="h-50 w-full" />
            </div>
          </div>

          <div className="space-y-2">
            <SkeletonBlock className="h-5 w-20" />
            <SkeletonBlock className="h-48 w-full sm:h-56 lg:h-76" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <SkeletonBlock className="h-5 w-12" />
            <div className="grid grid-cols-2 gap-2">
              {Array.from({ length: 4 }, (_, index) => (
                <SkeletonBlock key={index} className="h-12 w-full" />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <SkeletonBlock className="h-5 w-16" />
            <div className="grid grid-cols-2 gap-2">
              <SkeletonBlock className="h-12 w-full" />
              <SkeletonBlock className="h-12 w-full" />
            </div>
          </div>
        </div>
      </div>

      <div className="px-4">
        <SkeletonBlock className="h-20 w-full" />
      </div>

      <div className="border-t px-4 py-3 dark:border-zinc-700 sm:px-6">
        <SkeletonBlock className="h-14 w-full" />
      </div>
    </div>
  );
};
