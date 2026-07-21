export type QuizType = "画像" | "一部表示" | "文字だけ" | "動画";

export type QuizListCategory = "すべて" | QuizType;

export type Quiz = {
  id: number;
  title: string;
  type: QuizType;
  user_id?: string;
  tags: string[];
  plays: number;
  description?: string | null;
  thumbnail_url?: string | null;
  is_public?: boolean;
};

export type Question = {
  id: number;

  // quickstart 문제는 DB에 저장된 quiz_id가 없을 수 있다.
  quiz_id?: number | null;

  answer: string;
  alt_answers: string | null;
  image_text: string;
  hint: string | null;
  youtube_url: string | null;
  start_time: number | null;
  end_time: number | null;
  answer_image: string | null;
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

export type SearchMusicArtist = {
  name: string;
  thumbnail_url: string;
};

export type SearchMusicResponse = ApiSuccess<{
  artist?: SearchMusicArtist | null;
  tracks: YoutubeTrack[];
  cached?: boolean;
}>;

export type NormalizeTextResponse = ApiSuccess<{
  // 백엔드가 일본어 발음을 가타카나 기반 문자열로 내려주는 값
  normalized: string;

  // pykakasi를 거친 로마자 발음
  romaji: string;
}>;

export type QuizResultRanking = {
  is_available: boolean;
  rank: number | null;
  total_attempts: number;
  top_percent: number | null;
};

export type QuizResultPayload = {
  attempt_id: string;
  score: number;
  total_questions: number;
};

export type QuizResultResponse = ApiSuccess<{
  plays: number;
  ranking: QuizResultRanking;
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
  title: string;
  type: QuizType;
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

export type AdminQuizVisibility = "all" | "public" | "private";

export type AdminQuizListResponse = ApiSuccess<{
  data: Quiz[];
  next_cursor: number | null;
  has_more: boolean;
  limit: number;
}>;

export type UpdateAdminQuizVisibilityResponse = ApiSuccess<{
  quiz: Quiz;
}>;

export type QuizReportReason =
  | "copyright"
  | "inappropriate"
  | "spam"
  | "wrong_content"
  | "other";

export type QuizReportStatus = "open" | "reviewing" | "resolved" | "dismissed";

export type QuizReport = {
  id: number;
  quiz_id: number;
  reporter_id: string;
  reason: QuizReportReason;
  message: string;
  status: QuizReportStatus;
  admin_note: string;
  resolved_by: string | null;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
  quizzes?: Quiz;
};

export type CreateQuizReportResponse = ApiSuccess<{
  report: QuizReport;
}>;

export type AdminReportListResponse = ApiSuccess<{
  data: QuizReport[];
  next_cursor: number | null;
  has_more: boolean;
  limit: number;
}>;

export type UpdateAdminReportStatusResponse = ApiSuccess<{
  report: QuizReport;
}>;

export type NotificationKind = "message" | "warning";

export type UserNotification = {
  id: number;
  kind: NotificationKind;
  title: string;
  body: string;
  quiz_id: number | null;
  report_id: number | null;
  read_at: string | null;
  created_at: string;
};

export type NotificationListResponse = ApiSuccess<{
  data: UserNotification[];
  unread_count: number;
  next_cursor: number | null;
  has_more: boolean;
  limit: number;
}>;

export type MarkNotificationReadResponse = ApiSuccess<{
  notification: UserNotification;
}>;

export type MarkAllNotificationsReadResponse = ApiSuccess<{
  updated: number;
  read_at: string;
}>;

export type SendAdminNotificationResponse = ApiSuccess<{
  notification: UserNotification;
}>;
