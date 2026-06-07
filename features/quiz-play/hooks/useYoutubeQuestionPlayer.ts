import { useCallback, useMemo } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { Question } from "@/types/api";
import type {
  ShowQuizAlert,
  YoutubePlayerEvent,
  YoutubeQuizPlayer,
} from "../types";

type UseYoutubeQuestionPlayerParams = {
  currentQuestion: Question | null;
  currentIndex: number;
  activeQuestions: Question[];
  reserveQuestions: Question[];
  timeLimit: number;

  audioTimeLeft: number;
  isPlaying: boolean;
  isBuffering: boolean;
  ytPlayer: YoutubeQuizPlayer | null;

  showAlert: ShowQuizAlert;
  closeAlert: () => void;

  setYtPlayer: Dispatch<SetStateAction<YoutubeQuizPlayer | null>>;
  setIsPlaying: Dispatch<SetStateAction<boolean>>;
  setIsBuffering: Dispatch<SetStateAction<boolean>>;
  setAudioTimeLeft: Dispatch<SetStateAction<number>>;
  setReserveQuestions: Dispatch<SetStateAction<Question[]>>;
  setActiveQuestions: Dispatch<SetStateAction<Question[]>>;
  setUserInput: Dispatch<SetStateAction<string>>;
  setCurrentIndex: Dispatch<SetStateAction<number>>;
  setTimeLeft: Dispatch<SetStateAction<number>>;
  setIsFinished: Dispatch<SetStateAction<boolean>>;
};

const extractYoutubeVideoId = (url?: string | null) => {
  if (!url) return undefined;

  // youtu.be / embed / watch?v= / watch?...&v= 형태를 모두 지원한다.
  return url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^"&?\/\s]{11})/,
  )?.[1];
};

const isUnavailableYoutubeError = (errorCode: number) => {
  // 150, 101: embedding 제한 / 100: 삭제 또는 비공개 영상
  return errorCode === 150 || errorCode === 101 || errorCode === 100;
};

export const useYoutubeQuestionPlayer = ({
  currentQuestion,
  currentIndex,
  activeQuestions,
  reserveQuestions,
  timeLimit,
  audioTimeLeft,
  isPlaying,
  isBuffering,
  ytPlayer,
  showAlert,
  closeAlert,
  setYtPlayer,
  setIsPlaying,
  setIsBuffering,
  setAudioTimeLeft,
  setReserveQuestions,
  setActiveQuestions,
  setUserInput,
  setCurrentIndex,
  setTimeLeft,
  setIsFinished,
}: UseYoutubeQuestionPlayerParams) => {
  const videoId = useMemo(
    () => extractYoutubeVideoId(currentQuestion?.youtube_url),
    [currentQuestion?.youtube_url],
  );

  const handleToggleAudio = useCallback(() => {
    if (!currentQuestion || isBuffering) return;

    if (audioTimeLeft <= 0) {
      ytPlayer?.seekTo(currentQuestion.start_time || 0);

      const startTime = currentQuestion.start_time ?? 0;
      const endTime = currentQuestion.end_time ?? startTime + 3;

      const duration = endTime - startTime;

      // 잘못된 구간값이 들어와도 최소 3초는 들을 수 있게 보정한다.
      setAudioTimeLeft(duration);
      ytPlayer?.playVideo();
      return;
    }

    if (isPlaying) {
      ytPlayer?.pauseVideo();
      return;
    }

    ytPlayer?.playVideo();
  }, [
    audioTimeLeft,
    currentQuestion,
    isBuffering,
    isPlaying,
    setAudioTimeLeft,
    ytPlayer,
  ]);

  const handleYoutubeReady = useCallback(
    (event: YoutubePlayerEvent) => {
      const player = event.target;

      setYtPlayer(player);

      // 데스크톱에서는 onReady에서 바로 재생을 시도한다.
      player.playVideo();
    },
    [setYtPlayer],
  );

  const handleYoutubeStateChange = useCallback(
    (event: YoutubePlayerEvent) => {
      if (event.data === 1) {
        // 1: 재생 중
        setIsPlaying(true);
        setIsBuffering(false);
        return;
      }

      if (event.data === 3) {
        // 3: 버퍼링 중
        setIsBuffering(true);
        return;
      }

      // 그 외 상태는 일시정지/종료 등으로 보고 재생 상태를 해제한다.
      setIsPlaying(false);
      setIsBuffering(false);
    },
    [setIsBuffering, setIsPlaying],
  );

  const handleYoutubeError = useCallback(
    (event: YoutubePlayerEvent) => {
      if (!isUnavailableYoutubeError(event.data)) return;

      setIsPlaying(false);
      setIsBuffering(false);

      if (reserveQuestions.length > 0) {
        const nextReserve = reserveQuestions[0];

        // 예비 문제 목록에서 방금 투입한 문제를 제거한다.
        setReserveQuestions((prev) => prev.slice(1));

        // 현재 문제를 예비 문제로 교체해 유저 흐름을 끊지 않는다.
        setActiveQuestions((prev) => {
          const newActive = [...prev];
          newActive[currentIndex] = nextReserve;
          return newActive;
        });

        return;
      }

      showAlert({
        title: "再生スキップ",
        message: "予備の曲がもうありません。次の問題へスキップします",
        type: "info",
        onConfirm: () => {
          closeAlert();
          setUserInput("");

          if (currentIndex + 1 < activeQuestions.length) {
            setCurrentIndex(currentIndex + 1);
            setTimeLeft(timeLimit);
            return;
          }

          setIsFinished(true);
        },
      });
    },
    [
      activeQuestions.length,
      closeAlert,
      currentIndex,
      reserveQuestions,
      setActiveQuestions,
      setCurrentIndex,
      setIsBuffering,
      setIsFinished,
      setIsPlaying,
      setReserveQuestions,
      setTimeLeft,
      setUserInput,
      showAlert,
      timeLimit,
    ],
  );

  return {
    videoId,
    handleToggleAudio,
    handleYoutubeReady,
    handleYoutubeStateChange,
    handleYoutubeError,
  };
};
