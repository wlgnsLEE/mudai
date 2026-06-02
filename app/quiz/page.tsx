"use client";

import React, { useState, useEffect, Suspense, useRef } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import YouTube from "react-youtube"; //  유튜브 조종용 공식 패키지!
import {
  Home,
  Play,
  Pause,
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
  ArrowLeft,
  Check,
  ArrowRightFromLine,
  CornerDownRight,
  RefreshCcw,
  Meh,
  Wand,
  Wand2,
  WandSparkles,
  RotateCw,
  RefreshCw,
} from "lucide-react";
import { CustomAlert } from "@/components/custom_alert";
import Loader from "@/components/dots_loader";
import { supabase } from "@/lib/supabase";

type Question = {
  id: number;
  answer: string;
  alt_answers: string;
  image_text: string;
  hint: string;
  youtube_url: string;
  start_time: number;
  end_time: number;
  answer_image?: string;
};

function QuizContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const quizId = searchParams.get("id");
  const mode = searchParams.get("mode");

  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [isCorrect, setIsCorrect] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const [quiz, setQuiz] = useState<any>(null);
  const [isReady, setIsReady] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [selectedCount, setSelectedCount] = useState<number>(0);
  const [timeLimit, setTimeLimit] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [audioTimeLeft, setAudioTimeLeft] = useState<number>(0);
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [reserveQuestions, setReserveQuestions] = useState<Question[]>([]);

  const [isCheckingAnswer, setIsCheckingAnswer] = useState(false);
  const hasRecordedPlay = useRef(false);

  // 유튜브 조종을 위한 상태들
  const [ytPlayer, setYtPlayer] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);

  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info" as "success" | "error" | "info",
    showCancel: false,
    onConfirm: () => {},
  });

  const closeAlert = () =>
    setAlertConfig((prev) => ({ ...prev, isOpen: false }));

  const showAlert = (options: {
    title: string;
    message: string;
    type?: "success" | "error" | "info";
    showCancel?: boolean;
    onConfirm?: () => void;
  }) => {
    setAlertConfig({
      isOpen: true,
      title: options.title,
      message: options.message,
      type: options.type || "info",
      showCancel: options.showCancel || false,
      onConfirm: options.onConfirm || closeAlert,
    });
  };

  // 퀴즈를 끝까지 완료했을 때 플레이 수 증가 로직
  useEffect(() => {
    // 퀴즈가 끝났고(isFinished), 데이터가 있고, 아직 카운트를 안 올렸을 때만 실행
    if (isFinished && quiz && mode !== "quickstart") {
      // hasRecordedPlay.current = true; // 한 번 실행되면 잠금 처리

      const recordPlay = async () => {
        try {
          // 1. 현재 접속 중인 유저 정보 가져오기 (비로그인이면 null)
          const {
            data: { session },
          } = await supabase.auth.getSession();
          const currentUserId = session?.user?.id;

          // 2. 현재 유저가 '작성자(quiz.user_id)' 본인이 아닐 때만 API 호출
          // (비로그인 유저는 currentUserId가 undefined이므로 당연히 통과됨)
          if (currentUserId !== quiz.user_id) {
            const BACKEND_URL =
              process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
            await fetch(`${BACKEND_URL}/api/quizzes/${quiz.id}/play`, {
              method: "POST",
            });
          }
        } catch (error) {
          console.error("プレイ回数エラー:", error);
        }
      };

      recordPlay();
    }
  }, [isFinished, quiz, mode]);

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

          const targetCount = parsedQuiz.questionCount || 10;
          const selected = shuffledQuestions.slice(0, targetCount);
          const reserve = shuffledQuestions.slice(targetCount);

          setActiveQuestions(selected);
          setReserveQuestions(reserve); // 퀵스타트 예비군 배정

          //setActiveQuestions(shuffledQuestions);
          setTimeLimit(parsedQuiz.timeLimit || 0);
          setIsReady(true);
          setCountdown(3);
        } else {
          showAlert({
            title: "エラー",
            message: "クイックスタートのデータが見つかりません。",
            type: "error",
            showCancel: false,
            onConfirm: () => router.push("/list"),
          });
        }
        setIsLoading(false);
        return;
      }

      if (!quizId) {
        setIsLoading(false);
        showAlert({
          title: "エラー",
          message: "クイズIDが見つかりません。",
          type: "error",
          onConfirm: () => router.push("/list"),
        });
        return;
      }

      try {
        const BACKEND_URL =
          process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
        const {
          data: { session },
        } = await supabase.auth.getSession();

        const headers: HeadersInit = {};

        if (session?.access_token) {
          headers.Authorization = `Bearer ${session.access_token}`;
        }

        const response = await fetch(`${BACKEND_URL}/api/quizzes/${quizId}`, {
          headers,
        });

        if (!response.ok) {
          if (response.status === 403) {
            showAlert({
              title: "アクセスできません",
              message: "このクイズは非公開です。",
              type: "error",
              onConfirm: () => router.push("/list"),
            });
            return;
          }

          if (response.status === 404) {
            showAlert({
              title: "見つかりません",
              message: "クイズが見つかりませんでした。",
              type: "error",
              onConfirm: () => router.push("/list"),
            });
            return;
          }

          throw new Error("Failed to fetch quiz");
        }

        const result = await response.json();

        if (result.status === "success") {
          const { quiz: quizData, questions: questionsData } = result;

          // 1. 퀴즈 정보 설정
          setQuiz(quizData);
          if (quizData.type === "動画" || quizData.type === "文字だけ") {
            setTimeLimit(0);
          }

          // 2. 문제 정보 설정
          setQuestions(questionsData);
          setSelectedCount(questionsData.length);
        } else {
          throw new Error(result.message);
        }
      } catch (error) {
        console.error("문제 로딩 에러:", error);
        showAlert({
          title: "エラー",
          message: "クイズを読み込めませんでした。",
          type: "error",
          onConfirm: () => router.push("/list"),
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuestions();
  }, [quizId, mode, router]);

  // 카운트다운 로직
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

  // 전체 타이머 로직
  useEffect(() => {
    if (
      !isReady ||
      isFinished ||
      timeLimit === 0 ||
      feedback !== "" ||
      countdown !== null ||
      alertConfig.isOpen
    )
      return;

    if (timeLeft < 0) {
      setFeedback(
        `時間切れ！正解は「${activeQuestions[currentIndex].answer}」⏳`,
      );
      setIsCorrect(false);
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
    alertConfig.isOpen,
  ]);

  // 문제 넘어갈 때 음악 타이머 최대치로 리셋
  useEffect(() => {
    if (activeQuestions.length > 0) {
      const currentQ = activeQuestions[currentIndex];
      const duration = currentQ.end_time
        ? currentQ.end_time - currentQ.start_time
        : 3;
      setAudioTimeLeft(duration);
      setIsPlaying(false);
      setYtPlayer(null); // 새 플레이어 맞을 준비
    }
  }, [currentIndex, activeQuestions]);

  // 음악이 '실제로' 재생 중일 때만 타이머가 깎임 (버퍼링 무시)
  useEffect(() => {
    if (
      !isPlaying ||
      feedback !== "" ||
      countdown !== null ||
      alertConfig.isOpen
    )
      return;

    const timerId = setInterval(() => {
      setAudioTimeLeft((prev) => {
        if (prev <= 0.1) {
          clearInterval(timerId);
          ytPlayer?.pauseVideo(); // 시간 다 되면 알아서 정지!
          setIsPlaying(false);
          return 0;
        }
        return prev - 0.1;
      });
    }, 100);

    return () => clearInterval(timerId);
  }, [isPlaying, feedback, countdown, ytPlayer, alertConfig.isOpen]);

  useEffect(() => {
    if (alertConfig.isOpen && isPlaying && ytPlayer) {
      ytPlayer.pauseVideo();
    }
  }, [alertConfig.isOpen, isPlaying, ytPlayer]);

  // 정답 맞히면 음악을 끝까지 이어서 들려주는 기능
  useEffect(() => {
    if (feedback !== "" && ytPlayer) {
      ytPlayer.playVideo();
    }
  }, [feedback, ytPlayer]);

  const normalizeAnswer = (str: string) => {
    if (!str) return "";
    const katakanaStr = str.replace(/[\u3041-\u3096]/g, (match) =>
      String.fromCharCode(match.charCodeAt(0) + 0x60),
    );
    return katakanaStr
      .toLowerCase()
      .trim()
      .replace(/[。.]/g, "")
      .replace(/\s+/g, "");
  };

  const goToNextQuestion = () => {
    setFeedback("");
    setIsCorrect(false);
    setUserInput("");
    setIsPlaying(false);
    if (currentIndex + 1 < activeQuestions.length) {
      setCurrentIndex(currentIndex + 1);
      setTimeLeft(timeLimit);
    } else {
      setIsFinished(true);
    }
  };

  const checkAnswer = async () => {
    if (!userInput) return;

    setIsCheckingAnswer(true);

    const currentQuestion = activeQuestions[currentIndex];
    const normalizedInput = normalizeAnswer(userInput);
    const normalizedMainAnswer = normalizeAnswer(currentQuestion.answer);

    const altAnswersArray = currentQuestion.alt_answers
      ? currentQuestion.alt_answers
          .split(/\s*[、，,]\s*/) // 일본어 콤마에도 대응 가능
          .map((a) => normalizeAnswer(a))
      : [];

    let isCorrect =
      normalizedInput === normalizedMainAnswer ||
      altAnswersArray.includes(normalizedInput);

    //  2차 검사: 한자 등이 섞여서 1차에서 틀렸다면 백엔드 번역기 찬스 사용
    if (!isCorrect) {
      try {
        // const BACKEND_URL =
        //   process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
        // const response = await fetch(`${BACKEND_URL}/api/normalize`, {
        //   method: "POST",
        //   headers: { "Content-Type": "application/json" },
        //   body: JSON.stringify({ text: userInput }),
        // });

        // const data = await response.json();

        // // 서버가 "히라가나"로 바꿔준 발음을 프론트엔드 룰("가타카나")에 맞게 한 번 더 변환
        // if (data.status === "success" && data.normalized) {
        //   const backendNormalized = normalizeAnswer(data.normalized);
        //   const backendRomaji = data.romaji
        //     ? data.romaji.toLowerCase().trim()
        //     : "";

        //   if (
        //     backendNormalized === normalizedMainAnswer ||
        //     altAnswersArray.includes(backendNormalized) ||
        //     (backendRomaji && altAnswersArray.includes(backendRomaji))
        //   ) {
        //     isCorrect = true; // 발음이 일치하면 정답 인정!
        //   }
        const BACKEND_URL =
          process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

        // 유저 입력값과 DB 정답을 동시에 서버로 보내서 둘 다 '발음'으로 변환받기
        const [inputRes, answerRes] = await Promise.all([
          fetch(`${BACKEND_URL}/api/normalize`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: userInput }),
          }),
          fetch(`${BACKEND_URL}/api/normalize`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: currentQuestion.answer }), // DB 정답도 같이 보냄!
          }),
        ]);

        const inputData = await inputRes.json();
        const answerData = await answerRes.json();

        // 두 요청이 모두 성공했을 때만 비교 진행
        if (inputData.status === "success" && answerData.status === "success") {
          // 1. 유저 입력값의 발음 데이터
          const inputKana = normalizeAnswer(inputData.normalized);
          const inputRomaji = inputData.romaji
            ? inputData.romaji.toLowerCase().trim().replace(/'/g, "")
            : "";

          // 2. 실제 정답의 발음 데이터 (한자가 섞여 있어도 가타카나로 변환됨!)
          const answerKana = normalizeAnswer(answerData.normalized);
          const answerRomaji = answerData.romaji
            ? answerData.romaji.toLowerCase().trim().replace(/'/g, "")
            : "";

          if (
            (inputKana && inputKana === answerKana) || // 히라가나/가타카나 발음 일치!
            (inputRomaji && inputRomaji === answerRomaji) || // 로마자(영어) 발음 일치!
            // (기존) 사용자가 직접 등록해둔 alt_answers에 대한 검사도 유지
            altAnswersArray.includes(inputKana) ||
            (inputRomaji && altAnswersArray.includes(inputRomaji))
          ) {
            isCorrect = true; // 세 조건 중 하나라도 맞으면 정답 인정!
          }
        }
      } catch (error) {
        console.error("error-normalize(back):", error);
      }
    }

    if (isCorrect) {
      setFeedback("正解！🎉");
      setIsCorrect(true);
      const newCombo = combo + 1;
      setCombo(newCombo);
      setMaxCombo(Math.max(maxCombo, newCombo));
      setScore(score + 1);
    } else {
      setFeedback(`残念！正解は「${currentQuestion.answer}」🥲`);
      setIsCorrect(false);
      setCombo(0);
    }

    setIsCheckingAnswer(false);
  };

  const passCurrentQuestion = async () => {
    setFeedback(`残念！正解は「${currentQuestion.answer}」🥲`);
    setIsCorrect(false);
    setCombo(0);
  };

  const handleStartQuiz = () => {
    const shuffled = [...questions].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, selectedCount);

    // 추후에 유저가 직접 만든 퀴즈(유튜브 재생 퀴즈)에도 적용시키고 싶을 시 아래 주석 참고

    // const selected = shuffled.slice(0, selectedCount); // 실전 투입
    // const reserve = shuffled.slice(selectedCount);     //  선택받지 못한 나머지는 예비군으로!

    // setActiveQuestions(selected);
    // setReserveQuestions(reserve);

    setActiveQuestions(selected);
    setIsReady(true);
    setCountdown(3);
  };

  const restartQuiz = () => {
    mode === "quickstart" ? setCountdown(3) : setIsReady(false);
    setCurrentIndex(0);
    setCombo(0);
    setMaxCombo(0);
    setScore(0);
    setIsFinished(false);
    setUserInput("");
    setFeedback("");
    setIsCorrect(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-back flex items-center justify-center">
        {/* <motion.div
          className="text-slate-700 text-xl font-bold flex flex-col items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            className="inline-block w-16 h-16 border-4 border-white/30 border-t-white rounded-full mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          <p>問題を読み込んでいます....</p>
        </motion.div> */}
        <Loader type="loading" message_main="問題を読み込んでいます...." />
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-back flex items-center justify-center p-4">
        <motion.div
          className="bg-white/95 border border-white/50 dark:bg-zinc-700 dark:border-zinc-600 backdrop-blur-xl p-12 pb-6 rounded-3xl shadow-2xl text-center max-w-md"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <div className="text-6xl mb-4">🥲</div>
          <h2 className="text-2xl font-black text-gray-800 dark:text-zinc-200 mb-8">
            まだ問題がありません
          </h2>
          <Link
            href="/list"
            className="inline-block bg-gradient-to-r from-cyan-600 to-sky-600 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700 font-bold py-3 px-10 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110"
          >
            一覧に戻る
          </Link>
        </motion.div>
      </div>
    );
  }

  if (!isReady && quiz) {
    return (
      <div className="min-h-screen w-full bg-gradient-back relative overflow-hidden">
        <motion.div
          className="relative pt-4 pl-4 z-50"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <motion.button
            onClick={() => router.push("/list")}
            className="group flex items-center gap-2 bg-white/95 backdrop-blur-md border border-white/30 text-slate-700 dark:bg-zinc-700 dark:border-zinc-600 dark:text-zinc-300 font-bold px-5 py-2.5 rounded-full transition-all hover:bg-white/30 dark:hover:bg-zinc-400 dark:hover:text-zinc-700 shadow-lg cursor-pointer overflow-hidden"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
          >
            <ArrowLeft className="w-5 h-5 block origin-center transition-transform duration-500 ease-in-out sm:group-hover:translate-x-[3.0em] group-hover:scale-160 group-hover:stroke-3" />
            <span className="hidden sm:inline block ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-y-[5em]">
              一覧に戻る
            </span>
          </motion.button>
        </motion.div>

        <div className="min-h-screen flex items-center justify-center p-4 relative z-10">
          <motion.div
            className="bg-white/95 dark:bg-zinc-700 backdrop-blur-xl max-w-lg w-full p-6 pt-4 sm:p-10 sm:pt-6 rounded-3xl shadow-2xl border border-white/50 dark:border-zinc-600"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
          >
            <div className="text-center mb-6 sm:mb-8">
              {quiz.thumbnail_url ? (
                <div className="inline w-96 h-60 dark:bg-zinc-900">
                  <img
                    src={quiz.thumbnail_url}
                    alt={quiz.title}
                    className="w-full h-full max-h-64 object-cover mb-2 shadow-lg rounded-2xl p-2"
                  />
                </div>
              ) : (
                <motion.div
                  className="inline-block bg-gradient-to-br from-sky-500 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 p-4 rounded-3xl mb-2 flex items-center justify-center text-center relative"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                >
                  <Target className="w-12 h-12 text-white dark:text-zinc-700" />
                </motion.div>
              )}
              <h1 className="text-3xl font-black text-gray-800 dark:text-zinc-100 mb-2">
                {quiz.title}
              </h1>
              {quiz.description && (
                <p className="text-gray-600 bg-sky-100/70 p-4 rounded-2xl shadow-md dark:text-zinc-200 dark:bg-zinc-800 font-medium">
                  {quiz.description}
                </p>
              )}
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-zinc-200 mb-2 flex items-center gap-2">
                  <ListMusic className="w-4 h-4" />
                  出題数
                </label>
                <div className="bg-gradient-to-r from-sky-100/70 to-sky-100/70 p-4 rounded-2xl shadow-lg dark:from-zinc-800 dark:to-zinc-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl font-black text-sky-600 dark:text-zinc-200">
                      {selectedCount}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-zinc-400 font-medium">
                      / {questions.length} 問
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max={questions.length}
                    value={selectedCount}
                    onChange={(e) => {
                      const newValue = Math.max(1, Number(e.target.value));
                      setSelectedCount(newValue);
                    }}
                    className="w-full accent-sky-400 dark:accent-zinc-300 cursor-pointer"
                  />
                </div>
              </div>
              {/* 動画 또는 文字だけ 타입이 아닐 때만 제한 시간 설정 표시 */}
              {quiz.type !== "動画" && quiz.type !== "文字だけ" && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-zinc-200 mb-2 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    制限時間（1問あたり）
                  </label>
                  <select
                    value={timeLimit}
                    onChange={(e) => setTimeLimit(Number(e.target.value))}
                    className="w-full bg-sky-100/70 shadow-lg border-2 border-transparent focus:border-sky-400 rounded-2xl px-5 py-4 outline-none font-bold text-gray-700 dark:bg-zinc-800 dark:border-transparent dark:focus:border-zinc-300 dark:text-zinc-200 cursor-pointer"
                  >
                    <option value={0}>制限なし</option>
                    <option value={5}>5秒</option>
                    <option value={10}>10秒</option>
                    <option value={30}>30秒</option>
                  </select>
                </div>
              )}

              <motion.button
                onClick={handleStartQuiz}
                className="group w-full bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-600 hover:to-blue-700 text-white dark:from-zinc-100 dark:to-zinc-400 dark:hover:from-zinc-50 dark:hover:to-zinc-300 dark:text-zinc-700 font-black text-xl py-5 rounded-2xl shadow-2xl flex items-center justify-center gap-3 overflow-hidden cursor-pointer"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Play className="w-7 h-7 block origin-center transition-transform duration-500 ease-in-out group-hover:translate-x-[4.5em] group-hover:rotate-120 group-hover:scale-140 group-hover:fill-current" />

                <span className="block ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-x-[15em]">
                  クイズスタート！
                </span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  if (countdown !== null && countdown > 0) {
    return (
      <div className="min-h-screen w-full bg-gradient-back flex items-center justify-center relative overflow-hidden">
        {/* <motion.div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          <div className="w-96 h-96 bg-gradient-to-br from-blue-500/30 via-cyan-500/30 to-sky-500/30 rounded-full" />
        </motion.div> */}

        <motion.div
          className="text-white relative z-10"
          initial={{ scale: 0.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.5, opacity: 0 }}
          key={countdown}
        >
          <div className="bg-transparent flex justify-center items-center">
            <span className="text-[200px] font-black bg-gradient-to-br from-blue-500 via-cyan-500 to-sky-500 dark:from-zinc-100 dark:via-zinc-400 dark:to-zinc-500 text-transparent bg-clip-text">
              {countdown}
            </span>
          </div>
        </motion.div>
      </div>
    );
  }

  if (isFinished) {
    const percentage = Math.round((score / activeQuestions.length) * 100);
    const isPerfect = score === activeQuestions.length;

    return (
      <div className="min-h-screen w-full bg-gradient-back relative overflow-hidden">
        {/* 문제 모두 맞출 시 나오는 축하 이펙트 (추후 디자인 개선) */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {isPerfect && (
            <>
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute text-4xl"
                  initial={{
                    y: -100,
                    x: Math.random() * window.innerWidth,
                    opacity: 0,
                  }}
                  animate={{
                    y: window.innerHeight + 100,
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
            className="max-w-lg w-full bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-10 text-center border border-white/50 dark:bg-zinc-700 dark:border-zinc-600"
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

            <h2 className="text-4xl font-black text-gray-800 dark:text-zinc-200 mb-2">
              {isPerfect ? "パーフェクト！" : "クイズ終了！"}
            </h2>
            <p className="text-gray-600 dark:text-zinc-300 mb-8 font-medium">
              {isPerfect
                ? "素晴らしい！全問正解です！"
                : percentage >= 70
                  ? "よくできました！"
                  : percentage >= 40
                    ? "お疲れ様でした！"
                    : "もう一度チャレンジ！"}
            </p>

            <div className="bg-sky-50 rounded-3xl p-8 mb-6 border-2 border-sky-200 dark:bg-zinc-800 dark:border-zinc-600">
              <p className="text-sm text-sky-600 dark:text-zinc-200 font-bold mb-3">
                あなたのスコア
              </p>
              <div className="flex items-end justify-center gap-2 mb-4">
                <motion.div
                  className="text-7xl font-black text-sky-500 dark:text-zinc-300"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.2 }}
                >
                  {score}
                </motion.div>
                <div className="text-3xl text-sky-300 dark:text-zinc-400 font-bold pb-2">
                  / {activeQuestions.length}
                </div>
              </div>

              <div className="bg-white dark:bg-zinc-950 rounded-full h-4 overflow-hidden mb-4 shadow-inner">
                <motion.div
                  className="h-full bg-gradient-to-r from-sky-500 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-white dark:bg-zinc-700 dark:border dark:border-zinc-600 rounded-xl p-3 shadow-sm">
                  <p className="text-gray-500 dark:text-zinc-300 font-medium mb-1">
                    正解率
                  </p>
                  <p className="text-2xl font-black text-gray-800 dark:text-zinc-200">
                    {percentage}%
                  </p>
                </div>
                <div className="bg-white dark:bg-zinc-700 dark:border dark:border-zinc-600 rounded-xl p-3 shadow-sm">
                  <div className="flex items-center justify-center gap-1 text-gray-500 dark:text-zinc-300 font-medium mb-1">
                    <Flame className="w-4 h-4" />
                    <span>最大コンボ</span>
                  </div>
                  <p className="text-2xl font-black text-sky-500 dark:text-zinc-200">
                    {maxCombo}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <motion.button
                onClick={restartQuiz}
                className="group w-full bg-gradient-to-r from-sky-500 to-blue-500 hover:from-sky-600 hover:to-blue-600 text-white dark:from-zinc-100 dark:to-zinc-400 dark:hover:from-zinc-50 dark:hover:to-zinc-300 dark:text-zinc-700 font-bold py-4 rounded-2xl shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <RotateCw className="w-5 h-5 block origin-center transition-transform duration-1000 ease-in-out group-hover:rotate-720" />
                もう一度プレイ
              </motion.button>
              <Link
                href="/list"
                className="group block w-full hover:scale-102 bg-gradient-to-r from-gray-100 to-gray-100 dark:from-zinc-800 dark:to-zinc-950 hover:from-gray-200 hover:to-gray-200 dark:hover:from-zinc-700 dark:hover:to-zinc-800 text-gray-700 dark:text-zinc-300 font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2"
              >
                <Home className="w-5 h-5 group-hover:fill-current" />
                他のクイズを探す
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  const currentQuestion = activeQuestions[currentIndex];
  const progress = ((currentIndex + 1) / activeQuestions.length) * 100;

  // 유튜브 Video ID 파싱
  const videoId = currentQuestion.youtube_url?.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^"&?\/\s]{11})/,
  )?.[1];

  return (
    <div className="min-h-screen w-full bg-gradient-back relative overflow-hidden">
      <div className="min-h-screen flex flex-col items-center justify-center p-4 relative z-10 w-full">
        <motion.div
          className="w-full max-w-2xl flex justify-between items-center mb-6"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <motion.button
            onClick={() => {
              showAlert({
                title: "クイズの中断",
                message: "クイズを中断して一覧に戻りますか？",
                type: "info",
                showCancel: true, // 취소 버튼 나오게 설정
                onConfirm: () => {
                  closeAlert();
                  router.push("/list"); // 확인 누르면 진짜 이동
                },
              });
            }}
            className="group overflow-hidden flex items-center gap-2 bg-white dark:bg-zinc-700 backdrop-blur-lg px-4 py-2 rounded-full border border-white/30 dark:border-zinc-600 text-slate-700 dark:text-zinc-200 font-bold hover:bg-white/30 dark:hover:bg-zinc-400 dark:hover:text-zinc-700 transition-all shadow-lg cursor-pointer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
          >
            <Home className="w-4 h-4 block origin-center transition-transform duration-500 ease-in-out sm:group-hover:translate-x-[1.5em] group-hover:scale-160 group-hover:fill-current" />
            <span className="hidden sm:inline block ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-y-[5em]">
              戻る
            </span>
          </motion.button>

          {combo > 0 && (
            <motion.div
              className="flex items-center gap-2 bg-gradient-to-r from-blue-400 to-cyan-500 dark:from-zinc-300 dark:to-zinc-400 text-white dark:text-zinc-800 px-5 py-2 rounded-full shadow-lg"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              key={combo}
            >
              <Flame className="w-5 h-5" />
              <span className="font-black">{combo} COMBO!</span>
            </motion.div>
          )}
        </motion.div>

        <motion.div
          className="max-w-2xl w-full bg-white/95 dark:bg-zinc-700 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/50 dark:border-zinc-600"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          layout
        >
          <div className="bg-gradient-to-r from-cyan-500 to-sky-500 dark:from-zinc-800 dark:to-zinc-950 h-2">
            <motion.div
              className="bg-white dark:bg-zinc-400 h-full shadow-md"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          <div className="p-8">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-cyan-500 to-sky-500 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700 px-4 py-2 rounded-full font-black shadow-md">
                  Q{currentIndex + 1}
                </div>
                <span className="text-gray-400 dark:text-zinc-300 text-sm font-medium">
                  {currentIndex + 1} / {activeQuestions.length}
                </span>
              </div>

              <div className="text-gray-500 dark:text-zinc-200 font-bold text-sm flex items-center gap-2 bg-gray-50 dark:bg-zinc-900 px-3 py-1.5 rounded-full">
                <Award className="w-4 h-4" />
                {score} 正解
              </div>
            </div>

            {timeLimit > 0 && (
              <motion.div
                className="mb-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <Clock className="w-5 h-5 text-gray-400 dark:text-zinc-300" />
                  <div className="flex-1 bg-gray-100 dark:bg-zinc-900 rounded-full h-3 overflow-hidden shadow-inner">
                    <motion.div
                      className={`h-full rounded-full transition-colors ${
                        timeLeft <= 3
                          ? "bg-gradient-to-r from-red-500 to-orange-500"
                          : "bg-gradient-to-r from-blue-500 to-cyan-500 dark:from-zinc-100 dark:to-zinc-500"
                      }`}
                      // 1. style 대신 animate 사용
                      animate={{
                        width: `${(Math.max(0, timeLeft) / timeLimit) * 100}%`,
                      }}
                      // 2. 0.1초의 틈을 일정한 속도(linear)로 아주 부드럽게 이어줌
                      transition={{
                        width: { duration: 0.1, ease: "linear" },
                      }}
                    />
                  </div>
                  <motion.div
                    className={`font-black text-xl w-12 text-right ${timeLeft <= 3 ? "text-red-500" : "text-blue-500 dark:text-zinc-300"}`}
                    animate={timeLeft <= 3 ? { scale: [1, 1.2, 1] } : {}}
                    transition={{ duration: 0.5, repeat: Infinity }}
                  >
                    {Math.ceil(timeLeft)}
                  </motion.div>
                </div>
              </motion.div>
            )}

            <div className="mb-6">
              {currentQuestion.youtube_url && videoId ? (
                <div
                  className={`relative w-full h-72 rounded-2xl overflow-hidden bg-black ${!feedback ? "" : isCorrect ? "shadow-[0_0_12px_0px_rgba(0,140,29,1.0)]" : "shadow-[0_0_12px_0px_rgba(160,0,0,1.0)]"}`}
                >
                  {/* 모바일 친화적 블라인드 UI */}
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
                        className={`flex items-center gap-2 ${isPlaying ? "text-sky-400 dark:text-zinc-100" : "text-zinc-400"} text-sm mb-6`}
                      >
                        <Music className="w-4 h-4" />
                        <span>残り : {Math.ceil(audioTimeLeft)}秒</span>
                      </div>

                      {/* 이 버튼을 눌러야만 모바일에서 음악이 켜짐 */}
                      <motion.button
                        onClick={() => {
                          if (isBuffering) return;

                          if (audioTimeLeft <= 0) {
                            ytPlayer?.seekTo(currentQuestion.start_time || 0);
                            setAudioTimeLeft(
                              currentQuestion.end_time
                                ? currentQuestion.end_time -
                                    currentQuestion.start_time
                                : 3,
                            );
                            ytPlayer?.playVideo();
                          } else {
                            if (isPlaying) ytPlayer?.pauseVideo();
                            else ytPlayer?.playVideo();
                          }
                        }}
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
                        ) : isBuffering ? ( // 버퍼링 상태일 때 렌더링될 UI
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

                  {/*  react-youtube 플레이어 */}
                  <YouTube
                    key={currentQuestion.id}
                    videoId={videoId}
                    opts={{
                      playerVars: {
                        start: currentQuestion.start_time || 0,
                        autoplay: 1, // 데스크톱용 자동재생
                        controls: 0,
                        disablekb: 1,
                        rel: 0,
                        playsinline: 1, // 모바일 전체화면 방지 필수!
                      },
                    }}
                    onReady={(e) => {
                      setYtPlayer(e.target);
                      e.target.playVideo(); // 데스크톱은 여기서 바로 켜짐
                    }}
                    onStateChange={(e) => {
                      if (e.data === 1) {
                        // 1: 재생 중
                        setIsPlaying(true);
                        setIsBuffering(false); // 재생 시작되면 버퍼링 끝
                      } else if (e.data === 3) {
                        // 3: 버퍼링 중 (로딩)
                        setIsBuffering(true);
                      } else {
                        // 그 외 (일시정지 등)
                        setIsPlaying(false);
                        setIsBuffering(false);
                      }
                    }}
                    onError={(e) => {
                      if (e.data === 150 || e.data === 101 || e.data === 100) {
                        setIsPlaying(false);
                        setIsBuffering(false);

                        if (reserveQuestions.length > 0) {
                          // [1] 예비군이 남아있을 때: 즉시 교체
                          const nextReserve = reserveQuestions[0]; // 예비군 1번 대기

                          // 예비군 명단에서 방금 투입한 곡 빼기
                          setReserveQuestions((prev) => prev.slice(1));

                          // 현재 문제를 예비군 곡으로 덮어쓰기
                          setActiveQuestions((prev) => {
                            const newActive = [...prev];
                            newActive[currentIndex] = nextReserve;
                            return newActive;
                          });

                          // 알림을 띄워도 되고, 자연스럽게 넘어가려면 알림 생략 가능
                          // showAlert({
                          //   title: "代替曲へ変更 🔄",
                          //   message:
                          //     "再生できない動画だったため、予備の曲に自動で差し替えました！",
                          //   type: "info",
                          // });
                        } else {
                          // [2] 예비군이 바닥났을 때: 어쩔 수 없이 다음 문제로 스킵
                          showAlert({
                            title: "再生スキップ",
                            message:
                              "予備の曲がもうありません。次の問題へスキップします",
                            type: "info",
                            onConfirm: () => {
                              closeAlert();
                              setUserInput("");
                              if (currentIndex + 1 < activeQuestions.length) {
                                setCurrentIndex(currentIndex + 1);
                                setTimeLeft(timeLimit);
                              } else {
                                setIsFinished(true);
                              }
                            },
                          });
                        }
                      }
                    }}
                    className={`absolute inset-0 w-full h-full ${
                      !feedback
                        ? "opacity-0 pointer-events-none"
                        : "opacity-100 transition-opacity duration-500"
                    }`}
                    iframeClassName="w-full h-full"
                  />
                </div>
              ) : feedback !== "" && currentQuestion.answer_image ? (
                // 정답을 제출했고, 정답 이미지가 있을 때
                <motion.div
                  key="answer-image"
                  className={`w-full h-72 relative rounded-2xl overflow-hidden bg-white dark:bg-zinc-900 ${isCorrect ? "shadow-[0_0_12px_0px_rgba(0,140,29,1.0)]" : "shadow-[0_0_12px_0px_rgba(160,0,0,1.0)]"}`}
                  initial={{ opacity: 0, rotateY: 90 }}
                  animate={{ opacity: 1, rotateY: 0 }}
                  transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
                >
                  <div
                    className={`absolute top-3 left-3 text-white text-xs font-black px-3 py-1.5 rounded-lg z-10 shadow-md ${isCorrect ? "bg-green-500 dark:bg-green-800" : "bg-red-500 dark:bg-red-800"}`}
                  >
                    正解画像
                  </div>
                  <img
                    src={currentQuestion.answer_image}
                    alt="正解画像"
                    className="object-contain w-full h-full"
                  />
                </motion.div>
              ) : currentQuestion.image_text.startsWith("http") ? (
                //문제가 이미지일 경우
                <motion.div
                  key="question-image"
                  className="w-full h-72 relative rounded-2xl overflow-hidden shadow-xl bg-white dark:bg-zinc-900 "
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, rotateY: -90 }}
                >
                  <img
                    src={currentQuestion.image_text}
                    alt="問題画像"
                    className="object-contain w-full h-full"
                  />
                </motion.div>
              ) : (
                // 문제가 텍스트일 경우
                <motion.div
                  className="w-full h-72 bg-sky-50 rounded-2xl flex items-center justify-center border-4 border-dashed border-sky-200 dark:bg-zinc-300 dark:border-zinc-600 shadow-inner"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.05 }}
                >
                  <div className="text-9xl">{currentQuestion.image_text}</div>
                </motion.div>
              )}
            </div>

            <AnimatePresence mode="wait">
              {feedback && (
                <motion.div
                  className={`mb-4 p-4 rounded-2xl font-bold text-center flex items-center justify-center gap-3 ${
                    isCorrect
                      ? "bg-green-50 text-green-600 border-2 border-green-200"
                      : "bg-red-50 text-red-600 border-2 border-red-200"
                  }`}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                >
                  {isCorrect ? (
                    <CheckCircle className="w-6 h-6" />
                  ) : (
                    <XCircle className="w-6 h-6" />
                  )}
                  <span className="text-lg">{feedback}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !feedback && checkAnswer()}
              disabled={feedback !== ""}
              placeholder="答えを入力してね"
              className="w-full bg-gray-50 border-2 border-gray-200 focus:border-sky-400 focus:bg-white rounded-2xl px-6 py-5 mb-4 outline-none transition-all text-center text-xl font-bold text-gray-700 placeholder-gray-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm dark:bg-zinc-800 dark:border-zinc-600 dark:focus:border-zinc-300 dark:focus:bg-zinc-800/70 dark:text-zinc-200"
            />

            {currentQuestion.hint && (
              <div className="mb-4 flex items-center justify-center gap-2 text-sm text-gray-500 bg-yellow-50 py-2 rounded-xl border border-yellow-100">
                <Lightbulb className="w-4 h-4 text-yellow-500" />
                <span className="font-medium">
                  ヒント : {currentQuestion.hint}
                </span>
              </div>
            )}

            {feedback !== "" ? (
              <motion.button
                onClick={goToNextQuestion}
                className="group w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold text-lg py-5 rounded-2xl shadow-xl flex items-center justify-center gap-3 cursor-pointer dark:from-zinc-100 dark:to-zinc-400 dark:hover:from-zinc-50 dark:hover:to-zinc-300 dark:text-zinc-700"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {currentIndex + 1 < activeQuestions.length ? (
                  <>
                    <ArrowRight className="w-6 h-6 group-hover:stroke-4" />
                    次の問題へ
                  </>
                ) : (
                  <>
                    <Trophy className="w-6 h-6 group-hover:stroke-3" />
                    結果を見る
                  </>
                )}
              </motion.button>
            ) : (
              <div className="flex gap-2.5">
                <motion.button
                  onClick={passCurrentQuestion}
                  className={`group w-1/3 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold text-base sm:text-lg py-5 rounded-2xl shadow-xl flex items-center justify-center gap-3 cursor-pointer dark:from-zinc-100 dark:to-zinc-400 dark:hover:from-zinc-50 dark:hover:to-zinc-300 dark:text-zinc-700 ${isCheckingAnswer ? "opacity-50 cursor-not-allowed pointer-events-none" : ""}`}
                  whileHover={{
                    scale: userInput || !isCheckingAnswer ? 1.02 : 1,
                  }}
                  whileTap={{
                    scale: userInput || !isCheckingAnswer ? 0.98 : 1,
                  }}
                >
                  <span className="flex items-center justify-center gap-2">
                    <WandSparkles className="w-5 h-5 sm:w-6 sm:h-6" />
                    パス！
                  </span>
                </motion.button>

                <motion.button
                  onClick={checkAnswer}
                  disabled={!userInput}
                  className={`group w-2/3 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold text-base sm:text-lg py-5 rounded-2xl shadow-xl flex items-center justify-center gap-3 disabled:cursor-not-allowed cursor-pointer dark:from-zinc-100 dark:to-zinc-400 dark:hover:from-zinc-50 dark:hover:to-zinc-300 dark:text-zinc-700 dark:disabled:from-zinc-800 dark:disabled:to-zinc-900 dark:disabled:text-zinc-400 ${isCheckingAnswer ? "opacity-50 cursor-not-allowed pointer-events-none" : ""}`}
                  whileHover={{
                    scale: userInput || !isCheckingAnswer ? 1.02 : 1,
                  }}
                  whileTap={{
                    scale: userInput || !isCheckingAnswer ? 0.98 : 1,
                  }}
                >
                  {isCheckingAnswer ? (
                    <span className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-6 h-6 animate-spin" />
                      処理中...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <CornerDownRight className="w-6 h-6 group-hover:stroke-3" />
                      解答する
                    </span>
                  )}
                </motion.button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
      <CustomAlert
        isOpen={alertConfig.isOpen}
        onClose={closeAlert}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        showCancel={alertConfig.showCancel}
        onConfirm={alertConfig.onConfirm}
      />
    </div>
  );
}

export default function QuizPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-br from-blue-500 via-cyan-500 to-sky-500 flex items-center justify-center text-white font-bold">
          Loading...
        </div>
      }
    >
      <QuizContent />
    </Suspense>
  );
}
