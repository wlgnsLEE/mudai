import { motion } from "motion/react";
import { AppNavbar } from "./app_navbar";

const QuizLoader = () => {
  return (
    <div className="hide-site-footer min-h-screen w-full overflow-hidden bg-back">
      <AppNavbar />

      <div className="flex min-h-[calc(100vh-40px)] items-center justify-center px-4 py-8 sm:min-h-[calc(100vh-55px)]">
        <motion.div
          role="status"
          aria-live="polite"
          className="w-full max-w-xl overflow-hidden rounded-md border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.12)] dark:border-zinc-600 dark:bg-zinc-700"
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <span className="sr-only">クイズを読み込んでいます</span>

          <div className="relative aspect-video w-full animate-pulse bg-slate-200 dark:bg-zinc-800">
            <div className="absolute right-3 top-0 flex gap-1">
              <div className="h-10 w-9 rounded-b-md bg-slate-300 dark:bg-zinc-600" />
              <div className="h-10 w-9 rounded-b-md bg-slate-300 dark:bg-zinc-600" />
              <div className="h-10 w-9 rounded-b-md bg-slate-300 dark:bg-zinc-600" />
            </div>
          </div>

          <div className="px-5 pb-6 sm:px-7">
            <div className="space-y-3 pt-5 sm:pt-6">
              <div className="h-6 w-16 animate-pulse rounded-sm bg-slate-200 dark:bg-zinc-600" />
              <div className="h-9 w-4/5 animate-pulse rounded-md bg-slate-200 dark:bg-zinc-600" />
              <div className="space-y-2 pt-1">
                <div className="h-4 w-full animate-pulse rounded-sm bg-slate-200 dark:bg-zinc-600" />
                <div className="h-4 w-2/3 animate-pulse rounded-sm bg-slate-200 dark:bg-zinc-600" />
              </div>
            </div>

            <div className="-mx-5 mt-6 space-y-5 border-y border-slate-200 bg-slate-50 px-5 py-5 sm:-mx-7 sm:px-7 dark:border-zinc-600 dark:bg-zinc-800/60">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <div className="h-5 w-16 animate-pulse rounded-sm bg-slate-200 dark:bg-zinc-600" />
                  <div className="h-4 w-14 animate-pulse rounded-sm bg-slate-200 dark:bg-zinc-600" />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex gap-2">
                    <div className="h-10 w-12 animate-pulse rounded-md bg-slate-200 dark:bg-zinc-600" />
                    <div className="h-10 w-24 animate-pulse rounded-md bg-slate-200 dark:bg-zinc-600" />
                    <div className="h-10 w-12 animate-pulse rounded-md bg-slate-200 dark:bg-zinc-600" />
                  </div>
                  <div className="ml-auto h-10 w-20 animate-pulse rounded-md bg-slate-200 dark:bg-zinc-600" />
                </div>
              </div>

              <div className="border-t border-slate-200 pt-5 dark:border-zinc-600">
                <div className="mb-3 h-5 w-28 animate-pulse rounded-sm bg-slate-200 dark:bg-zinc-600" />
                <div className="grid grid-cols-4 gap-2">
                  {Array.from({ length: 4 }, (_, index) => (
                    <div
                      key={index}
                      className="h-10 animate-pulse rounded-md bg-slate-200 dark:bg-zinc-600"
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 h-16 w-full animate-pulse rounded-md bg-slate-300 dark:bg-zinc-600" />
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default QuizLoader;
