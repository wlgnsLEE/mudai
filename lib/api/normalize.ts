import { apiFetch } from "./client";
import type { NormalizeTextResponse } from "@/types/api";

export const normalizeText = async (
  text: string,
): Promise<NormalizeTextResponse> => {
  // 정답 판정 2차 검사에서만 쓰는 API.
  // 프론트 1차 비교가 실패했을 때 백엔드 발음 변환 결과로 재검증한다.
  return apiFetch<NormalizeTextResponse>("/api/normalize", {
    method: "POST",
    body: JSON.stringify({ text }),
  });
};
