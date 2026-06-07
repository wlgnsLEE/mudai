import { useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { recordQuizPlay } from "@/lib/api/quizzes";
import type { Quiz } from "@/types/api";

type UseRecordQuizPlayParams = {
  isFinished: boolean;
  quiz: Quiz | null;
  mode: string | null;
};

export const useRecordQuizPlay = ({
  isFinished,
  quiz,
  mode,
}: UseRecordQuizPlayParams) => {
  // React StrictMode나 재렌더로 같은 완료 상태에서 중복 기록되는 것을 막는다.
  const hasRecordedPlay = useRef(false);

  useEffect(() => {
    // 재시작으로 isFinished가 false가 되면 다음 완료를 새 플레이로 기록할 수 있게 초기화한다.
    if (!isFinished) {
      hasRecordedPlay.current = false;
      return;
    }

    // quickstart는 DB에 저장된 퀴즈가 아니므로 play count를 올리지 않는다.
    if (!quiz || mode === "quickstart") {
      return;
    }

    if (hasRecordedPlay.current) {
      return;
    }

    hasRecordedPlay.current = true;

    const recordPlay = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        const currentUserId = session?.user?.id;

        // 작성자 본인이 테스트 플레이한 경우에는 조회수를 올리지 않는다.
        if (currentUserId !== quiz.user_id) {
          await recordQuizPlay(quiz.id);
        }
      } catch (error) {
        // 플레이 수 기록 실패는 퀴즈 진행 자체를 막지 않으므로 로그만 남긴다.
        console.error("プレイ回数エラー:", error);
      }
    };

    recordPlay();
  }, [isFinished, mode, quiz]);
};
