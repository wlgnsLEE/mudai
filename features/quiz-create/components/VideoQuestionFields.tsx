import YouTube from "react-youtube";
import { Video } from "lucide-react";
import { TimeDurationInput } from "./TimeDurationInput";
import type {
  CreateQuestion,
  UpdateQuestion,
  YoutubePreviewPlayer,
} from "../types";
import { QUIZ_INPUT_LIMITS } from "../constants";

type VideoQuestionFieldsProps = {
  question: CreateQuestion;
  questionIndex: number;
  videoDuration: number;
  previewPlayer: YoutubePreviewPlayer | null;
  onUpdateQuestion: UpdateQuestion;
  onPreviewPlayerReady: (player: YoutubePreviewPlayer) => void;
  onVideoDurationChange: (duration: number) => void;
};

const getYoutubeVideoId = (url: string) => {
  // YouTube watch / youtu.be / embed URL에서 11자리 videoId만 추출한다.
  const match = url.match(
    /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/,
  );

  return match && match[2].length === 11 ? match[2] : null;
};

export const VideoQuestionFields = ({
  question,
  questionIndex,
  videoDuration,
  previewPlayer,
  onUpdateQuestion,
  onPreviewPlayerReady,
  onVideoDurationChange,
}: VideoQuestionFieldsProps) => {
  const videoId = question.youtube_url
    ? getYoutubeVideoId(question.youtube_url)
    : null;

  const getNumberValue = (value: number | string) => {
    // TimeDurationInput은 빈 문자열도 허용하므로 계산 시에는 0으로 보정한다.
    return value === "" ? 0 : Number(value);
  };

  const clampToVideoDuration = (seconds: number) => {
    const maximum =
      videoDuration > 0
        ? Math.min(videoDuration, QUIZ_INPUT_LIMITS.videoTimeSeconds)
        : QUIZ_INPUT_LIMITS.videoTimeSeconds;

    return Math.min(seconds, maximum);
  };

  const syncStartTimeFromPlayer = () => {
    if (!previewPlayer) return;

    const currentTime = Math.floor(previewPlayer.getCurrentTime());

    onUpdateQuestion(questionIndex, "start_time", currentTime);

    const currentEndTime = getNumberValue(question.end_time);

    if (currentTime >= currentEndTime) {
      const nextEndTime = clampToVideoDuration(currentTime + 1);

      // 현재 시간이 종료 시간보다 뒤라면 최소 1초 구간이 되도록 종료 시간도 같이 보정한다.
      onUpdateQuestion(questionIndex, "end_time", nextEndTime);
    }
  };

  const syncEndTimeFromPlayer = () => {
    if (!previewPlayer) return;

    const currentTime = Math.floor(previewPlayer.getCurrentTime());
    const currentStartTime = getNumberValue(question.start_time);

    const nextEndTime =
      currentTime <= currentStartTime ? currentStartTime + 1 : currentTime;

    // 종료 시간이 시작 시간보다 빠르지 않도록 보정하고, 영상 길이도 초과하지 않게 한다.
    onUpdateQuestion(
      questionIndex,
      "end_time",
      clampToVideoDuration(nextEndTime),
    );
  };

  return (
    <div className="bg-white p-5 rounded-md border border-slate-200 dark:bg-zinc-700 dark:border-zinc-700 shadow-sm">
      <label className="block text-sm font-bold text-blue-500 mb-3 flex items-center gap-2 dark:text-zinc-200">
        <Video className="w-4 h-4" />
        YouTube リンクと再生区間
      </label>

      <input
        type="text"
        value={question.youtube_url}
        maxLength={QUIZ_INPUT_LIMITS.url}
        onChange={(e) =>
          onUpdateQuestion(questionIndex, "youtube_url", e.target.value)
        }
        placeholder="https://youtu.be/..."
        className="w-full bg-slate-50 border rounded-md px-4 py-3 outline-none dark:bg-zinc-900 dark:border-zinc-900 dark:text-zinc-200 shadow-sm focus:border-blue-400 dark:focus:border-b-zinc-400 ease-in-out duration-500 transition-all"
      />

      {/* URL에서 videoId를 추출할 수 있을 때만 미리보기 플레이어를 렌더링한다. */}
      {videoId && (
        <div className="mt-4 space-y-3">
          <div className="w-full aspect-video rounded-md overflow-hidden shadow-sm border border-slate-200 dark:border-zinc-600 relative bg-black">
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
                // player 객체는 현재 시간 동기화 버튼에서 재사용한다.
                onPreviewPlayerReady(e.target);

                // 영상 길이를 시간 입력의 최대값으로 사용한다.
                onVideoDurationChange(Math.floor(e.target.getDuration() || 0));
              }}
              onStateChange={(e) => {
                const duration = Math.floor(e.target.getDuration() || 0);

                if (duration > 0) {
                  onVideoDurationChange(duration);
                }
              }}
              className="absolute inset-0 w-full h-full"
              iframeClassName="w-full h-full"
            />
          </div>

          <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium px-1">
            動画を再生し、設定したい位置で下のボタンを押してください。
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 mt-4">
        {/* 시작 시간: 종료 시간보다 뒤로 가면 종료 시간도 자동 보정한다. */}
        <div className="space-y-3">
          <label className="block text-xs font-medium text-slate-500 dark:text-zinc-400 pl-1">
            開始時間
          </label>

          <TimeDurationInput
            value={question.start_time ?? ""}
            maxSeconds={
              videoDuration > 0
                ? Math.min(videoDuration, QUIZ_INPUT_LIMITS.videoTimeSeconds)
                : QUIZ_INPUT_LIMITS.videoTimeSeconds
            }
            onChange={(newStartTime) => {
              onUpdateQuestion(questionIndex, "start_time", newStartTime);

              if (typeof newStartTime !== "number") return;

              const currentEndTime = getNumberValue(question.end_time);

              if (newStartTime >= currentEndTime) {
                const nextEndTime = clampToVideoDuration(newStartTime + 1);

                onUpdateQuestion(questionIndex, "end_time", nextEndTime);
              }
            }}
          />

          {question.youtube_url && (
            <button
              type="button"
              onClick={syncStartTimeFromPlayer}
              className="relative overflow-hidden w-full text-xs font-bold bg-green-800 hover:bg-green-600 text-white dark:bg-blue-900/30 dark:hover:bg-blue-900/50 dark:text-blue-400 py-2.5 rounded-md transition-all shadow-sm cursor-pointer"
            >
              <div className="pointer-events-none absolute inset-0 z-0 -translate-y-1/2 scale-100 rounded-full bg-teal-200/80 blur-lg" />
              <span className="relative z-10">今の時間を「開始」に</span>
            </button>
          )}
        </div>

        {/* 종료 시간: 시작 시간보다 작거나 같으면 최소 1초 뒤로 보정한다. */}
        <div className="space-y-3">
          <label className="block text-xs font-medium text-slate-500 dark:text-zinc-400 pl-1">
            終了時間
          </label>

          <TimeDurationInput
            value={question.end_time ?? ""}
            maxSeconds={
              videoDuration > 0
                ? Math.min(videoDuration, QUIZ_INPUT_LIMITS.videoTimeSeconds)
                : QUIZ_INPUT_LIMITS.videoTimeSeconds
            }
            onChange={(newEndTime) => {
              const currentStartTime = getNumberValue(question.start_time);

              let finalEndTime = newEndTime === "" ? "" : Number(newEndTime);

              if (
                typeof finalEndTime === "number" &&
                finalEndTime <= currentStartTime
              ) {
                finalEndTime = clampToVideoDuration(currentStartTime + 1);
              }

              onUpdateQuestion(questionIndex, "end_time", finalEndTime);
            }}
          />

          {question.youtube_url && (
            <button
              type="button"
              onClick={syncEndTimeFromPlayer}
              className="relative overflow-hidden w-full text-xs font-bold bg-red-800 hover:bg-red-600 text-white dark:bg-pink-900/30 dark:hover:bg-pink-900/50 dark:text-pink-400 py-2.5 rounded-md transition-all shadow-sm cursor-pointer"
            >
              <div className="pointer-events-none absolute inset-0 z-0 -translate-y-1/2 scale-100 rounded-full bg-amber-200/60 blur-lg" />
              <span className="relative z-10">今の時間を「終了」に</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
