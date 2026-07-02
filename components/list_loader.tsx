import React from "react";

const ListLoader = () => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-6">
      {Array.from({ length: 9 }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col bg-slate-100 dark:bg-zinc-800 w-full h-66 sm:h-68 animate-pulse rounded-3xl overflow-hidden"
        >
          <div className="bg-slate-300/80 dark:bg-zinc-600/80 w-full h-44 animate-pulse" />
          <div className="flex flex-col gap-2 p-2">
            <div className="bg-slate-300/80 dark:bg-zinc-600/80 w-2/4 h-4 animate-pulse rounded-md" />
            <div className="bg-slate-300/80 dark:bg-zinc-600/80 w-full h-4 animate-pulse rounded-md" />
            <div className="bg-slate-300/80 dark:bg-zinc-600/80 w-4/5 h-4 animate-pulse rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default ListLoader;
