import type { Question, Quiz } from "@/types/api";

export type QuickStartStoredQuiz = Quiz & {
  questionCount: number;
  timeLimit: number;
};

export type QuickStartSessionData = {
  quiz: QuickStartStoredQuiz;
  questions: Question[];
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isNullableString = (value: unknown) =>
  value === null || typeof value === "string";

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

const isQuickStartQuiz = (value: unknown): value is QuickStartStoredQuiz => {
  if (!isRecord(value)) return false;

  return (
    isFiniteNumber(value.id) &&
    typeof value.title === "string" &&
    value.type === "動画" &&
    isNullableString(value.user_id) &&
    Array.isArray(value.tags) &&
    value.tags.every((tag) => typeof tag === "string") &&
    isFiniteNumber(value.plays) &&
    isNullableString(value.description) &&
    isNullableString(value.thumbnail_url) &&
    typeof value.is_public === "boolean" &&
    Number.isInteger(value.questionCount) &&
    (value.questionCount as number) > 0 &&
    isFiniteNumber(value.timeLimit) &&
    value.timeLimit >= 0
  );
};

const isQuickStartQuestion = (value: unknown): value is Question => {
  if (!isRecord(value)) return false;

  return (
    isFiniteNumber(value.id) &&
    (value.quiz_id === null || isFiniteNumber(value.quiz_id)) &&
    typeof value.answer === "string" &&
    value.answer.trim().length > 0 &&
    typeof value.image_text === "string" &&
    isNullableString(value.hint) &&
    isNullableString(value.alt_answers) &&
    typeof value.youtube_url === "string" &&
    value.youtube_url.length > 0 &&
    isFiniteNumber(value.start_time) &&
    isFiniteNumber(value.end_time) &&
    value.end_time > value.start_time &&
    isNullableString(value.answer_image)
  );
};

export const parseQuickStartSession = (
  storedQuiz: string,
  storedQuestions: string,
): QuickStartSessionData | null => {
  try {
    const quiz: unknown = JSON.parse(storedQuiz);
    const questions: unknown = JSON.parse(storedQuestions);

    if (
      !isQuickStartQuiz(quiz) ||
      !Array.isArray(questions) ||
      questions.length === 0 ||
      !questions.every(isQuickStartQuestion)
    ) {
      return null;
    }

    return { quiz, questions };
  } catch {
    return null;
  }
};
