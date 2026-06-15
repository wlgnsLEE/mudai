import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import type { Quiz } from "@/types/api";
import { MyQuizCard } from "./MyQuizCard";

type MyQuizzesListProps = {
  quizzes: Quiz[];
  onDelete: (quizId: number) => void;
};

export const MyQuizzesList = ({ quizzes, onDelete }: MyQuizzesListProps) => {
  return (
    <>
      {/* 퀴즈 리스트 */}
      <motion.div
        className="space-y-4"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <AnimatePresence mode="popLayout">
          {quizzes.map((quiz) => (
            <MyQuizCard key={quiz.id} quiz={quiz} onDelete={onDelete} />
          ))}
        </AnimatePresence>
      </motion.div>

      {/* 하단 새 퀴즈 만들기 버튼 */}
      <motion.div
        className="mt-8 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="inline-block"
        >
          <Link
            href="/create"
            className="inline-flex items-center gap-2 bg-slate-100 backdrop-blur-md border border-white/30 text-slate-700 font-bold px-8 py-4 rounded-full hover:bg-white/30 shadow-lg transition-all dark:bg-zinc-950 dark:border-zinc-700 dark:text-zinc-300"
          >
            <Plus className="w-5 h-5" />
            <span>新しいクイズを作成</span>
          </Link>
        </motion.div>
      </motion.div>
    </>
  );
};
