import { apiFetch } from "./client";
import type {
  CommentListResponse,
  CommentReportReason,
  CreateCommentReportResponse,
  CreateQuizCommentResponse,
  DeleteQuizCommentResponse,
} from "@/types/api";

export const buildCommentListPath = ({
  quizId,
  limit = 20,
  cursor,
}: {
  quizId: number;
  limit?: number;
  cursor?: number | null;
}) => {
  const params = new URLSearchParams({ limit: String(limit) });

  if (cursor) {
    params.set("cursor", String(cursor));
  }

  return `/api/quizzes/${quizId}/comments?${params.toString()}`;
};

export const getCommentListFromPath = (
  path: string,
): Promise<CommentListResponse> => {
  return apiFetch<CommentListResponse>(path);
};

export const createQuizComment = (
  quizId: number,
  payload: {
    nickname: string;
    password: string;
    body: string;
  },
): Promise<CreateQuizCommentResponse> => {
  return apiFetch<CreateQuizCommentResponse>(
    `/api/quizzes/${quizId}/comments`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
};

export const deleteQuizComment = (
  commentId: number,
  password: string,
): Promise<DeleteQuizCommentResponse> => {
  return apiFetch<DeleteQuizCommentResponse>(`/api/comments/${commentId}`, {
    method: "DELETE",
    body: JSON.stringify({ password }),
  });
};

export const reportQuizComment = (
  commentId: number,
  payload: {
    reason: CommentReportReason;
    message: string;
  },
): Promise<CreateCommentReportResponse> => {
  return apiFetch<CreateCommentReportResponse>(
    `/api/comments/${commentId}/reports`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
};
