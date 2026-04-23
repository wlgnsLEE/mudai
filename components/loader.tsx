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
  const loaderColorSet =
    type === "error"
      ? { "--c1": "#cbd5e1", "--c2": "#cbd6e0", "--c3": "#bfccd1" }
      : { "--c1": "#29beff", "--c2": "#29bffe", "--c3": "#1db5ef" };
  return (
    // fixed와 z-50으로 화면 전체를 덮고, 배경을 살짝 어둡고 투명하게 만듦 (블러 효과 추가)
    <div
      className="mt-40 flex flex-col items-center justify-center w-full"
      style={loaderColorSet as React.CSSProperties}
    >
      {/* From Uiverse.io by JkHuger */}
      <div className="section-center relative z-10 px-6 flex flex-col items-center">
        <div className="section-path">
          <div className="globe">
            <div className="wrapper">
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-5 flex flex-col items-center gap-1">
          <p className="text-slate-700 text-xl font-bold">{message_main}</p>
          <p className="text-slate-700/70">{message_sub}</p>
        </div>
      </div>
    </div>
  );
}
