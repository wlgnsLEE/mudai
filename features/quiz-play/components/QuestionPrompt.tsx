import YouTube from "react-youtube";
import Image from "next/image";
import { motion } from "motion/react";
import {
  Music,
  Pause,
  Play,
  RefreshCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { Question } from "@/types/api";
import type { YoutubePlayerEvent } from "@/features/quiz-play/types";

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

  return (
    <div className="mb-6">
      {hasYoutubeQuestion && videoId ? (
        <div
          className={`relative w-full h-72 rounded-2xl overflow-hidden bg-black ${
            !feedback
              ? ""
              : isCorrect
                ? "shadow-[0_0_12px_0px_rgba(0,140,29,1.0)]"
                : "shadow-[0_0_12px_0px_rgba(160,0,0,1.0)]"
          }`}
        >
          {/* 정답 제출 전에는 영상을 가리고, 재생 컨트롤만 보여준다. */}
          {!feedback && (
            <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black dark:from-zinc-900 flex flex-col items-center justify-center z-10 p-6">
              <motion.div
                className="text-6xl mb-4"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                {audioTimeLeft <= 0 ? (
                  <VolumeX className="w-16 h-16 text-gray-500 dark:text-zinc-600" />
                ) : isPlaying ? (
                  <Volume2 className="w-16 h-16 text-sky-400 dark:text-zinc-100" />
                ) : (
                  <VolumeX className="w-16 h-16 text-gray-300 dark:text-zinc-400" />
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
                    ? "text-sky-400 dark:text-zinc-100"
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
                className={`backdrop-blur-sm border-2 font-bold py-3 px-8 rounded-full transition-all flex items-center gap-2 shadow-lg cursor-pointer ${
                  audioTimeLeft <= 0
                    ? "border-sky-400 text-sky-300 animate-pulse bg-sky-900/40 dark:border-white dark:text-white dark:bg-white/30"
                    : isPlaying || isBuffering
                      ? "border-white text-white bg-white/30 hover:bg-white/50 dark:border-zinc-500 dark:text-zinc-300 dark:bg-zinc-500/30"
                      : "border-sky-400 text-sky-300 animate-pulse bg-sky-900/40 dark:border-white dark:text-white dark:bg-white/30"
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {audioTimeLeft <= 0 ? (
                  <>
                    <RotateCw className="w-5 h-5" />
                    もう一度聴く
                  </>
                ) : isBuffering ? (
                  <>
                    <RefreshCcw className="w-5 h-5 animate-spin" />
                    読み込み中...
                  </>
                ) : isPlaying ? (
                  <>
                    <Pause className="w-5 h-5" />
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
          className={`w-full h-72 relative rounded-2xl overflow-hidden bg-white dark:bg-zinc-900 ${
            isCorrect
              ? "shadow-[0_0_12px_0px_rgba(0,140,29,1.0)]"
              : "shadow-[0_0_12px_0px_rgba(160,0,0,1.0)]"
          }`}
          initial={{ opacity: 0, rotateY: 90 }}
          animate={{ opacity: 1, rotateY: 0 }}
          transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
        >
          {/* 답변 후 정답 이미지가 있으면 문제 이미지 대신 정답 이미지를 보여준다. */}
          <div
            className={`absolute top-3 left-3 text-white text-xs font-black px-3 py-1.5 rounded-lg z-10 shadow-md ${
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
              sizes="(max-width: 768px) 100vw, 672px"
              className="object-contain"
            />
          )}
        </motion.div>
      ) : hasImageQuestion ? (
        <motion.div
          key="question-image"
          className="w-full h-72 relative rounded-2xl overflow-hidden shadow-xl bg-white dark:bg-zinc-900"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, rotateY: -90 }}
        >
          {/* 이미지 퀴즈 문제 표시 */}
          <Image
            src={question.image_text}
            alt="問題画像"
            fill
            sizes="(max-width: 768px) 100vw, 672px"
            className="object-contain"
          />
        </motion.div>
      ) : (
        <motion.div
          className="w-full h-72 bg-sky-50 rounded-2xl flex items-center justify-center border-4 border-dashed border-sky-200 dark:bg-zinc-300 dark:border-zinc-600 shadow-inner"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.05 }}
        >
          {/* 文字だけ 퀴즈 문제 표시 */}
          <div className="text-9xl">{question.image_text}</div>
        </motion.div>
      )}
    </div>
  );
};
