"use client";

import { AnimatePresence, motion } from "motion/react";
import { CheckCircle, XCircle } from "lucide-react";

type AnswerFeedbackToastProps = {
  feedback: string;
  isCorrect: boolean;
};

export const AnswerFeedbackToast = ({
  feedback,
  isCorrect,
}: AnswerFeedbackToastProps) => {
  return (
    <div className="pointer-events-none absolute bottom-0 left-1/2 z-30 w-[calc(100%-1rem)] max-w-xl -translate-x-1/2 translate-y-1/2 sm:w-full">
      <AnimatePresence>
        {feedback && (
          <motion.div
            key={`${isCorrect}-${feedback}`}
            role="status"
            aria-live="assertive"
            className={`flex min-h-14 items-center justify-center gap-3 rounded-md border-2 px-4 py-3 text-center font-bold shadow-xl backdrop-blur-md sm:px-6 ${
              isCorrect
                ? "border-green-300 bg-green-50/95 text-green-700"
                : "border-red-300 bg-red-50/95 text-red-700"
            }`}
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            <div className="flex min-w-0 items-center justify-center gap-3">
              {isCorrect ? (
                <CheckCircle className="h-6 w-6 shrink-0" aria-hidden />
              ) : (
                <XCircle className="h-6 w-6 shrink-0" aria-hidden />
              )}
              <span className="min-w-0 break-words text-base leading-6 sm:text-lg">
                {feedback}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
