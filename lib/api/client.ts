export class ApiError extends Error {
  status: number;
  detail?: unknown;

  constructor(message: string, status: number, detail?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

const getBackendUrl = () => {
  return process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
};

type ApiFetchOptions = RequestInit & {
  token?: string | null;
};

type ApiResponseBody = {
  status?: unknown;
  message?: unknown;
  detail?: unknown;
};

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null;
};

const toApiResponseBody = (value: unknown): ApiResponseBody => {
  if (!isRecord(value)) {
    return {};
  }

  return {
    status: value.status,
    message: value.message,
    detail: value.detail,
  };
};

const getErrorMessage = (
  body: ApiResponseBody,
  fallbackMessage: string,
): string => {
  if (typeof body.detail === "string" && body.detail.trim()) {
    return body.detail;
  }

  if (typeof body.message === "string" && body.message.trim()) {
    return body.message;
  }

  return fallbackMessage;
};

export const apiFetch = async <T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> => {
  const { token, headers, ...rest } = options;

  const response = await fetch(`${getBackendUrl()}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  const contentType = response.headers.get("content-type");
  const isJson = contentType?.includes("application/json");

  const rawBody: unknown = isJson ? await response.json() : null;
  const body = toApiResponseBody(rawBody);

  if (!response.ok) {
    throw new ApiError(
      getErrorMessage(body, `API request failed: ${response.status}`),
      response.status,
      rawBody,
    );
  }

  if (body.status === "error") {
    throw new ApiError(
      getErrorMessage(body, "API returned error"),
      response.status,
      rawBody,
    );
  }

  return rawBody as T;
};
