export type QuizListAlertType = "success" | "error" | "info";

export type ShowQuizListAlert = (
  title: string,
  message: string,
  type?: QuizListAlertType,
) => void;

export type QuickStartQuizType = "intro" | "random";

export type QuickStartQuestionCount = 10 | 20 | 30;

export type QuickStartDuration = 1 | 3 | 5 | 10;
