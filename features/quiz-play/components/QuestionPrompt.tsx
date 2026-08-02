import YouTube from "react-youtube";
import Image from "next/image";
import { useState, type SyntheticEvent } from "react";
import { motion } from "motion/react";
import {
  Music,
  Pause,
  Play,
  RefreshCcw,
  RotateCw,
  Volume,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { Question } from "@/types/api";
import type { YoutubePlayerEvent } from "@/features/quiz-play/types";
import { AnswerFeedbackToast } from "./AnswerFeedbackToast";

type QuestionPromptProps = {
  question: Question;
  videoId?: string;
  feedback: string;
  isCorrect: boolean;

  audioTimeLeft: number;
  isPlaying: boolean;
  isBuffering: boolean;

  onToggleAudio: () => void;
  onYoutubeReady: (event: YoutubePlayerEvent) => void;
  onYoutubeStateChange: (event: YoutubePlayerEvent) => void;
  onYoutubeError: (event: YoutubePlayerEvent) => void;
};

export const QuestionPrompt = ({
  question,
  videoId,
  feedback,
  isCorrect,
  audioTimeLeft,
  isPlaying,
  isBuffering,
  onToggleAudio,
  onYoutubeReady,
  onYoutubeStateChange,
  onYoutubeError,
}: QuestionPromptProps) => {
  const hasYoutubeQuestion = Boolean(question.youtube_url && videoId);
  const shouldShowAnswerImage =
    feedback !== "" && Boolean(question.answer_image);
  const hasImageQuestion = question.image_text.startsWith("http");
  const displayedImageUrl = shouldShowAnswerImage
    ? question.answer_image
    : hasImageQuestion
      ? question.image_text
      : null;
  const [loadedImageRatio, setLoadedImageRatio] = useState<{
    url: string;
    ratio: number;
  } | null>(null);
  const imageAspectRatio =
    loadedImageRatio?.url === displayedImageUrl
      ? loadedImageRatio.ratio
      : 20 / 9;

  const handleImageLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    if (!displayedImageUrl) return;

    const { naturalWidth, naturalHeight } = event.currentTarget;
    if (naturalWidth === 0 || naturalHeight === 0) return;

    setLoadedImageRatio({
      url: displayedImageUrl,
      ratio: naturalWidth / naturalHeight,
    });
  };

  return (
    <div className="relative mb-12">
      {hasYoutubeQuestion && videoId ? (
        <div className="relative w-full h-72 rounded-md overflow-hidden bg-black">
          {/* 정답 제출 전에는 영상을 가리고, 재생 컨트롤만 보여준다. */}
          {!feedback && (
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900 to-black dark:from-zinc-900 flex flex-col items-center justify-center z-10 p-6">
              <motion.div
                className="text-6xl mb-4"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                {audioTimeLeft <= 0 ? (
                  <VolumeX className="w-16 h-16 text-gray-500 dark:text-zinc-600" />
                ) : isPlaying ? (
                  <Volume2 className="w-16 h-16 text-blue-400 dark:text-zinc-100" />
                ) : (
                  <Volume className="w-16 h-16 text-gray-300 dark:text-zinc-400" />
                )}
              </motion.div>

              <p className="text-white font-bold text-lg mb-2">
                {audioTimeLeft <= 0
                  ? "再生終了"
                  : isPlaying
                    ? "再生中..."
                    : "待機中"}
              </p>

              <div
                className={`flex items-center gap-2 ${
                  isPlaying
                    ? "text-blue-400 dark:text-zinc-100"
                    : "text-zinc-400"
                } text-sm mb-6`}
              >
                <Music className="w-4 h-4" />
                <span>残り : {Math.ceil(audioTimeLeft)}秒</span>
              </div>

              <motion.button
                type="button"
                onClick={onToggleAudio}
                disabled={isBuffering}
                className={`border-2 font-bold py-3 px-8 rounded-lg transition-all flex items-center gap-2 shadow-lg backdrop-blur-2xl cursor-pointer ${
                  audioTimeLeft <= 0
                    ? "border-blue-400 text-blue-300 animate-pulse bg-blue-900/50 dark:border-white dark:text-white dark:bg-white/30"
                    : isPlaying || isBuffering
                      ? "border-white text-white bg-white/30 hover:bg-white/50 dark:border-zinc-500 dark:text-zinc-300 dark:bg-zinc-500/30"
                      : "border-blue-400 text-blue-300 animate-pulse bg-blue-900/50 dark:border-white dark:text-white dark:bg-white/30"
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {audioTimeLeft <= 0 ? (
                  <>
                    <RotateCw className="w-5 h-5" />
                    もう一度再生する
                  </>
                ) : isBuffering ? (
                  <>
                    <RefreshCcw className="w-5 h-5 animate-spin" />
                    読み込み中...
                  </>
                ) : isPlaying ? (
                  <>
                    <Pause className="w-5 h-5 fill-current" />
                    一時停止
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 fill-current" />
                    再生する
                  </>
                )}
              </motion.button>
            </div>
          )}

          {/* react-youtube player: 실제 player 제어 로직은 부모 page에서 관리한다. */}
          <YouTube
            key={question.id}
            videoId={videoId}
            opts={{
              playerVars: {
                start: question.start_time || 0,
                autoplay: 1,
                controls: 0,
                disablekb: 1,
                rel: 0,
                playsinline: 1,
              },
            }}
            onReady={onYoutubeReady}
            onStateChange={onYoutubeStateChange}
            onError={onYoutubeError}
            className={`absolute inset-0 w-full h-full ${
              !feedback
                ? "opacity-0 pointer-events-none"
                : "opacity-100 transition-opacity duration-500"
            }`}
            iframeClassName="w-full h-full"
          />
        </div>
      ) : shouldShowAnswerImage ? (
        <motion.div
          key="answer-image"
          className="relative min-h-72 w-full overflow-hidden rounded-md bg-slate-50 dark:bg-zinc-900"
          style={{
            aspectRatio: imageAspectRatio,
            maxHeight: "min(65dvh, 640px)",
          }}
          layout
          initial={{ opacity: 0, rotateY: 90 }}
          animate={{ opacity: 1, rotateY: 0 }}
          transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
        >
          {/* 답변 후 정답 이미지가 있으면 문제 이미지 대신 정답 이미지를 보여준다. */}
          <div
            className={`absolute top-2 left-2 text-white text-sm font-medium px-2.5 py-1 rounded-md z-10 shadow-md ${
              isCorrect
                ? "bg-green-500 dark:bg-green-800"
                : "bg-red-500 dark:bg-red-800"
            }`}
          >
            正解画像
          </div>

          {question.answer_image && (
            <Image
              src={question.answer_image}
              alt="正解画像"
              fill
              quality={95}
              sizes="(max-width: 768px) calc(100vw - 64px), 640px"
              className="object-contain"
              onLoad={handleImageLoad}
            />
          )}
        </motion.div>
      ) : hasImageQuestion ? (
        <motion.div
          key="question-image"
          className="relative min-h-72 w-full overflow-hidden rounded-md bg-slate-100 shadow-md dark:bg-zinc-900"
          style={{
            aspectRatio: imageAspectRatio,
            maxHeight: "min(65dvh, 640px)",
          }}
          layout
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, rotateY: -90 }}
        >
          {/* 이미지 퀴즈 문제 표시 */}
          <Image
            src={question.image_text}
            alt="問題画像"
            fill
            quality={95}
            sizes="(max-width: 768px) calc(100vw - 64px), 640px"
            className="object-contain"
            onLoad={handleImageLoad}
          />
        </motion.div>
      ) : (
        <motion.div
          className="w-full min-h-72 max-h-108 px-4 py-2 overflow-y-auto bg-sky-50 rounded-md flex items-start justify-center dark:bg-zinc-300 dark:border-zinc-600 shadow-inner"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.0 }}
        >
          {/* 文字だけ 퀴즈 문제 표시 */}
          <div className="w-full my-auto text-center whitespace-pre-wrap break-words text-xl sm:text-2xl font-medium">
            {question.image_text}
          </div>
        </motion.div>
      )}
      <AnswerFeedbackToast feedback={feedback} isCorrect={isCorrect} />
    </div>
  );
};
