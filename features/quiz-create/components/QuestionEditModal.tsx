import YouTube from "react-youtube";
import { AnimatePresence, motion } from "motion/react";
import { Check, Video, X } from "lucide-react";
import { TimeDurationInput } from "./TimeDurationInput";
import { ImageQuestionFields } from "./ImageQuestionFields";
import { TextQuestionFields } from "./TextQuestionFields";
import { AnswerFields } from "./AnswerFields";
import type {
  CreateQuestion,
  UpdateQuestion,
  YoutubePreviewPlayer,
} from "../types";

type QuestionEditModalProps = {
  question: CreateQuestion | null;
  questionIndex: number | null;
  quizType: string;
  videoDuration: number;
  previewPlayer: YoutubePreviewPlayer | null;
  onClose: () => void;
  onUpdateQuestion: UpdateQuestion;
  onImageUpload: (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => void;
  onAnswerImageUpload: (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => void;
  onPreviewPlayerReady: (player: YoutubePreviewPlayer) => void;
  onVideoDurationChange: (duration: number) => void;
};

export const QuestionEditModal = ({
  question,
  questionIndex,
  quizType,
  videoDuration,
  previewPlayer,
  onClose,
  onUpdateQuestion,
  onImageUpload,
  onAnswerImageUpload,
  onPreviewPlayerReady,
  onVideoDurationChange,
}: QuestionEditModalProps) => {
  const isOpen = questionIndex !== null && question !== null;

  return (
    <AnimatePresence>
      {isOpen && questionIndex !== null && question && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 overflow-y-auto">
          {/* 모달 바깥 클릭 시 닫기 */}
          <motion.div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.div
            className={`relative w-full md:h-full bg-white dark:bg-zinc-800 rounded-[1.5rem] shadow-2xl border border-white/20 z-10 flex flex-col 
              ${
                quizType === "文字だけ"
                  ? "max-h-[90vh] md:max-h-[68vh] max-w-4xl"
                  : "max-h-[90vh] md:max-h-[76vh] lg:max-h-[90vh] max-w-6xl"
              }`}
            initial={{ scale: 0.95, y: 15, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 15, opacity: 0 }}
          >
            {/* 상단 타이틀 구역 */}
            <div className="p-6 border-b dark:border-zinc-700 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white px-3 py-1 rounded-xl font-black dark:from-zinc-400 dark:to-zinc-700">
                  Q{questionIndex + 1}
                </span>
                <h3 className="text-xl font-black text-gray-800 dark:text-zinc-200">
                  問題カードの編集
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-700 transition-all cursor-pointer"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* 중앙 컨텐츠 작성 구역 (스크롤 지원) */}
            <div className="p-6 sm:p-6 overflow-y-auto space-y-6 flex-1">
              {/* 영상 / 텍스트 / 이미지 입력부 분기 처리 */}
              {quizType === "動画" ? (
                <div className="bg-white p-5 rounded-2xl border-2 border-blue-200 dark:bg-zinc-700 dark:border-zinc-700 shadow-xl">
                  <label className="block text-sm font-bold text-blue-600 mb-3 flex items-center gap-2 dark:text-zinc-200">
                    <Video className="w-4 h-4" /> YouTube リンクと再生区間
                  </label>
                  <input
                    type="text"
                    value={question.youtube_url}
                    onChange={(e) =>
                      onUpdateQuestion(
                        questionIndex,
                        "youtube_url",
                        e.target.value,
                      )
                    }
                    placeholder="https://youtu.be/..."
                    className="w-full bg-gray-50 border-2 rounded-xl px-4 py-3 outline-none dark:bg-zinc-900 dark:border-zinc-900 dark:text-zinc-200 shadow-xl focus:-translate-y-1 focus:shadow-2xl dark:focus:border-b-zinc-400 ease-in-out duration-500 transition-all"
                  />

                  {/* URL이 입력되면 유튜브 미리보기 플레이어 표시 */}
                  {question.youtube_url &&
                    (() => {
                      const match = question.youtube_url.match(
                        /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/,
                      );
                      const videoId =
                        match && match[2].length === 11 ? match[2] : null;

                      return videoId ? (
                        <div className="mt-4 space-y-3">
                          <div className="w-full aspect-video rounded-xl overflow-hidden shadow-lg border border-gray-200 dark:border-zinc-600 relative bg-black">
                            <YouTube
                              videoId={videoId}
                              opts={{
                                width: "100%",
                                height: "100%",
                                playerVars: {
                                  autoplay: 0,
                                  controls: 1,
                                  rel: 0,
                                },
                              }}
                              onReady={(e) => {
                                onPreviewPlayerReady(e.target);
                                onVideoDurationChange(
                                  Math.floor(e.target.getDuration() || 0),
                                ); //  영상 길이 측정
                              }}
                              onStateChange={(e) => {
                                const duration = Math.floor(
                                  e.target.getDuration() || 0,
                                );
                                if (duration > 0) {
                                  onVideoDurationChange(duration);
                                }
                              }}
                              className="absolute inset-0 w-full h-full"
                              iframeClassName="w-full h-full"
                            />
                          </div>
                          <p className="text-xs text-gray-500 dark:text-zinc-400 font-bold px-1">
                            💡
                            動画を再生し、設定したい位置で下のボタンを押してください。
                          </p>
                        </div>
                      ) : null;
                    })()}

                  <div className="grid grid-cols-2 gap-4 mt-4">
                    {/* 시작 시간 입력부 */}
                    <div className="space-y-3">
                      <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 pl-1">
                        開始時間
                      </label>
                      <TimeDurationInput
                        value={question.start_time ?? ""}
                        maxSeconds={
                          videoDuration > 0 ? videoDuration : undefined
                        } //  제한값 부여
                        onChange={(newStartTime) => {
                          onUpdateQuestion(
                            questionIndex,
                            "start_time",
                            newStartTime,
                          );

                          if (typeof newStartTime === "number") {
                            const currentEndTime =
                              question.end_time === ""
                                ? 0
                                : Number(question.end_time);

                            if (newStartTime >= currentEndTime) {
                              let finalEndTime = newStartTime + 1;
                              //  시작을 바꿨을 때 종료시간도 자동으로 밀리는데, 이게 영상 길이를 초과하지 않게 방어
                              if (
                                videoDuration > 0 &&
                                finalEndTime > videoDuration
                              )
                                finalEndTime = videoDuration;
                              onUpdateQuestion(
                                questionIndex,
                                "end_time",
                                finalEndTime,
                              );
                            }
                          }
                        }}
                      />
                      {/* 현재 시간 동기화 버튼 (URL이 있을 때만 보임) */}
                      {question.youtube_url && (
                        <button
                          type="button"
                          onClick={() => {
                            if (!previewPlayer) return;

                            const currentTime = Math.floor(
                              previewPlayer.getCurrentTime(),
                            );
                            onUpdateQuestion(
                              questionIndex,
                              "start_time",
                              currentTime,
                            );

                            const currentEndTime =
                              question.end_time === ""
                                ? 0
                                : Number(question.end_time);
                            if (currentTime >= currentEndTime) {
                              let finalEndTime = currentTime + 1;
                              if (
                                videoDuration > 0 &&
                                finalEndTime > videoDuration
                              )
                                finalEndTime = videoDuration;
                              onUpdateQuestion(
                                questionIndex,
                                "end_time",
                                finalEndTime,
                              );
                            }
                          }}
                          className="w-full text-xs font-bold bg-blue-100 hover:bg-blue-200 text-blue-600 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 dark:text-blue-400 py-2.5 rounded-xl transition-all shadow-sm cursor-pointer"
                        >
                          今の時間を「開始」に
                        </button>
                      )}
                    </div>

                    {/* 종료 시간 입력부 */}
                    <div className="space-y-3">
                      <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 pl-1">
                        終了時間
                      </label>
                      <TimeDurationInput
                        value={question.end_time ?? ""}
                        maxSeconds={
                          videoDuration > 0 ? videoDuration : undefined
                        } //  제한값 부여
                        onChange={(newEndTime) => {
                          const currentStartTime =
                            question.start_time === ""
                              ? 0
                              : Number(question.start_time);

                          let finalEndTime =
                            newEndTime === "" ? "" : Number(newEndTime);
                          // 종료 시간이 시작 시간보다 짧아지면 방어
                          if (
                            typeof finalEndTime === "number" &&
                            finalEndTime <= currentStartTime
                          ) {
                            finalEndTime = currentStartTime + 1;
                            if (
                              videoDuration > 0 &&
                              finalEndTime > videoDuration
                            ) {
                              finalEndTime = videoDuration; // 영상 길이 초과 방어
                            }
                          }

                          onUpdateQuestion(
                            questionIndex,
                            "end_time",
                            finalEndTime,
                          );
                        }}
                      />
                      {/* 현재 시간 동기화 버튼 */}
                      {question.youtube_url && (
                        <button
                          type="button"
                          onClick={() => {
                            if (previewPlayer) {
                              const currentTime = Math.floor(
                                previewPlayer.getCurrentTime(),
                              );
                              const currentStartTime =
                                question.start_time === ""
                                  ? 0
                                  : Number(question.start_time);

                              let finalTime =
                                currentTime <= currentStartTime
                                  ? currentStartTime + 1
                                  : currentTime;
                              if (
                                videoDuration > 0 &&
                                finalTime > videoDuration
                              )
                                finalTime = videoDuration;

                              onUpdateQuestion(
                                questionIndex,
                                "end_time",
                                finalTime,
                              );
                            }
                          }}
                          className="w-full text-xs font-bold bg-pink-100 hover:bg-pink-200 text-pink-600 dark:bg-pink-900/30 dark:hover:bg-pink-900/50 dark:text-pink-400 py-2.5 rounded-xl transition-all shadow-sm cursor-pointer"
                        >
                          今の時間を「終了」に
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : quizType === "文字だけ" ? (
                /* 텍스트 퀴즈는 image_text 필드를 문제 문장으로 사용한다. */
                <TextQuestionFields
                  question={question}
                  questionIndex={questionIndex}
                  onUpdateQuestion={onUpdateQuestion}
                />
              ) : (
                /* 画像 / 一部表示 타입의 문제 이미지와 정답 이미지를 관리한다. */
                <ImageQuestionFields
                  question={question}
                  questionIndex={questionIndex}
                  onUpdateQuestion={onUpdateQuestion}
                  onImageUpload={onImageUpload}
                  onAnswerImageUpload={onAnswerImageUpload}
                />
              )}

              {/* 정답 및 힌트 공통 기입 구역 */}
              <AnswerFields
                question={question}
                questionIndex={questionIndex}
                onUpdateQuestion={onUpdateQuestion}
              />
            </div>
            {/* 하단 확인 버튼 구역 */}
            <div className="p-4 border-t dark:border-zinc-700 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="bg-gradient-to-r from-sky-400 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700 px-8 py-3.5 rounded-xl font-black shadow-md flex items-center gap-2 cursor-pointer text-sm"
              >
                <Check className="w-5 h-5" strokeWidth={4} /> 変更を適用
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
