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
