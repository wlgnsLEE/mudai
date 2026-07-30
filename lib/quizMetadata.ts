import type { Metadata } from "next";
import type { Quiz } from "@/types/api";

const DEFAULT_BACKEND_URL = "http://localhost:8000";
const SITE_NAME = "Quiz Home";
const DEFAULT_DESCRIPTION =
  "好きなテーマでクイズを作成し、みんなで遊べるクイズプラットフォーム";
const DEFAULT_IMAGE = "/opengraph-image";
const QUIZ_TYPES = ["画像", "一部表示", "文字だけ", "動画"] as const;

export type QuizMetadataSource = Pick<
  Quiz,
  | "id"
  | "public_id"
  | "title"
  | "type"
  | "description"
  | "thumbnail_url"
  | "is_public"
>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isQuizMetadataSource = (value: unknown): value is QuizMetadataSource => {
  if (!isRecord(value)) return false;

  return (
    typeof value.id === "number" &&
    typeof value.public_id === "string" &&
    /^[0-9a-f]{16}$/.test(value.public_id) &&
    typeof value.title === "string" &&
    typeof value.type === "string" &&
    QUIZ_TYPES.includes(value.type as (typeof QUIZ_TYPES)[number]) &&
    (value.description === null || typeof value.description === "string") &&
    (value.thumbnail_url === null || typeof value.thumbnail_url === "string") &&
    value.is_public === true
  );
};

const getBackendUrl = () =>
  (
    process.env.BACKEND_URL ??
    process.env.NEXT_PUBLIC_BACKEND_URL ??
    DEFAULT_BACKEND_URL
  ).replace(/\/$/, "");

const getShareImage = (thumbnailUrl: string | null) => {
  if (!thumbnailUrl) return DEFAULT_IMAGE;

  try {
    const url = new URL(thumbnailUrl);
    return url.protocol === "https:" || url.protocol === "http:"
      ? thumbnailUrl
      : DEFAULT_IMAGE;
  } catch {
    return DEFAULT_IMAGE;
  }
};

const getDescription = (quiz: QuizMetadataSource) => {
  const description = quiz.description?.replace(/\s+/g, " ").trim();
  const fallback = `「${quiz.title}」に挑戦できる${quiz.type}クイズです。`;

  return (description || fallback).slice(0, 160);
};

export const isLegacyQuizRouteId = (quizId: string) =>
  /^[1-9]\d*$/.test(quizId);

export const isValidQuizRouteId = (quizId: string) =>
  /^[0-9a-f]{16}$/.test(quizId) || isLegacyQuizRouteId(quizId);

export const fetchPublicQuizForMetadata = async (
  quizId: string,
): Promise<QuizMetadataSource | null> => {
  if (!isValidQuizRouteId(quizId)) return null;

  try {
    const response = await fetch(`${getBackendUrl()}/api/quizzes/${quizId}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
    });

    if (!response.ok) return null;

    const body: unknown = await response.json();

    if (
      !isRecord(body) ||
      body.status !== "success" ||
      !isQuizMetadataSource(body.quiz)
    ) {
      return null;
    }

    return body.quiz;
  } catch {
    return null;
  }
};

export const buildQuizMetadata = (
  quizId: string,
  quiz: QuizMetadataSource | null,
): Metadata => {
  const canonicalPath = `/quiz/${quiz?.public_id ?? quizId}`;

  if (!quiz) {
    return {
      title: "クイズ",
      description: DEFAULT_DESCRIPTION,
      alternates: { canonical: canonicalPath },
      robots: { index: false, follow: false },
    };
  }

  const description = getDescription(quiz);
  const image = getShareImage(quiz.thumbnail_url);
  const shareTitle = `${quiz.title} | ${SITE_NAME}`;

  return {
    title: quiz.title,
    description,
    alternates: { canonical: canonicalPath },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      locale: "ja_JP",
      siteName: SITE_NAME,
      url: canonicalPath,
      title: shareTitle,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: [image],
    },
  };
};
