"use client";
import React, { useEffect } from "react";

export default function BackGroundMain() {
  useEffect(() => {
    // 💡 실제 화면 높이를 100으로 나눈 값을 계산합니다.
    const setVh = () => {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty("--vh", `${vh}px`);
    };

    // 처음 마운트될 때 한 번 실행
    setVh();

    // 화면 크기가 변할 때(사파리 주소창이 나타나거나 사라질 때)마다 다시 계산
    window.addEventListener("resize", setVh);

    // 컴포넌트가 언마운트될 때 이벤트 리스너 정리
    return () => window.removeEventListener("resize", setVh);
  }, []);

  return (
    // 💡 높이를 직접 지정하지 않고 CSS에서 var(--vh)를 따르도록 둡니다.
    <div
      className="fixed top-0 left-0 -z-10 w-full pointer-events-none overflow-hidden"
      style={{ height: "calc(var(--vh, 1vh) * 100)" }}
    >
      <div className="stars-bg-container">
        <div id="stars"></div>
        <div id="stars2"></div>
        <div id="stars3"></div>
        <div></div>
      </div>
    </div>
  );
}
