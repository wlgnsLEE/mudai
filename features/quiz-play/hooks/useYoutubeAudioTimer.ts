import { useEffect } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { Question } from "@/types/api";
import type { YoutubeQuizPlayer } from "../types";

type UseYoutubeAudioTimerParams = {
  activeQuestions: Question[];
  currentIndex: number;

  isPlaying: boolean;
  feedback: string;
  countdown: number | null;
  isAlertOpen: boolean;
  ytPlayer: YoutubeQuizPlayer | null;

  setAudioTimeLeft: Dispatch<SetStateAction<number>>;
  setIsPlaying: Dispatch<SetStateAction<boolean>>;
  setIsBuffering: Dispatch<SetStateAction<boolean>>;
  setYtPlayer: Dispatch<SetStateAction<YoutubeQuizPlayer | null>>;
};

export const useYoutubeAudioTimer = ({
  activeQuestions,
  currentIndex,
  isPlaying,
  feedback,
  countdown,
  isAlertOpen,
  ytPlayer,
  setAudioTimeLeft,
  setIsPlaying,
  setIsBuffering,
  setYtPlayer,
}: UseYoutubeAudioTimerParams) => {
  // 문제 전환 시 YouTube 재생 구간 타이머를 초기화한다.
  useEffect(() => {
    if (activeQuestions.length === 0) return;

    const currentQuestion = activeQuestions[currentIndex];

    if (!currentQuestion) return;

    const startTime = currentQuestion.start_time ?? 0;
    const endTime = currentQuestion.end_time ?? startTime + 3;

    const duration = endTime - startTime;

    setAudioTimeLeft(duration);
    setIsPlaying(false);
    setIsBuffering(false);
    setYtPlayer(null);
  }, [
    activeQuestions,
    currentIndex,
    setAudioTimeLeft,
    setIsBuffering,
    setIsPlaying,
    setYtPlayer,
  ]);

  // 음악이 실제 재생 중일 때만 audioTimeLeft를 감소시킨다.
  // 버퍼링 중이거나 feedback/alert/countdown 상태에서는 감소시키지 않는다.
  useEffect(() => {
    if (!isPlaying || feedback !== "" || countdown !== null || isAlertOpen) {
      return;
    }

    const timerId = setInterval(() => {
      setAudioTimeLeft((prev) => {
        if (prev <= 0.1) {
          clearInterval(timerId);

          ytPlayer?.pauseVideo();
          setIsPlaying(false);

          return 0;
        }

        return prev - 0.1;
      });
    }, 100);

    return () => clearInterval(timerId);
  }, [
    countdown,
    feedback,
    isAlertOpen,
    isPlaying,
    setAudioTimeLeft,
    setIsPlaying,
    ytPlayer,
  ]);

  // alert가 열리면 뒤에서 YouTube가 계속 재생되지 않도록 정지한다.
  useEffect(() => {
    if (isAlertOpen && isPlaying && ytPlayer) {
      ytPlayer.pauseVideo();
    }
  }, [isAlertOpen, isPlaying, ytPlayer]);

  // 정답 제출 후에는 블라인드가 사라지므로 영상을 이어서 보여준다.
  useEffect(() => {
    if (feedback !== "" && ytPlayer) {
      ytPlayer.playVideo();
    }
  }, [feedback, ytPlayer]);
};
