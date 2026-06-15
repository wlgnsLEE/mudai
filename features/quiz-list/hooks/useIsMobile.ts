import { useEffect, useState } from "react";

export const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      // 화면 너비 기준으로 모바일 환경을 1차 판정한다.
      const isWidthMobile = window.innerWidth < 768;

      // 일부 태블릿/모바일 브라우저 대응을 위해 userAgent도 함께 확인한다.
      const isUserAgentMobile = /iPhone|iPad|iPod|Android/i.test(
        navigator.userAgent,
      );

      setIsMobile(isWidthMobile || isUserAgentMobile);
    };

    checkMobile();

    window.addEventListener("resize", checkMobile);

    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  return isMobile;
};
