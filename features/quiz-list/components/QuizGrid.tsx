import { AnimatePresence, motion } from "motion/react";
import { RefreshCw } from "lucide-react";
import Loader from "@/components/dots_loader";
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
  if (isLoading) {
    return <ListLoader />;
  }

  if (quizzes.length === 0) {
    return (
      <Loader
        type="error"
        message_main="データが見つかりませんでした"
        message_sub="検索条件を変更してみてください"
      />
    );
  }

  return (
    <>
      <motion.div
        className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-6"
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
          className="mt-10 flex justify-center"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <motion.button
            type="button"
            onClick={onLoadMore}
            disabled={isLoadingMore || !hasMore}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white/95 dark:bg-zinc-700 text-slate-700 dark:text-zinc-200 font-black shadow-xl border border-white/50 dark:border-zinc-600 hover:bg-sky-50 dark:hover:bg-zinc-600 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
            whileHover={isLoadingMore ? {} : { scale: 1.04 }}
            whileTap={isLoadingMore ? {} : { scale: 0.96 }}
          >
            <RefreshCw
              className={`w-5 h-5 ${isLoadingMore ? "animate-spin" : ""}`}
            />
            <span>{isLoadingMore ? "読み込み中..." : "もっと見る"}</span>
          </motion.button>
        </motion.div>
      )}
    </>
  );
};
