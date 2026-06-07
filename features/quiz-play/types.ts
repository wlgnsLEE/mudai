export type QuizAlertType = "success" | "error" | "info";

export type QuizAlertOptions = {
  title: string;
  message: string;
  type?: QuizAlertType;
  showCancel?: boolean;
  onConfirm?: () => void;
};

export type ShowQuizAlert = (options: QuizAlertOptions) => void;

export type YoutubeQuizPlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
};

export type YoutubePlayerEvent = {
  data: number;
  target: YoutubeQuizPlayer;
};
