import { describe, expect, it, vi } from "vitest";
import { shareQuiz } from "./shareQuiz";

const payload = {
  title: "クイズタイトル | Quiz Home",
  text: "「クイズタイトル」に挑戦しよう！",
  url: "https://example.com/quiz/8fa324ba5810c4de",
};

describe("shareQuiz", () => {
  it("uses the native share API when available", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const writeText = vi.fn().mockResolvedValue(undefined);

    await expect(shareQuiz(payload, { share, writeText })).resolves.toBe(
      "shared",
    );
    expect(share).toHaveBeenCalledWith(payload);
    expect(writeText).not.toHaveBeenCalled();
  });

  it("copies the canonical URL when native sharing is unavailable", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);

    await expect(shareQuiz(payload, { writeText })).resolves.toBe("copied");
    expect(writeText).toHaveBeenCalledWith(payload.url);
  });

  it("falls back to the clipboard when native sharing fails", async () => {
    const share = vi.fn().mockRejectedValue(new Error("share failed"));
    const writeText = vi.fn().mockResolvedValue(undefined);

    await expect(shareQuiz(payload, { share, writeText })).resolves.toBe(
      "copied",
    );
  });

  it("does not treat cancellation as an error", async () => {
    const cancelledError = new Error("cancelled");
    cancelledError.name = "AbortError";
    const writeText = vi.fn().mockResolvedValue(undefined);

    await expect(
      shareQuiz(payload, {
        share: vi.fn().mockRejectedValue(cancelledError),
        writeText,
      }),
    ).resolves.toBe("cancelled");
    expect(writeText).not.toHaveBeenCalled();
  });

  it("rejects when no sharing method is available", async () => {
    await expect(shareQuiz(payload, {})).rejects.toThrow(
      "Sharing is not supported",
    );
  });
});
