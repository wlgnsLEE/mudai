import { apiFetch } from "./client";
import type {
  AdminQuizListResponse,
  AdminQuizVisibility,
  UpdateAdminQuizVisibilityResponse,
} from "@/types/api";

export type AdminQuizListParams = {
  limit?: number;
  cursor?: number | null;
  q?: string;
  visibility?: AdminQuizVisibility;
};

export const buildAdminQuizListPath = ({
  limit = 50,
  cursor,
  q,
  visibility = "all",
}: AdminQuizListParams = {}) => {
  const params = new URLSearchParams();

  params.set("limit", String(limit));
  params.set("visibility", visibility);

  if (cursor) {
    params.set("cursor", String(cursor));
  }

  if (q) {
    params.set("q", q);
  }

  return `/api/admin/quizzes?${params.toString()}`;
};

export const getAdminQuizListFromPath = async (
  path: string,
  token: string,
): Promise<AdminQuizListResponse> => {
  return apiFetch<AdminQuizListResponse>(path, {
    token,
  });
};

export const updateAdminQuizVisibility = async (
  quizId: number,
  isPublic: boolean,
  token: string,
): Promise<UpdateAdminQuizVisibilityResponse> => {
  return apiFetch<UpdateAdminQuizVisibilityResponse>(
    `/api/admin/quizzes/${quizId}/visibility`,
    {
      method: "PATCH",
      token,
      body: JSON.stringify({
        is_public: isPublic,
      }),
    },
  );
};
