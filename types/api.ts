export type QuizType = "画像" | "一部表示" | "文字だけ" | "動画";

export type Quiz = {
  id: number;
  title: string;
  type: QuizType | string;
  author: string;
  user_id?: string;
  tags: string[];
  plays: number;
  description?: string | null;
  thumbnail_url?: string | null;
  is_public?: boolean;
};

export type Question = {
  id: number;
  quiz_id?: number;
  answer: string;
  alt_answers?: string | null;
  image_text: string;
  hint?: string | null;
  youtube_url?: string | null;
  start_time?: number | null;
  end_time?: number | null;
  answer_image?: string | null;
};

export type ApiSuccess<T> = {
  status: "success";
} & T;

export type QuizListResponse = ApiSuccess<{
  data: Quiz[];
  next_cursor: number | null;
  has_more: boolean;
  limit: number;
}>;

export type MyQuizzesResponse = ApiSuccess<{
  data: Quiz[];
}>;

export type QuizDetailResponse = ApiSuccess<{
  quiz: Quiz;
  questions: Question[];
}>;

export type DeleteQuizResponse = ApiSuccess<{
  deleted_thumbnails?: number;
  deleted_images?: number;
}>;

export type YoutubeTrack = {
  id: {
    videoId: string;
  };
  snippet: {
    title: string;
    channelTitle: string;
    thumbnails: {
      default: {
        url: string;
      };
    };
  };
  alt_answers: string;
  _duration_seconds?: number;
};

export type SearchMusicResponse = ApiSuccess<{
  tracks: YoutubeTrack[];
  cached?: boolean;
}>;

export type NormalizeTextResponse = ApiSuccess<{
  // 백엔드가 일본어 발음을 가타카나 기반 문자열로 내려주는 값
  normalized: string;

  // pykakasi를 거친 로마자 발음
  romaji: string;
}>;

export type PlayCountResponse = ApiSuccess<{
  // 증가 후 최신 플레이 수
  plays: number;
}>;

export type QuizQuestionPayload = {
  // 생성/수정 API에 보낼 문제 데이터.
  // UI 전용 상태(isUploading 등)는 포함하지 않는다.
  image_text: string;
  answer: string;
  alt_answers: string;
  hint: string;
  answer_image: string;
  youtube_url: string;
  start_time: number;
  end_time: number;
};

export type QuizMutationPayload = {
  // 백엔드 QuizCreateSchema와 맞추는 요청 payload.
  // user_id는 백엔드 RPC에서 auth.uid()로 다시 확정하므로 보안 기준값은 아니다.
  title: string;
  type: string;
  author: string;
  user_id: string | null;
  tags: string[];
  description: string;
  thumbnail_url: string;
  is_public: boolean;
  questions: QuizQuestionPayload[];
};

export type CreateQuizResponse = ApiSuccess<{
  id: number;
}>;

export type UpdateQuizResponse = ApiSuccess<{
  id: number;
  deleted_thumbnails?: number;
  deleted_images?: number;
}>;

export type CleanupFile = {
  // Supabase Storage에서 cleanup할 대상.
  // path는 반드시 userId/... 형태여야 백엔드 검증을 통과한다.
  bucket: "quiz-images" | "quiz-thumbnails";
  path: string;
};

export type CleanupStorageResponse = ApiSuccess<{
  deleted: number;
}>;
