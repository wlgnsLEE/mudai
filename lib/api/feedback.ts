import { apiFetch } from "./client";
import type {
  AdminUserFeedbackListResponse,
  CreateUserFeedbackResponse,
  UserFeedbackKind,
} from "@/types/api";

export const createUserFeedback = async (
  payload: {
    kind: UserFeedbackKind;
    body: string;
  },
  token: string,
): Promise<CreateUserFeedbackResponse> => {
  return apiFetch<CreateUserFeedbackResponse>("/api/feedback", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
};

export const buildAdminFeedbackListPath = ({
  limit = 50,
  cursor,
}: {
  limit?: number;
  cursor?: number | null;
} = {}) => {
  const params = new URLSearchParams();

  params.set("limit", String(limit));

  if (cursor) {
    params.set("cursor", String(cursor));
  }

  return `/api/admin/feedback?${params.toString()}`;
};

export const getAdminFeedbackListFromPath = async (
  path: string,
  token: string,
): Promise<AdminUserFeedbackListResponse> => {
  return apiFetch<AdminUserFeedbackListResponse>(path, { token });
};
