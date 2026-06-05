export type CreateQuestion = {
  image_text: string;
  answer: string;
  alt_answers: string;
  hint: string;
  answer_image: string;
  youtube_url: string;

  // 생성 화면 input에서는 빈 문자열도 사용하므로 number로 고정하지 않는다.
  start_time: number | string;
  end_time: number | string;

  // 업로드 중 표시를 위한 UI 전용 상태.
  // 백엔드 payload에는 포함하지 않는다.
  isUploading: boolean;
  isAnswerUploading: boolean;
};

export const createEmptyQuestion = (): CreateQuestion => ({
  image_text: "",
  answer: "",
  alt_answers: "",
  hint: "",
  answer_image: "",
  youtube_url: "",
  start_time: "",
  end_time: "",
  isUploading: false,
  isAnswerUploading: false,
});

export type UpdateQuestion = <K extends keyof CreateQuestion>(
  index: number,
  field: K,
  value: CreateQuestion[K],
) => void;

// react-youtube의 player 객체는 외부 라이브러리 객체라 필요한 메서드만 느슨하게 정의
export type YoutubePreviewPlayer = {
  getCurrentTime: () => number;
  getDuration: () => number;
};

export type AlertType = "success" | "error" | "info";

export type ShowAlert = (
  title: string,
  message: string,
  type: AlertType,
  onConfirm?: () => void,
) => void;
