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

  const body = isJson ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(
      body?.detail || body?.message || `API request failed: ${response.status}`,
      response.status,
      body,
    );
  }

  if (body?.status === "error") {
    throw new ApiError(
      body?.message || "API returned error",
      response.status,
      body,
    );
  }

  return body as T;
};
