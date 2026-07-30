"use client";

import { useState, Suspense, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { CustomAlert } from "@/components/custom_alert";
import Loader from "@/components/quiz_loader";
import type { Question, Quiz } from "@/types/api";

import type {
  QuizAlertOptions,
  QuizAlertType,
  YoutubeQuizPlayer,
} from "@/features/quiz-play/types";

// 각종 hook들
import { useQuizLoader } from "@/features/quiz-play/hooks/useQuizLoader";
import { useQuizTimer } from "@/features/quiz-play/hooks/useQuizTimer";
import { useYoutubeAudioTimer } from "@/features/quiz-play/hooks/useYoutubeAudioTimer";
import { useAnswerChecker } from "@/features/quiz-play/hooks/useAnswerChecker";
import { useQuizSessionControls } from "@/features/quiz-play/hooks/useQuizSessionControls";
import { useYoutubeQuestionPlayer } from "@/features/quiz-play/hooks/useYoutubeQuestionPlayer";
import { useSubmitQuizResult } from "@/features/quiz-play/hooks/useSubmitQuizResult";

// 페이지 컴포넌트들
import { EmptyQuestionsScreen } from "@/features/quiz-play/components/EmptyQuestionsScreen";
import { QuizStartScreen } from "@/features/quiz-play/components/QuizStartScreen";
import { CountdownScreen } from "@/features/quiz-play/components/CountdownScreen";
import { QuizResultScreen } from "@/features/quiz-play/components/QuizResultScreen";
import { QuizPlayHeader } from "@/features/quiz-play/components/QuizPlayHeader";
import { QuizProgressHeader } from "@/features/quiz-play/components/QuizProgressHeader";
import { QuestionPrompt } from "@/features/quiz-play/components/QuestionPrompt";
import { AnswerPanel } from "@/features/quiz-play/components/AnswerPanel";
import { GridHoles } from "@/components/grid_cell_render";

type QuizPageClientProps = {
  quizId?: string | null;
};

function QuizContent({ quizId: routeQuizId = null }: QuizPageClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const quizId = routeQuizId ?? searchParams.get("id");
  const mode = searchParams.get("mode");

  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [attemptId, setAttemptId] = useState("");
  const [userInput, setUserInput] = useState("");
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [isCorrect, setIsCorrect] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [selectedCount, setSelectedCount] = useState<number>(10);
  const [timeLimit, setTimeLimit] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [audioTimeLeft, setAudioTimeLeft] = useState<number>(0);
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [reserveQuestions, setReserveQuestions] = useState<Question[]>([]);

  const [isCheckingAnswer, setIsCheckingAnswer] = useState(false);

  // 유튜브 조종을 위한 상태들
  const [ytPlayer, setYtPlayer] = useState<YoutubeQuizPlayer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);

  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info" as QuizAlertType,
    showCancel: false,
    onConfirm: () => {},
  });

  const closeAlert = useCallback(() => {
    setAlertConfig((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const showAlert = useCallback(
    (options: QuizAlertOptions) => {
      setAlertConfig({
        isOpen: true,
        title: options.title,
        message: options.message,
        type: options.type || "info",
        showCancel: options.showCancel || false,
        onConfirm: options.onConfirm || closeAlert,
      });
    },
    [closeAlert],
  );

  const renderCustomAlert = () => (
    <CustomAlert
      isOpen={alertConfig.isOpen}
      onClose={closeAlert}
      title={alertConfig.title}
      message={alertConfig.message}
      type={alertConfig.type}
      showCancel={alertConfig.showCancel}
      onConfirm={alertConfig.onConfirm}
    />
  );

  const handleNavigateToList = useCallback(() => {
    router.push("/");
  }, [router]);

  const { ranking, isRankingLoading, rankingError } = useSubmitQuizResult({
    isFinished,
    quiz,
    mode,
    attemptId,
    score,
    totalQuestions: activeQuestions.length,
  });

  useQuizLoader({
    quizId,
    mode,
    showAlert,
    onNavigateToList: handleNavigateToList,
    setQuiz,
    setQuestions,
    setActiveQuestions,
    setReserveQuestions,
    setSelectedCount,
    setTimeLimit,
    setIsReady,
    setCountdown,
    setIsLoading,
  });

  useQuizTimer({
    countdown,
    timeLimit,
    timeLeft,
    isReady,
    isFinished,
    feedback,
    isAlertOpen: alertConfig.isOpen,
    currentIndex,
    activeQuestions,
    setCountdown,
    setTimeLeft,
    setFeedback,
    setIsCorrect,
    setCombo,
  });

  useYoutubeAudioTimer({
    activeQuestions,
    currentIndex,
    isPlaying,
    feedback,
    countdown,
    isAlertOpen: alertConfig.isOpen,
    ytPlayer,
    setAudioTimeLeft,
    setIsPlaying,
    setIsBuffering,
    setYtPlayer,
  });

  const { checkAnswer, passCurrentQuestion, goToNextQuestion } =
    useAnswerChecker({
      userInput,
      currentIndex,
      activeQuestions,
      timeLimit,
      setUserInput,
      setFeedback,
      setIsCorrect,
      setCombo,
      setScore,
      setCurrentIndex,
      setTimeLeft,
      setIsFinished,
      setIsPlaying,
      setIsCheckingAnswer,
    });

  const { handleStartQuiz, restartQuiz } = useQuizSessionControls({
    mode,
    questions,
    selectedCount,
    setActiveQuestions,
    setIsReady,
    setCountdown,
    setCurrentIndex,
    setAttemptId,
    setCombo,
    setScore,
    setIsFinished,
    setUserInput,
    setFeedback,
    setIsCorrect,
    setIsPlaying,
    setIsBuffering,
  });

  const currentQuestion = activeQuestions[currentIndex] ?? null;

  const {
    videoId,
    handleToggleAudio,
    handleYoutubeReady,
    handleYoutubeStateChange,
    handleYoutubeError,
  } = useYoutubeQuestionPlayer({
    currentQuestion,
    currentIndex,
    activeQuestions,
    reserveQuestions,
    timeLimit,
    audioTimeLeft,
    isPlaying,
    isBuffering,
    ytPlayer,
    showAlert,
    closeAlert,
    setYtPlayer,
    setIsPlaying,
    setIsBuffering,
    setAudioTimeLeft,
    setReserveQuestions,
    setActiveQuestions,
    setUserInput,
    setCurrentIndex,
    setTimeLeft,
    setIsFinished,
  });

  // 퀴즈 데이터 로징 중일 때
  if (isLoading) {
    return <Loader />;
  }

  // 로딩 실패/권한 없음/quizId 누락 등으로 alert가 열린 경우를 감지해서
  // questions.length === 0블록보다 alert를 먼저 보여줌
  if (alertConfig.isOpen) {
    return (
      <div className="min-h-screen bg-gradient-back flex items-center justify-center">
        {renderCustomAlert()}
      </div>
    );
  }

  // 퀴즈에 접근했는데, 문제가 하나도 없을 때
  if (questions.length === 0) {
    return <EmptyQuestionsScreen />;
  }

  // 퀴즈 설정 모달 출력
  if (!isReady && quiz) {
    return (
      <QuizStartScreen
        quiz={quiz}
        questions={questions}
        selectedCount={selectedCount}
        timeLimit={timeLimit}
        canReport={mode !== "quickstart"}
        showAlert={showAlert}
        onSelectedCountChange={setSelectedCount}
        onTimeLimitChange={setTimeLimit}
        onStartQuiz={handleStartQuiz}
      />
    );
  }

  // 퀴즈 시작 전, 카운트다운
  if (countdown !== null && countdown > 0) {
    return <CountdownScreen countdown={countdown} />;
  }

  // 퀴즈 종료 후, 결과 출력
  if (isFinished) {
    return (
      <QuizResultScreen
        quizId={mode !== "quickstart" ? (quiz?.id ?? null) : null}
        quizPublicId={
          mode !== "quickstart" ? (quiz?.public_id ?? null) : null
        }
        quizTitle={mode !== "quickstart" ? (quiz?.title ?? null) : null}
        score={score}
        totalQuestions={activeQuestions.length}
        showRanking={mode !== "quickstart"}
        ranking={ranking}
        isRankingLoading={isRankingLoading}
        rankingError={rankingError}
        showAlert={showAlert}
        onRestart={restartQuiz}
      />
    );
  }

  // 필요 없을 것 같아서 일단 제외시킴
  // if (!currentQuestion) {
  //   return (
  //     <div className="min-h-screen bg-gradient-back flex items-center justify-center">
  //       <Loader type="loading" message_main="問題を準備しています...." />
  //       {renderCustomAlert()}
  //     </div>
  //   );
  // }

  const progress = ((currentIndex + 1) / activeQuestions.length) * 100;
  const gridLineColor = !feedback
    ? "#b7c5d9"
    : isCorrect
      ? "#86efac"
      : "#fca5a5";

  return (
    <div
      className={`hide-site-footer min-h-screen w-full relative overflow-hidden ${
        !feedback ? "bg-back" : isCorrect ? "bg-green-100" : "bg-red-100"
      }`}
    >
      <div
        className="bg-grid-fade"
        style={
          {
            "--grid-line-color": gridLineColor,
          } as React.CSSProperties
        }
      />

      <GridHoles
        grid_color={`${!feedback ? "bg-back" : isCorrect ? "bg-green-100" : "bg-red-100"}`}
      />

      <div className="min-h-screen flex flex-col items-center justify-center p-4 relative z-10 w-full">
        <QuizPlayHeader
          combo={combo}
          onBackClick={() => {
            showAlert({
              title: "クイズの中断",
              message: "クイズを中断して一覧に戻りますか？",
              type: "info",
              showCancel: true,
              onConfirm: () => {
                closeAlert();
                router.push("/");
              },
            });
          }}
        />

        <motion.div
          className="max-w-2xl w-full bg-white dark:bg-zinc-700 rounded-md shadow-lg overflow-hidden border border-slate-100 dark:border-zinc-600"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          layout
        >
          <QuizProgressHeader
            progress={progress}
            currentIndex={currentIndex}
            totalQuestions={activeQuestions.length}
            score={score}
            timeLimit={timeLimit}
            timeLeft={timeLeft}
          />

          <div className="px-4 pb-8">
            <QuestionPrompt
              question={currentQuestion}
              videoId={videoId}
              feedback={feedback}
              isCorrect={isCorrect}
              audioTimeLeft={audioTimeLeft}
              isPlaying={isPlaying}
              isBuffering={isBuffering}
              onToggleAudio={handleToggleAudio}
              onYoutubeReady={handleYoutubeReady}
              onYoutubeStateChange={handleYoutubeStateChange}
              onYoutubeError={handleYoutubeError}
            />

            <AnswerPanel
              question={currentQuestion}
              userInput={userInput}
              feedback={feedback}
              isCorrect={isCorrect}
              isCheckingAnswer={isCheckingAnswer}
              isLastQuestion={currentIndex + 1 >= activeQuestions.length}
              onUserInputChange={setUserInput}
              onSubmitAnswer={checkAnswer}
              onPassQuestion={passCurrentQuestion}
              onNextQuestion={goToNextQuestion}
            />
          </div>
        </motion.div>
      </div>
      {renderCustomAlert()}
    </div>
  );
}

export default function QuizPageClient({ quizId = null }: QuizPageClientProps) {
  return (
    <Suspense>
      <QuizContent quizId={quizId} />
    </Suspense>
  );
}
