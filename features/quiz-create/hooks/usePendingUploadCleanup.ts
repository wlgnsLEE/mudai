import { useEffect } from "react";
import type { MutableRefObject } from "react";
import { cleanupStorage } from "@/lib/api/storage";
import type { CleanupFile } from "@/types/api";

type UsePendingUploadCleanupParams = {
  pendingUploads: MutableRefObject<CleanupFile[]>;
  accessTokenRef: MutableRefObject<string | null>;
};

export const usePendingUploadCleanup = ({
  pendingUploads,
  accessTokenRef,
}: UsePendingUploadCleanupParams) => {
  useEffect(() => {
    return () => {
      const cleanupPendingFiles = async () => {
        const uploads = pendingUploads.current;

        // 저장 성공 시 pendingUploads는 비워지므로 cleanup을 건너뛴다.
        if (uploads.length === 0) return;

        const token = accessTokenRef.current;

        if (!token) {
          console.warn("cleanup skipped: missing access token");
          return;
        }

        try {
          await cleanupStorage({
            files: uploads,
            token,
            // 페이지 이동/언마운트 중에도 브라우저가 요청을 최대한 유지하도록 한다.
            keepalive: true,
          });
        } catch (error) {
          // cleanup 실패는 저장 데이터 자체에는 영향이 없으므로 로그만 남긴다.
          console.error("임시 파일 청소 실패:", error);
        }
      };

      cleanupPendingFiles();
    };
  }, [accessTokenRef, pendingUploads]);
};
