export type QuizAlertType = "success" | "error" | "info";

export type QuizAlertOptions = {
  title: string;
  message: string;
  type?: QuizAlertType;
  showCancel?: boolean;
  onConfirm?: () => void;
};

export type ShowQuizAlert = (options: QuizAlertOptions) => void;
