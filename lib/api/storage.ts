import { apiFetch } from "./client";
import type { CleanupFile, CleanupStorageResponse } from "@/types/api";

export const cleanupStorage = async ({
  files,
  token,
  keepalive = false,
}: {
  files: CleanupFile[];
  token: string;
  keepalive?: boolean;
}): Promise<CleanupStorageResponse> => {
  // 페이지 이탈 시 임시 업로드 파일을 정리하는 API.
  // 백엔드에서 token의 userId와 path prefix를 다시 검증한다.
  return apiFetch<CleanupStorageResponse>("/api/storage/cleanup", {
    method: "POST",
    token,
    keepalive,
    body: JSON.stringify({ files }),
  });
};
