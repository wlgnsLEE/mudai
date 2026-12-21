import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildQuizMetadata,
  fetchPublicQuizForMetadata,
  isLegacyQuizRouteId,
  isValidQuizRouteId,
  type QuizMetadataSource,
} from "./quizMetadata";

const quiz: QuizMetadataSource = {
  id: 42,
  public_id: "8fa324ba5810c4de",
  title: "音楽クイズ",
  type: "動画",
  description: "好きな曲を当ててください。",
  thumbnail_url: "https://example.com/quiz.jpg",
  is_public: true,
};

describe("quiz metadata", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("builds quiz-specific canonical and social metadata", () => {
    const metadata = buildQuizMetadata("42", quiz);

    expect(metadata.title).toBe(quiz.title);
    expect(metadata.description).toBe(quiz.description);
    expect(metadata.alternates).toEqual({
      canonical: `/quiz/${quiz.public_id}`,
    });
    expect(metadata.openGraph).toMatchObject({
      url: `/quiz/${quiz.public_id}`,
      title: "音楽クイズ | Quiz Home",
      images: [quiz.thumbnail_url],
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      images: [quiz.thumbnail_url],
    });
  });

  it("uses the branded default image when a quiz thumbnail is unavailable or invalid", () => {
    for (const thumbnail_url of [null, "invalid-url", "ftp://example.com/image.jpg"]) {
      const metadata = buildQuizMetadata("42", { ...quiz, thumbnail_url });

      expect(metadata.openGraph).toMatchObject({ images: ["/og-image.jpg"] });
      expect(metadata.twitter).toMatchObject({ images: ["/og-image.jpg"] });
    }
  });

  it("uses noindex metadata when public quiz data is unavailable", () => {
    const metadata = buildQuizMetadata("42", null);

    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(metadata.openGraph).toBeUndefined();
  });

  it("fetches and validates a public quiz response", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: "success", quiz, questions: [] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchPublicQuizForMetadata("42")).resolves.toEqual(quiz);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8000/api/quizzes/42",
      expect.objectContaining({ next: { revalidate: 300 } }),
    );
  });

  it("rejects invalid route ids without requesting the backend", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect(isValidQuizRouteId("0")).toBe(false);
    expect(isValidQuizRouteId(quiz.public_id)).toBe(true);
    expect(isLegacyQuizRouteId("42")).toBe(true);
    expect(isLegacyQuizRouteId(quiz.public_id)).toBe(false);
    expect(isValidQuizRouteId("abc")).toBe(false);
    await expect(fetchPublicQuizForMetadata("abc")).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not expose private quiz metadata", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            status: "success",
            quiz: { ...quiz, is_public: false },
            questions: [],
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
      ),
    );

    await expect(fetchPublicQuizForMetadata("42")).resolves.toBeNull();
  });
});
