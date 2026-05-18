import React from "react";

export default function BackGroundMain() {
  return (
    <div
      className="fixed z-[999] w-full pointer-events-none overflow-hidden"
      style={{ top: 0, left: 0, right: 0, height: "100lvh" }}
    >
      {/* From Uiverse.io by sinful_9361 */}
      <div className="stars-bg-container" style={{ height: "100lvh" }}>
        <div id="stars"></div>
        <div id="stars2"></div>
        <div id="stars3"></div>
        <div></div>
      </div>
    </div>
  );
}
