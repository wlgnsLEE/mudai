import type { components } from "./api.generated";

type ApiSchemas = components["schemas"];

export type Quiz = ApiSchemas["QuizResponse"];
export type Question = ApiSchemas["QuestionResponse"];
export type QuizType = Quiz["type"];
export type QuizTag = ApiSchemas["QuizCreateSchema"]["tags"][number];
export type QuizListCategory = "すべて" | QuizType;

export type QuizListResponse = ApiSchemas["QuizListResponse"];
export type MyQuizzesResponse = ApiSchemas["MyQuizzesResponse"];
export type QuizDetailResponse = ApiSchemas["QuizDetailResponse"];
export type CreateQuizResponse = ApiSchemas["CreateQuizResponse"];
export type UpdateQuizResponse = ApiSchemas["UpdateQuizResponse"];
export type DeleteQuizResponse = ApiSchemas["DeleteQuizResponse"];

export type YoutubeTrack = ApiSchemas["SearchTrackResponse"];
export type SearchMusicArtist = ApiSchemas["SearchArtistResponse"];
export type SearchMusicResponse = ApiSchemas["SearchMusicResponse"];
export type NormalizeTextResponse = ApiSchemas["NormalizeSuccessResponse"];

export type QuizResultRanking = ApiSchemas["QuizResultRankingResponse"];
export type QuizResultPayload = ApiSchemas["QuizResultCreateSchema"];
export type QuizResultResponse = ApiSchemas["QuizResultResponse"];

export type QuizQuestionPayload = ApiSchemas["QuestionSchema"];
export type QuizMutationPayload = ApiSchemas["QuizCreateSchema"];

export type CleanupFile = Omit<ApiSchemas["CleanupFileSchema"], "bucket"> & {
  // 실제 Storage cleanup API가 허용하는 bucket만 프론트에서도 사용한다.
  bucket: "quiz-images" | "quiz-thumbnails";
};
export type CleanupStorageResponse = ApiSchemas["CleanupStorageResponse"];

export type AdminQuizVisibility = "all" | "public" | "private";
export type AdminQuizListResponse = ApiSchemas["AdminQuizListResponse"];
export type UpdateAdminQuizVisibilityResponse =
  ApiSchemas["UpdateAdminQuizVisibilityResponse"];

export type QuizReport = ApiSchemas["QuizReportResponse"];
export type QuizReportReason = QuizReport["reason"];
export type QuizReportStatus = QuizReport["status"];
export type CreateQuizReportResponse = ApiSchemas["CreateQuizReportResponse"];
export type AdminReportListResponse = ApiSchemas["AdminReportListResponse"];
export type UpdateAdminReportStatusResponse =
  ApiSchemas["UpdateAdminReportStatusResponse"];

export type QuizComment = ApiSchemas["QuizCommentResponse"];
export type CommentListResponse = ApiSchemas["CommentListResponse"];
export type CreateQuizCommentResponse =
  ApiSchemas["CreateQuizCommentResponse"];
export type DeleteQuizCommentResponse =
  ApiSchemas["DeleteQuizCommentResponse"];
export type CommentReportReason =
  ApiSchemas["CommentReportResponse"]["reason"];
export type CreateCommentReportResponse =
  ApiSchemas["CreateCommentReportResponse"];
export type AdminCommentReport =
  ApiSchemas["AdminCommentReportResponse"];
export type AdminCommentReportListResponse =
  ApiSchemas["AdminCommentReportListResponse"];
export type UpdateAdminCommentReportStatusResponse =
  ApiSchemas["UpdateAdminCommentReportStatusResponse"];

export type UserNotification = ApiSchemas["UserNotificationResponse"];
export type NotificationKind = UserNotification["kind"];
export type NotificationListResponse = ApiSchemas["NotificationListResponse"];
export type MarkNotificationReadResponse =
  ApiSchemas["MarkNotificationReadResponse"];
export type MarkAllNotificationsReadResponse =
  ApiSchemas["MarkAllNotificationsReadResponse"];
export type SendAdminNotificationResponse =
  ApiSchemas["SendAdminNotificationResponse"];
export type SiteAnnouncement = ApiSchemas["SiteAnnouncementResponse"];
export type SiteAnnouncementListResponse =
  ApiSchemas["SiteAnnouncementListResponse"];
export type MarkSiteAnnouncementReadResponse =
  ApiSchemas["MarkSiteAnnouncementReadResponse"];
export type MarkAllSiteAnnouncementsReadResponse =
  ApiSchemas["MarkAllSiteAnnouncementsReadResponse"];
export type CreateSiteAnnouncementResponse =
  ApiSchemas["CreateSiteAnnouncementResponse"];
export type DeleteSiteAnnouncementResponse =
  ApiSchemas["DeleteSiteAnnouncementResponse"];
export type UserFeedback = ApiSchemas["UserFeedbackResponse"];
export type UserFeedbackKind = UserFeedback["kind"];
export type CreateUserFeedbackResponse =
  ApiSchemas["CreateUserFeedbackResponse"];
export type AdminUserFeedbackListResponse =
  ApiSchemas["AdminUserFeedbackListResponse"];
