import React from "react";

export default function Loader() {
  return (
    <div className="inset-0 z-[100] flex items-center justify-center">
      {/* From Uiverse.io by adamgiebl */}
      <section className="dots-container">
        <div className="dot"></div>
        <div className="dot"></div>
        <div className="dot"></div>
        <div className="dot"></div>
        <div className="dot"></div>
      </section>
    </div>
  );
}
