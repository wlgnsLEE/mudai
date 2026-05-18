import React from "react";

export default function BackGroundMain() {
  return (
    <div
      className="fixed inset-0 -z-10 w-full pointer-events-none overflow-hidden"
      style={{ height: "100dvh" }}
    >
      {/* From Uiverse.io by sinful_9361 */}
      <div className="stars-bg-container w-full h-full">
        <div id="stars"></div>
        <div id="stars2"></div>
        <div id="stars3"></div>
        <div></div>
      </div>
    </div>
  );
}
