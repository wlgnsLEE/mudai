export type QuizSharePayload = {
  title: string;
  text?: string;
  url: string;
};

type QuizShareApi = {
  share?: (payload: QuizSharePayload) => Promise<void>;
  writeText?: (text: string) => Promise<void>;
};

export type QuizShareResult = "shared" | "copied" | "cancelled";

const getBrowserShareApi = (): QuizShareApi => {
  if (typeof navigator === "undefined") return {};

  return {
    share:
      typeof navigator.share === "function"
        ? navigator.share.bind(navigator)
        : undefined,
    writeText:
      typeof navigator.clipboard?.writeText === "function"
        ? navigator.clipboard.writeText.bind(navigator.clipboard)
        : undefined,
  };
};

const isShareCancelled = (error: unknown) =>
  error instanceof Error && error.name === "AbortError";

export const shareQuiz = async (
  payload: QuizSharePayload,
  api: QuizShareApi = getBrowserShareApi(),
): Promise<QuizShareResult> => {
  let shareError: unknown;

  if (api.share) {
    try {
      await api.share(payload);
      return "shared";
    } catch (error) {
      if (isShareCancelled(error)) return "cancelled";
      shareError = error;
    }
  }

  if (api.writeText) {
    await api.writeText(payload.url);
    return "copied";
  }

  throw shareError ?? new Error("Sharing is not supported");
};
