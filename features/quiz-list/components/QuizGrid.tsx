import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RefreshCw } from "lucide-react";
import ListLoader from "@/components/list_loader";
import type { Quiz } from "@/types/api";
import { QuizCard } from "./QuizCard";

type QuizGridProps = {
  quizzes: Quiz[];
  isLoading: boolean;
  isMobile: boolean;
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
};

export const QuizGrid = ({
  quizzes,
  isLoading,
  isMobile,
  hasMore,
  isLoadingMore,
  onLoadMore,
}: QuizGridProps) => {
  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = loadMoreRef.current;

    if (!target || !hasMore || isLoadingMore) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          onLoadMore();
        }
      },
      {
        rootMargin: "300px 0px",
      },
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, onLoadMore]);

  if (isLoading) {
    return <ListLoader />;
  }

  if (quizzes.length === 0) {
    return (
      <motion.div
        className="mx-[40px] sm:mx-[120px] mt-[80px] sm:mt-[85px] flex h-[159px] sm:h-[199px] items-center justify-center bg-back dark:bg-zinc-950/95 text-center"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <p className="text-base sm:text-lg font-extrabold text-slate-700 dark:text-zinc-200">
            データが見つかりませんでした
          </p>
          <p className="mt-2 text-xs sm:text-sm font-medium text-slate-500 dark:text-zinc-400">
            検索条件を変更してみてください
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <>
      <motion.div
        className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-5"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <AnimatePresence mode="popLayout">
          {quizzes.map((quiz) => (
            <QuizCard key={quiz.id} quiz={quiz} isMobile={isMobile} />
          ))}
        </AnimatePresence>
      </motion.div>

      {hasMore && (
        <motion.div
          ref={loadMoreRef}
          className="mt-6 flex h-20 items-center justify-center"
          aria-live="polite"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {isLoadingMore && (
            <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-300">
              <RefreshCw className="size-5 animate-spin" aria-hidden />
              <span>読み込み中...</span>
            </div>
          )}
        </motion.div>
      )}
    </>
  );
};
