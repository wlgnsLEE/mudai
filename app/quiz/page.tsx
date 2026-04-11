"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { motion, AnimatePresence } from "motion/react";
import {
  Home,
  Play,
  RotateCcw,
  Award,
  Flame,
  Clock,
  Music,
  Volume2,
  VolumeX,
  CheckCircle,
  XCircle,
  ArrowRight,
  Trophy,
  Target,
  Zap,
  ListMusic,
  Lightbulb,
} from "lucide-react";

// 문제 데이터의 형태 정의
type Question = {
  id: number;
  answer: string;
  alt_answers: string;
  image_text: string;
  hint: string;
  youtube_url: string;
  start_time: number;
  end_time: number;
};

function QuizContent() {
  const searchParams = useSearchParams();
  const quizId = searchParams.get("id");
  const mode = searchParams.get("mode");
  const router = useRouter();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0); // 🚀 결과창 출력을 위한 최고 콤보 기록!
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [isFinished, setIsFinished] = useState(false);

  const [quiz, setQuiz] = useState<any>(null);
  const [isReady, setIsReady] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [selectedCount, setSelectedCount] = useState<number>(0);
  const [timeLimit, setTimeLimit] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [audioTimeLeft, setAudioTimeLeft] = useState<number>(0);
  const [replayTrigger, setReplayTrigger] = useState<number>(0);
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);

  // 🚀 1. 진짜 DB & 세션스토리지 로딩 로직 (완벽 유지)
  useEffect(() => {
    const fetchQuestions = async () => {
      if (mode === "quickstart") {
        const storedQuiz = sessionStorage.getItem("quickStartQuiz");
        const storedQuestions = sessionStorage.getItem("quickStartQuestions");

        if (storedQuiz && storedQuestions) {
          const parsedQuiz = JSON.parse(storedQuiz);
          const parsedQuestions = JSON.parse(storedQuestions);

          setQuiz(parsedQuiz);
          setQuestions(parsedQuestions);

          const shuffledQuestions = [...parsedQuestions].sort(
            () => 0.5 - Math.random(),
          );

          setActiveQuestions(shuffledQuestions);
          setTimeLimit(parsedQuiz.timeLimit || 0);
          setSelectedCount(shuffledQuestions.length);
          setIsReady(true);
          setCountdown(3);
        } else {
          alert("クイックスタートのデータが見つかりません。");
        }
        setIsLoading(false);
        return;
      }

      if (!quizId) {
        setIsLoading(false);
        return;
      }

      const { data: quizData } = await supabase
        .from("quizzes")
        .select("*")
        .eq("id", quizId)
        .single();
      if (quizData) setQuiz(quizData);

      const { data, error } = await supabase
        .from("questions")
        .select("*")
        .eq("quiz_id", quizId)
        .order("id", { ascending: true });

      if (error) {
        console.error("문제 로딩 에러:", error);
      } else if (data) {
        setQuestions(data);
        setSelectedCount(data.length);
      }
      setIsLoading(false);
    };

    fetchQuestions();
  }, [quizId, mode]);

  // 🚀 2. 3,2,1 카운트다운 타이머
  useEffect(() => {
    if (countdown === null || countdown <= 0) {
      if (countdown === 0) {
        setCountdown(null);
        setTimeLeft(timeLimit);
      }
      return;
    }
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, timeLimit]);

  // 🚀 3. 문제 풀이 제한 시간(timeLeft) 로직
  useEffect(() => {
    if (
      !isReady ||
      isFinished ||
      timeLimit === 0 ||
      feedback !== "" ||
      countdown !== null
    )
      return;

    if (timeLeft < 0) {
      setFeedback(
        `時間切れ！正解は「${activeQuestions[currentIndex].answer}」⏳`,
      );
      setCombo(0);
      return;
    }

    const timerId = setInterval(() => {
      setTimeLeft((prev) => prev - 0.1);
    }, 100);

    return () => clearInterval(timerId);
  }, [
    isReady,
    isFinished,
    timeLimit,
    feedback,
    timeLeft,
    currentIndex,
    activeQuestions,
  ]);

  // 🚀 4. 유튜브 오디오 재생 시간(audioTimeLeft) 로직
  useEffect(() => {
    if (!isReady || isFinished || feedback !== "" || countdown !== null) return;
    if (activeQuestions.length === 0) return;

    const currentQ = activeQuestions[currentIndex];
    const duration = currentQ.end_time
      ? currentQ.end_time - currentQ.start_time
      : 3;

    setAudioTimeLeft(duration);

    let timerId: NodeJS.Timeout;

    const delayTimer = setTimeout(() => {
      timerId = setInterval(() => {
        setAudioTimeLeft((prev) => {
          if (prev <= 0.1) {
            clearInterval(timerId);
            return 0;
          }
          return prev - 0.1;
        });
      }, 100);
    }, 1000);

    return () => {
      clearTimeout(delayTimer);
      if (timerId) clearInterval(timerId);
    };
  }, [
    isReady,
    isFinished,
    feedback,
    countdown,
    currentIndex,
    replayTrigger,
    activeQuestions,
  ]);

  const normalizeAnswer = (str: string) => {
    if (!str) return "";
    const katakanaStr = str.replace(/[\u3041-\u3096]/g, (match) =>
      String.fromCharCode(match.charCodeAt(0) + 0x60),
    );
    return katakanaStr.toLowerCase().trim();
  };

  const goToNextQuestion = () => {
    setFeedback("");
    setUserInput("");

    if (currentIndex + 1 < activeQuestions.length) {
      setCurrentIndex(currentIndex + 1);
      setTimeLeft(timeLimit);
    } else {
      setIsFinished(true);
    }
  };

  const checkAnswer = () => {
    if (!userInput) return;

    const currentQuestion = activeQuestions[currentIndex];
    const normalizedInput = normalizeAnswer(userInput);
    const normalizedMainAnswer = normalizeAnswer(currentQuestion.answer);

    const altAnswersArray = currentQuestion.alt_answers
      ? currentQuestion.alt_answers.split(",").map((a) => normalizeAnswer(a))
      : [];

    if (
      normalizedInput === normalizedMainAnswer ||
      altAnswersArray.includes(normalizedInput)
    ) {
      setFeedback("正解！🎉");
      const newCombo = combo + 1;
      setCombo(newCombo);
      setMaxCombo(Math.max(maxCombo, newCombo)); // 💡 콤보 갱신!
      setScore(score + 1);
    } else {
      setFeedback(`残念！正解は「${currentQuestion.answer}」🥲`);
      setCombo(0);
    }
  };

  const handleStartQuiz = () => {
    const shuffled = [...questions].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, selectedCount);

    setActiveQuestions(selected);
    setIsReady(true);
    setCountdown(3); // 시작 시 카운트다운 3초
  };

  const restartQuiz = () => {
    setIsReady(false);
    setCurrentIndex(0);
    setCombo(0);
    setMaxCombo(0);
    setScore(0);
    setIsFinished(false);
    setUserInput("");
    setFeedback("");
  };

  // ================= UI 랜더링 영역 =================

  // 1. 로딩 화면
  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 flex items-center justify-center font-sans">
        <motion.div
          className="text-white text-xl font-bold flex flex-col items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            className="inline-block w-16 h-16 border-4 border-white/30 border-t-white rounded-full mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          <p>問題を読み込んでいます....</p>
        </motion.div>
      </div>
    );
  }

  // 2. 문제 없음 화면
  if (questions.length === 0) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 flex items-center justify-center p-4 font-sans">
        <motion.div
          className="bg-white/95 backdrop-blur-xl p-10 rounded-3xl shadow-2xl text-center max-w-md w-full"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <div className="text-6xl mb-4">🥲</div>
          <h2 className="text-2xl font-black text-gray-800 mb-6">
            まだ問題がありません
          </h2>
          <Link
            href="/list"
            className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3 px-8 rounded-full shadow-lg hover:shadow-xl transition-all"
          >
            一覧に戻る
          </Link>
        </motion.div>
      </div>
    );
  }

  // 3. 대기실 화면 (isReady = false)
  if (!isReady && quiz) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 relative overflow-hidden font-sans">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            className="absolute top-20 right-20 w-96 h-96 bg-white/10 rounded-full blur-3xl"
            animate={{ x: [0, -100, 0], y: [0, 100, 0] }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>

        <div className="min-h-screen flex items-center justify-center p-4 relative z-10">
          <motion.div
            className="bg-white/95 backdrop-blur-xl max-w-lg w-full p-10 rounded-3xl shadow-2xl border border-white/50"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
          >
            <div className="text-center mb-8">
              <motion.div
                className="inline-block bg-gradient-to-br from-purple-500 to-pink-500 p-4 rounded-3xl mb-4"
                whileHover={{ scale: 1.1, rotate: 5 }}
              >
                <Target className="w-12 h-12 text-white" />
              </motion.div>
              <h1 className="text-3xl font-black text-gray-800 mb-2">
                {quiz.title}
              </h1>
              {quiz.description && (
                <p className="text-gray-600 bg-purple-50 p-4 rounded-2xl border border-purple-100 font-medium">
                  {quiz.description}
                </p>
              )}
            </div>

            <div className="space-y-6">
              {/* Question Count */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <ListMusic className="w-4 h-4" />
                  出題数
                </label>
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-2xl border-2 border-purple-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl font-black text-purple-600">
                      {selectedCount}
                    </span>
                    <span className="text-sm text-gray-500 font-medium">
                      / {questions.length} 問
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max={questions.length}
                    value={selectedCount}
                    onChange={(e) => setSelectedCount(Number(e.target.value))}
                    className="w-full accent-purple-500"
                  />
                </div>
              </div>

              {/* Time Limit */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  制限時間（1問あたり）
                </label>
                <select
                  value={timeLimit}
                  onChange={(e) => setTimeLimit(Number(e.target.value))}
                  className="w-full bg-gray-50 border-2 border-gray-200 focus:border-purple-400 rounded-2xl px-5 py-4 outline-none font-bold text-gray-700 cursor-pointer"
                >
                  <option value={0}>制限なし</option>
                  <option value={5}>5秒</option>
                  <option value={10}>10秒</option>
                  <option value={30}>30秒</option>
                </select>
              </div>

              {/* Start Button */}
              <motion.button
                onClick={handleStartQuiz}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-black text-xl py-5 rounded-2xl shadow-2xl flex items-center justify-center gap-3"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Play className="w-6 h-6" />
                クイズスタート！
              </motion.button>

              <Link
                href="/list"
                className="block text-center mt-4 text-sm font-bold text-gray-400 hover:text-gray-600"
              >
                ← キャンセルして戻る
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // 4. 카운트다운 화면
  if (countdown !== null && countdown > 0) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 flex items-center justify-center relative overflow-hidden font-sans">
        {/* Pulsing background circles */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          <div className="w-96 h-96 bg-white/20 rounded-full" />
        </motion.div>

        <motion.div
          className="text-white relative z-10"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.5, opacity: 0 }}
          key={countdown}
        >
          <div className="text-[200px] font-black drop-shadow-2xl">
            {countdown}
          </div>
        </motion.div>
      </div>
    );
  }

  // 5. 결과 화면 (isFinished)
  if (isFinished) {
    const percentage = Math.round((score / activeQuestions.length) * 100);
    const isPerfect = score === activeQuestions.length;

    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 relative overflow-hidden font-sans">
        {/* 퍼펙트 시 애니메이션 */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {isPerfect && (
            <>
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute text-4xl"
                  initial={{
                    y: -100,
                    x:
                      Math.random() *
                      (typeof window !== "undefined"
                        ? window.innerWidth
                        : 1000),
                    opacity: 0,
                  }}
                  animate={{
                    y:
                      (typeof window !== "undefined"
                        ? window.innerHeight
                        : 800) + 100,
                    opacity: [0, 1, 1, 0],
                  }}
                  transition={{
                    duration: 3 + Math.random() * 2,
                    repeat: Infinity,
                    delay: Math.random() * 2,
                  }}
                >
                  🎉
                </motion.div>
              ))}
            </>
          )}
        </div>

        <div className="min-h-screen flex items-center justify-center p-4 relative z-10">
          <motion.div
            className="max-w-lg w-full bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-10 text-center border border-white/50"
            initial={{ scale: 0.8, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: "spring", duration: 0.6 }}
          >
            <motion.div
              className="inline-block mb-6"
              animate={{ rotate: [0, -10, 10, -10, 0] }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <div className="text-8xl mb-2">
                {isPerfect
                  ? "🏆"
                  : percentage >= 70
                    ? "🎉"
                    : percentage >= 40
                      ? "👍"
                      : "💪"}
              </div>
            </motion.div>

            <h2 className="text-4xl font-black text-gray-800 mb-2">
              {isPerfect ? "パーフェクト！" : "クイズ終了！"}
            </h2>
            <p className="text-gray-600 mb-8 font-medium">
              {isPerfect
                ? "素晴らしい！全問正解です！"
                : percentage >= 70
                  ? "よくできました！"
                  : percentage >= 40
                    ? "お疲れ様でした！"
                    : "もう一度チャレンジ！"}
            </p>

            {/* Score Display */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-8 mb-6 border-2 border-purple-200">
              <p className="text-sm text-purple-600 font-bold mb-3">
                あなたのスコア
              </p>
              <div className="flex items-end justify-center gap-2 mb-4">
                <motion.div
                  className="text-7xl font-black text-purple-600"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.2 }}
                >
                  {score}
                </motion.div>
                <div className="text-3xl text-purple-300 font-bold pb-2">
                  / {activeQuestions.length}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="bg-white rounded-full h-4 overflow-hidden mb-4 shadow-inner">
                <motion.div
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-white rounded-xl p-3 shadow-sm">
                  <p className="text-gray-500 font-bold mb-1">正解率</p>
                  <p className="text-2xl font-black text-gray-800">
                    {percentage}%
                  </p>
                </div>
                <div className="bg-white rounded-xl p-3 shadow-sm">
                  <div className="flex items-center justify-center gap-1 text-gray-500 font-bold mb-1">
                    <Flame className="w-4 h-4 text-orange-500" />
                    <span>最大コンボ</span>
                  </div>
                  <p className="text-2xl font-black text-orange-500">
                    {maxCombo}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <motion.button
                onClick={restartQuiz}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-4 rounded-2xl shadow-lg flex items-center justify-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <RotateCcw className="w-5 h-5" />
                もう一度プレイ
              </motion.button>
              <Link
                href="/list"
                className="block w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2"
              >
                <Home className="w-5 h-5" />
                他のクイズを探す
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // 6. 플레이 화면
  const currentQuestion = activeQuestions[currentIndex];
  const progress = ((currentIndex + 1) / activeQuestions.length) * 100;

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 relative overflow-hidden font-sans">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-40 left-20 w-80 h-80 bg-white/10 rounded-full blur-3xl"
          animate={{ x: [0, 100, 0], y: [0, -80, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div className="min-h-screen flex flex-col items-center justify-center p-4 relative z-10 w-full">
        {/* Top Header (Back & Combo) */}
        <motion.div
          className="w-full max-w-2xl flex justify-between items-center mb-6"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <Link
            href="/list"
            className="flex items-center gap-2 bg-white/20 backdrop-blur-lg px-4 py-2 rounded-full text-white font-bold hover:bg-white/30 transition-all shadow-sm"
          >
            <Home className="w-4 h-4" />
            <span className="hidden sm:inline">戻る</span>
          </Link>

          {combo > 0 && (
            <motion.div
              className="flex items-center gap-2 bg-gradient-to-r from-orange-400 to-red-500 px-5 py-2 rounded-full shadow-lg"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              key={combo}
            >
              <Flame className="w-5 h-5 text-white" />
              <span className="text-white font-black">{combo} COMBO!</span>
            </motion.div>
          )}
        </motion.div>

        {/* Main Quiz Card */}
        <motion.div
          className="max-w-2xl w-full bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/50"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          layout
        >
          {/* Top Progress Bar */}
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2">
            <motion.div
              className="bg-white h-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          <div className="p-8">
            {/* Question Header (Q Number & Score) */}
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-purple-500 to-pink-500 text-white px-4 py-2 rounded-full font-black shadow-md">
                  Q{currentIndex + 1}
                </div>
                <span className="text-gray-400 text-sm font-bold">
                  {currentIndex + 1} / {activeQuestions.length}
                </span>
              </div>

              <div className="text-gray-500 font-bold text-sm flex items-center gap-2">
                <Award className="w-4 h-4" />
                {score} 正解
              </div>
            </div>

            {/* Timer Bar */}
            {timeLimit > 0 && (
              <motion.div
                className="mb-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <Clock className="w-5 h-5 text-gray-400" />
                  <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden shadow-inner">
                    <motion.div
                      className={`h-full rounded-full transition-all duration-100 ease-linear ${
                        timeLeft <= 3
                          ? "bg-gradient-to-r from-red-500 to-orange-500"
                          : "bg-gradient-to-r from-blue-500 to-cyan-500"
                      }`}
                      style={{
                        width: `${(Math.max(0, timeLeft) / timeLimit) * 100}%`,
                      }}
                    />
                  </div>
                  <motion.div
                    className={`font-black text-xl w-12 text-right ${
                      timeLeft <= 3 ? "text-red-500" : "text-blue-500"
                    }`}
                    animate={timeLeft <= 3 ? { scale: [1, 1.2, 1] } : {}}
                    transition={{ duration: 0.5, repeat: Infinity }}
                  >
                    {Math.ceil(timeLeft)}
                  </motion.div>
                </div>
              </motion.div>
            )}

            {/* 🚀 Question Content (YouTube / Image / Text) */}
            <div className="mb-6">
              {currentQuestion.youtube_url ? (
                <div className="relative w-full h-72 rounded-2xl overflow-hidden bg-black shadow-xl">
                  {/* 정답 전에는 가짜 UI 오버레이! */}
                  {!feedback && (
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black flex flex-col items-center justify-center z-10 p-6">
                      <motion.div
                        className="text-6xl mb-4"
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      >
                        {audioTimeLeft <= 0 ? (
                          <VolumeX className="w-16 h-16 text-gray-400" />
                        ) : (
                          <Volume2 className="w-16 h-16 text-white" />
                        )}
                      </motion.div>
                      <p className="text-white font-bold text-lg mb-2">
                        {audioTimeLeft > 0 ? "再生中..." : "再生終了"}
                      </p>
                      <div className="flex items-center gap-2 text-cyan-400 text-sm mb-4 font-bold">
                        <Music className="w-4 h-4" />
                        <span>残り: {Math.ceil(audioTimeLeft)}秒</span>
                      </div>
                      <motion.button
                        onClick={() => setReplayTrigger((prev) => prev + 1)}
                        className="bg-white/10 backdrop-blur-sm hover:bg-white/20 border border-white/30 text-white font-bold py-3 px-6 rounded-full transition-all flex items-center gap-2 shadow-lg"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <RotateCcw className="w-4 h-4" />
                        もう一度聴く
                      </motion.button>
                    </div>
                  )}
                  {/* 실제 유튜브 플레이어 iframe (정답 맞히면 나타남) */}
                  <iframe
                    key={`${currentQuestion.id}-${replayTrigger}`}
                    width="100%"
                    height="100%"
                    src={`https://www.youtube.com/embed/${
                      currentQuestion.youtube_url.match(
                        /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^"&?\/\s]{11})/,
                      )?.[1]
                    }?start=${currentQuestion.start_time || 0}${
                      !feedback && currentQuestion.end_time
                        ? `&end=${currentQuestion.end_time}`
                        : ""
                    }&autoplay=1`}
                    title="YouTube video player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className={`w-full h-full ${
                      !feedback
                        ? "opacity-0 pointer-events-none"
                        : "opacity-100 transition-opacity duration-500"
                    }`}
                  />
                </div>
              ) : currentQuestion.image_text.startsWith("http") ? (
                <motion.div
                  className="w-full h-72 relative rounded-2xl overflow-hidden shadow-xl bg-white border-2 border-purple-100"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={currentQuestion.image_text}
                    alt="問題画像"
                    className="object-contain w-full h-full"
                  />
                </motion.div>
              ) : (
                <motion.div
                  className="w-full h-72 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl flex items-center justify-center border-4 border-dashed border-purple-200 shadow-inner"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.05 }}
                >
                  <div className="text-9xl">{currentQuestion.image_text}</div>
                </motion.div>
              )}
            </div>

            {/* Feedback Alert */}
            <AnimatePresence mode="wait">
              {feedback && (
                <motion.div
                  className={`mb-4 p-4 rounded-2xl font-bold text-center flex items-center justify-center gap-3 ${
                    feedback.includes("正解")
                      ? "bg-green-50 text-green-600 border-2 border-green-200"
                      : "bg-red-50 text-red-600 border-2 border-red-200"
                  }`}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                >
                  {feedback.includes("正解") ? (
                    <CheckCircle className="w-6 h-6" />
                  ) : (
                    <XCircle className="w-6 h-6" />
                  )}
                  <span className="text-lg">{feedback}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* User Input */}
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !feedback && checkAnswer()}
              disabled={feedback !== ""}
              placeholder="答えを入力してね"
              className="w-full bg-gray-50 border-2 border-gray-200 focus:border-purple-400 focus:bg-white rounded-2xl px-6 py-5 mb-4 outline-none transition-all text-center text-xl font-bold text-gray-700 placeholder-gray-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            />

            {/* Hint Display */}
            {currentQuestion.hint && (
              <div className="mb-4 flex items-center justify-center gap-2 text-sm text-gray-500 font-bold">
                <Lightbulb className="w-4 h-4 text-yellow-500" />
                <span>ヒント: {currentQuestion.hint}</span>
              </div>
            )}

            {/* Action Buttons */}
            {feedback !== "" ? (
              <motion.button
                onClick={goToNextQuestion}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-black text-lg py-5 rounded-2xl shadow-xl flex items-center justify-center gap-3"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {currentIndex + 1 < activeQuestions.length ? (
                  <>
                    次の問題へ
                    <ArrowRight className="w-6 h-6" />
                  </>
                ) : (
                  <>
                    結果を見る
                    <Trophy className="w-6 h-6" />
                  </>
                )}
              </motion.button>
            ) : (
              <motion.button
                onClick={checkAnswer}
                disabled={!userInput}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-black text-lg py-5 rounded-2xl shadow-xl flex items-center justify-center gap-3 disabled:cursor-not-allowed"
                whileHover={{ scale: userInput ? 1.02 : 1 }}
                whileTap={{ scale: userInput ? 0.98 : 1 }}
              >
                <Zap className="w-6 h-6" />
                解答する
              </motion.button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// 메인 페이지 (Suspense 필수)
export default function QuizPage() {
  return (
    <main className="w-full">
      <Suspense
        fallback={
          <div className="min-h-screen bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 flex items-center justify-center text-white font-bold text-xl">
            Loading...
          </div>
        }
      >
        <QuizContent />
      </Suspense>
    </main>
  );
}
