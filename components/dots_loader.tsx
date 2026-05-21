import React from "react";

interface LoaderProps {
  type: "loading" | "error";
  message_main: string;
  message_sub?: string;
}

export default function Loader({
  type,
  message_main,
  message_sub,
}: LoaderProps) {
  const dotColorClass =
    type === "error"
      ? "[--c_dots:#cbd5e1] dark:[--c_dots:#71717a]"
      : "[--c_dots:#2581eb] dark:[--c_dots:#d6d6d8]";
  return (
    <div
      className={`inset-0 z-[100] flex flex-col items-center justify-center w-full mt-36 ${dotColorClass}`}
    >
      {/* From Uiverse.io by adamgiebl */}
      <section className="dots-container">
        <div className="dot"></div>
        <div className="dot"></div>
        <div className="dot"></div>
        <div className="dot"></div>
        <div className="dot"></div>
      </section>
      <div className="max-w-7xl mx-auto mt-5 flex flex-col items-center gap-1">
        <p className="text-slate-700 dark:text-zinc-200 text-base sm:text-lg font-bold">
          {message_main}
        </p>
        <p className="text-slate-700/70 dark:text-zinc-200/70 text-sm sm:text-base ">
          {message_sub}
        </p>
      </div>
    </div>
  );
}
