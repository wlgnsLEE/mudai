import { apiFetch } from "./client";
import type {
  DeleteQuizResponse,
  MyQuizzesResponse,
  PlayCountResponse,
  QuizDetailResponse,
  QuizListResponse,
} from "@/types/api";

export type QuizListParams = {
  limit?: number;
  cursor?: number | null;
  type?: string;
  q?: string;
  tags?: string[];
};

export const buildQuizListPath = ({
  limit = 24,
  cursor,
  type,
  q,
  tags,
}: QuizListParams = {}) => {
  const params = new URLSearchParams();

  params.set("limit", String(limit));

  if (cursor) {
    params.set("cursor", String(cursor));
  }

  if (type && type !== "すべて") {
    params.set("type", type);
  }

  if (q) {
    params.set("q", q);
  }

  if (tags && tags.length > 0) {
    params.set("tags", tags.join(","));
  }

  return `/api/quizzes?${params.toString()}`;
};

export const getQuizListFromPath = async (
  path: string,
): Promise<QuizListResponse> => {
  return apiFetch<QuizListResponse>(path);
};

export const getQuizList = async (
  params: QuizListParams = {},
): Promise<QuizListResponse> => {
  return apiFetch<QuizListResponse>(buildQuizListPath(params));
};

export const getMyQuizzes = async (
  token: string,
): Promise<MyQuizzesResponse> => {
  return apiFetch<MyQuizzesResponse>("/api/my-quizzes", {
    token,
  });
};

export const getQuizDetail = async (
  quizId: number | string,
  token?: string | null,
): Promise<QuizDetailResponse> => {
  return apiFetch<QuizDetailResponse>(`/api/quizzes/${quizId}`, {
    token,
  });
};

export const getQuizForEdit = async (
  quizId: number | string,
  token: string,
): Promise<QuizDetailResponse> => {
  return apiFetch<QuizDetailResponse>(`/api/quizzes/${quizId}/edit`, {
    token,
  });
};

export const deleteQuiz = async (
  quizId: number,
  token: string,
): Promise<DeleteQuizResponse> => {
  return apiFetch<DeleteQuizResponse>(`/api/quizzes/${quizId}`, {
    method: "DELETE",
    token,
  });
};

export const recordQuizPlay = async (
  quizId: number,
): Promise<PlayCountResponse> => {
  // 플레이 수 증가는 로그인 필수가 아니므로 token 없이 호출한다.
  return apiFetch<PlayCountResponse>(`/api/quizzes/${quizId}/play`, {
    method: "POST",
  });
};
