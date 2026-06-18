import * as Sentry from "@sentry/nextjs";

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

type ApiErrorPhase =
  | "network"
  | "parse_json"
  | "response"
  | "application_error";

type ApiErrorContext = {
  path: string;
  method: string;
  requestId: string;
  status?: number;
  phase: ApiErrorPhase;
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

const getSafePathContext = (path: string) => {
  const [pathname, queryString] = path.split("?");

  if (!queryString) {
    return {
      pathname,
      queryKeys: [] as string[],
    };
  }

  return {
    pathname,
    // 검색어 값 자체는 보내지 않고 어떤 query key가 있었는지만 기록한다.
    queryKeys: Array.from(new URLSearchParams(queryString).keys()),
  };
};

const shouldCaptureApiError = (status?: number) => {
  if (!status) return true;

  // 401/403/404 같은 예상 가능한 사용자 흐름은 Sentry issue로 만들지 않는다.
  return status >= 500;
};

const addApiErrorBreadcrumb = ({
  path,
  method,
  requestId,
  status,
  phase,
}: ApiErrorContext) => {
  const { pathname, queryKeys } = getSafePathContext(path);

  Sentry.addBreadcrumb({
    category: "api",
    level: status && status >= 500 ? "error" : "warning",
    message: `${method} ${pathname} failed`,
    data: {
      method,
      path: pathname,
      queryKeys,
      status,
      phase,
      requestId,
    },
  });
};

const captureApiException = (error: unknown, context: ApiErrorContext) => {
  const { pathname, queryKeys } = getSafePathContext(context.path);

  if (!shouldCaptureApiError(context.status)) {
    return;
  }

  Sentry.captureException(error, {
    tags: {
      area: "apiFetch",
      phase: context.phase,
      status: context.status ? String(context.status) : "unknown",
    },
    contexts: {
      api: {
        method: context.method,
        path: pathname,
        queryKeys,
        status: context.status,
        phase: context.phase,
        requestId: context.requestId,
      },
    },
  });
};

export const apiFetch = async <T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> => {
  const createRequestId = () => {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
      return crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  };

  const { token, headers, method, ...rest } = options;
  const requestMethod = method ?? "GET";

  let response: Response;

  const requestId = createRequestId();

  try {
    response = await fetch(`${getBackendUrl()}${path}`, {
      ...rest,
      method,
      headers: {
        "Content-Type": "application/json",
        "X-Request-ID": requestId,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    });
  } catch (error) {
    const context: ApiErrorContext = {
      path,
      method: requestMethod,
      requestId,
      phase: "network",
    };

    addApiErrorBreadcrumb(context);
    captureApiException(error, context);

    throw error;
  }

  const contentType = response.headers.get("content-type");
  const isJson = contentType?.includes("application/json");

  let rawBody: unknown = null;

  if (isJson) {
    try {
      rawBody = await response.json();
    } catch (error) {
      const apiError = new ApiError(
        "Invalid API JSON response",
        response.status,
        {
          parseError: error instanceof Error ? error.message : String(error),
        },
      );

      const context: ApiErrorContext = {
        path,
        method: requestMethod,
        requestId,
        status: response.status,
        phase: "parse_json",
      };

      addApiErrorBreadcrumb(context);
      captureApiException(apiError, context);

      throw apiError;
    }
  }

  const body = toApiResponseBody(rawBody);

  if (!response.ok) {
    const apiError = new ApiError(
      getErrorMessage(body, `API request failed: ${response.status}`),
      response.status,
      rawBody,
    );

    const context: ApiErrorContext = {
      path,
      method: requestMethod,
      requestId,
      status: response.status,
      phase: "response",
    };

    addApiErrorBreadcrumb(context);
    captureApiException(apiError, context);

    throw apiError;
  }

  if (body.status === "error") {
    const apiError = new ApiError(
      getErrorMessage(body, "API returned error"),
      response.status,
      rawBody,
    );

    const context: ApiErrorContext = {
      path,
      method: requestMethod,
      requestId,
      status: response.status,
      phase: "application_error",
    };

    addApiErrorBreadcrumb(context);
    captureApiException(apiError, context);

    throw apiError;
  }

  return rawBody as T;
};
