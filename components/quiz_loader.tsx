import React from "react";
import { motion } from "motion/react";
import { GridHoles } from "./grid_cell_render";
import { AppNavbar } from "./app_navbar";

const QuizLoader = () => {
  return (
    <div className="min-h-screen w-full bg-gradient-back relative overflow-hidden">
      <div className="bg-grid-fade" />

      <GridHoles />

      <AppNavbar />

      <div className="min-h-screen flex items-center justify-center p-4 relative z-10">
        <motion.div
          className="bg-white/95 dark:bg-zinc-700 max-w-lg w-full p-6 pt-4 sm:p-10 sm:pt-6 rounded-lg shadow-lg border border-white/50 dark:border-zinc-600"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <div className="text-center mb-6 sm:mb-8">
            {/* Thumbnail */}
            <div className="relative mx-auto w-full max-w-96 h-60 mb-2 overflow-hidden rounded-md bg-slate-300/80 dark:bg-zinc-900 shadow-md animate-pulse" />

            <div className="w-70 h-10 mx-auto rounded-md shadow-md bg-slate-300/80 dark:text-zinc-100 mb-2 animate-pulse" />

            <p className="bg-slate-300/80 w-full h-24 rounded-md shadow-md  dark:bg-zinc-800 animate-pulse" />
          </div>

          <div className="space-y-6">
            <div>
              <div className="block h-6 w-20 bg-slate-300/80 rounded-md shadow-md mb-2 flex animate-pulse" />

              <div className="bg-slate-300/80 w-full h-20 rounded-md shadow-md dark:bg-zinc-800 animate-pulse" />
            </div>

            <div>
              <div className="block h-6 w-36 mb-2 bg-slate-300/80 rounded-md shadow-md animate-pulse" />

              <div className="bg-slate-300/80 w-full h-14 rounded-md shadow-md dark:bg-zinc-800 animate-pulse" />
            </div>

            <div className="bg-slate-300/80 p-4 w-full h-16 rounded-md shadow-md dark:bg-zinc-800 animate-pulse" />

            <div className="mt-4 mx-auto w-40 h-6 rounded-md bg-slate-300/80 shadow-sm dark:bg-zinc-800/70 dark:hover:bg-zinc-700 animate-pulse" />
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default QuizLoader;
