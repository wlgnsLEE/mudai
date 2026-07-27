import { apiFetch } from "./client";
import type {
  AdminCommentReportListResponse,
  AdminReportListResponse,
  CreateQuizReportResponse,
  DeleteQuizCommentResponse,
  QuizReportReason,
  QuizReportStatus,
  UpdateAdminCommentReportStatusResponse,
  UpdateAdminReportStatusResponse,
} from "@/types/api";

export const createQuizReport = async (
  quizId: number,
  reason: QuizReportReason,
  message: string,
  token: string,
): Promise<CreateQuizReportResponse> => {
  return apiFetch<CreateQuizReportResponse>(`/api/quizzes/${quizId}/reports`, {
    method: "POST",
    token,
    body: JSON.stringify({
      reason,
      message,
    }),
  });
};

export const buildAdminReportListPath = ({
  limit = 50,
  cursor,
  status = "open",
}: {
  limit?: number;
  cursor?: number | null;
  status?: QuizReportStatus | "all";
} = {}) => {
  const params = new URLSearchParams();

  params.set("limit", String(limit));
  params.set("report_status", status);

  if (cursor) {
    params.set("cursor", String(cursor));
  }

  return `/api/admin/reports?${params.toString()}`;
};

export const getAdminReportListFromPath = async (
  path: string,
  token: string,
): Promise<AdminReportListResponse> => {
  return apiFetch<AdminReportListResponse>(path, {
    token,
  });
};

export const updateAdminReportStatus = async (
  reportId: number,
  status: QuizReportStatus,
  adminNote: string,
  token: string,
): Promise<UpdateAdminReportStatusResponse> => {
  return apiFetch<UpdateAdminReportStatusResponse>(
    `/api/admin/reports/${reportId}`,
    {
      method: "PATCH",
      token,
      body: JSON.stringify({
        status,
        admin_note: adminNote,
      }),
    },
  );
};

export const buildAdminCommentReportListPath = ({
  limit = 50,
  cursor,
  status = "open",
}: {
  limit?: number;
  cursor?: number | null;
  status?: QuizReportStatus | "all";
} = {}) => {
  const params = new URLSearchParams();

  params.set("limit", String(limit));
  params.set("report_status", status);

  if (cursor) {
    params.set("cursor", String(cursor));
  }

  return `/api/admin/comment-reports?${params.toString()}`;
};

export const getAdminCommentReportListFromPath = async (
  path: string,
  token: string,
): Promise<AdminCommentReportListResponse> => {
  return apiFetch<AdminCommentReportListResponse>(path, { token });
};

export const updateAdminCommentReportStatus = async (
  reportId: number,
  status: QuizReportStatus,
  token: string,
): Promise<UpdateAdminCommentReportStatusResponse> => {
  return apiFetch<UpdateAdminCommentReportStatusResponse>(
    `/api/admin/comment-reports/${reportId}`,
    {
      method: "PATCH",
      token,
      body: JSON.stringify({ status }),
    },
  );
};

export const deleteAdminComment = async (
  commentId: number,
  token: string,
): Promise<DeleteQuizCommentResponse> => {
  return apiFetch<DeleteQuizCommentResponse>(
    `/api/admin/comments/${commentId}`,
    {
      method: "DELETE",
      token,
    },
  );
};
