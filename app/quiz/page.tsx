"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { supabase } from "../../lib/supabase";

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

// Next.js에서 searchParams를 쓸 때는 Suspense로 감싸주는 게 규칙이라 컴포넌트를 분리했어
function QuizContent() {
  const searchParams = useSearchParams();
  const quizId = searchParams.get("id"); // URL에서 ?id= 숫자를 빼오는 역할!
  const mode = searchParams.get("mode"); // mode 확인 (Quick-Start or not)

  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [isFinished, setIsFinished] = useState(false);

  const [quiz, setQuiz] = useState<any>(null); // 퀴즈 제목과 설명을 담을 공간
  const [isReady, setIsReady] = useState(false); // 대기실(false) vs 플레이(true)
  const [countdown, setCountdown] = useState<number | null>(null); // 3초 카운트다운 상태
  const [selectedCount, setSelectedCount] = useState<number>(0); // 유저가 고른 풀 문제 수
  const [timeLimit, setTimeLimit] = useState<number>(0); // 제한 시간 (0은 무제한)
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [audioTimeLeft, setAudioTimeLeft] = useState<number>(0); // 음악 자체의 남은 시간
  const [replayTrigger, setReplayTrigger] = useState<number>(0); // 다시 듣기 트리거
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]); // 섞어서 뽑아낸 '진짜 풀 문제들'

  // DB에서 문제 가져오기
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

          // 퀵스타트로 뽑아온 문제들을 랜덤으로 섞기!
          const shuffledQuestions = [...parsedQuestions].sort(
            () => 0.5 - Math.random(),
          );

          // 대기실 건너뛰고 바로 시작
          setActiveQuestions(shuffledQuestions); // 뽑아온 문제 전체를 실제 풀 문제로 등록
          setTimeLimit(parsedQuiz.timeLimit || 0); // 저장해둔 제한 시간 가져오기
          setIsReady(true); // 대기실 스킵
          setCountdown(3); // 3초 카운트다운 시작
        } else {
          alert(
            "クイックスタートのデータが見つかりません。 (데이터가 없습니다.)",
          );
        }
        setIsLoading(false);
        return; // 👉 여기서 함수를 끝내버려서 아래쪽의 DB 조회(supabase)를 안 하게 막음!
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
        .eq("quiz_id", quizId) // 방금 클릭한 그 퀴즈의 문제만 가져와!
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
  }, [quizId]);

  // 3, 2, 1 카운트다운 로직!
  useEffect(() => {
    // 카운트다운이 null이거나 이미 끝났으면 실행 안 함
    if (countdown === null || countdown <= 0) {
      if (countdown === 0) {
        setCountdown(null); // 화면에서 카운트다운 숫자 없애기
        setTimeLeft(timeLimit); // 실제 문제 타이머 꽉 채워서 시작!
      }
      return;
    }
    // 1초마다 숫자 1씩 줄이기
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, timeLimit]);

  // 타이머 카운트다운 & 시간 초과 처리 로직
  useEffect(() => {
    // 대기실이거나, 끝났거나, 무제한(0)이거나, 이미 피드백(정답/오답)이 떠있으면 타이머 정지!
    if (
      !isReady ||
      isFinished ||
      timeLimit === 0 ||
      feedback !== "" ||
      countdown !== null
    )
      return;

    // 시간이 다 깎여서 0이 되면? -> 시간 초과(오답) 처리!
    if (timeLeft < 0) {
      setFeedback(
        `時間切れ！正解は「${activeQuestions[currentIndex].answer}」⏳`,
      );
      setCombo(0); // 콤보 초기화

      return;
    }

    // 1초마다 남은 시간 1씩 빼기
    const timerId = setInterval(() => {
      setTimeLeft((prev) => prev - 0.1);
    }, 100);

    // 컴포넌트가 꺼지거나 다시 렌더링될 때 기존 타이머 청소 (안 하면 타이머가 여러 개 겹쳐서 미친 듯이 빨리 감)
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

  // 음악 재생 시간(audioTimeLeft) 전용 카운트다운 로직
  useEffect(() => {
    if (!isReady || isFinished || feedback !== "" || countdown !== null) return;
    if (activeQuestions.length === 0) return;

    const currentQ = activeQuestions[currentIndex];
    // 음악 길이 계산 (end_time이 없으면 기본 3초)
    const duration = currentQ.end_time
      ? currentQ.end_time - currentQ.start_time
      : 3;

    // 일단 화면에 시작 시간을 꽉 채워서 보여줌
    setAudioTimeLeft(duration);

    let timerId: NodeJS.Timeout;

    // 💡 핵심: 유튜브 iframe 로딩/버퍼링 시간(약 1초)을 기다려준 뒤에 카운트다운 시작!
    const delayTimer = setTimeout(() => {
      timerId = setInterval(() => {
        setAudioTimeLeft((prev) => {
          if (prev <= 0.1) {
            clearInterval(timerId);
            return 0; // 0이 되면 멈춤!
          }
          return prev - 0.1;
        });
      }, 100);
    }, 1000); // 👈 1000ms(1초) 딜레이 (상황에 따라 800 정도로 줄여도 됨)

    // 컴포넌트가 꺼지거나 다음 문제로 넘어갈 때 타이머 청소!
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

    // 1. 히라가나를 가타카나로 변환
    const katakanaStr = str.replace(/[\u3041-\u3096]/g, (match) =>
      String.fromCharCode(match.charCodeAt(0) + 0x60),
    );

    // 2. 영어 소문자로 변환 & 양쪽 쓸데없는 띄어쓰기 제거
    return katakanaStr.toLowerCase().trim();
  };

  // 유저가 원할 때 다음 문제로 넘어가는 함수
  const goToNextQuestion = () => {
    setFeedback("");
    setUserInput("");

    if (currentIndex + 1 < activeQuestions.length) {
      setCurrentIndex(currentIndex + 1);
      setTimeLeft(timeLimit); // 타이머 초기화
    } else {
      setIsFinished(true); // 끝났으면 결과창으로!
    }
  };

  const checkAnswer = () => {
    if (!userInput) return;

    const currentQuestion = activeQuestions[currentIndex];

    // 🚀 수정: 유저 입력값과 정답들 모두 normalizeAnswer를 거치게 해서 완벽하게 같은 조건에서 비교!
    const normalizedInput = normalizeAnswer(userInput);
    const normalizedMainAnswer = normalizeAnswer(currentQuestion.answer);

    // 인정 답안(alt_answers)도 모두 소문자+가타카나로 통일해서 배열로 만듦!
    const altAnswersArray = currentQuestion.alt_answers
      ? currentQuestion.alt_answers.split(",").map((a) => normalizeAnswer(a))
      : [];

    // 완벽하게 통일된 상태에서 비교! (대소문자 달라도, 히라가나로 써도 다 정답 처리됨)
    if (
      normalizedInput === normalizedMainAnswer ||
      altAnswersArray.includes(normalizedInput)
    ) {
      setFeedback("正解！🎉");
      setCombo(combo + 1);
      setScore(score + 1);
    } else {
      setFeedback(`残念！正解は「${currentQuestion.answer}」🥲`);
      setCombo(0);
    }
  };

  const handleStartQuiz = () => {
    // 문제를 랜덤으로 섞고, 설정한 개수만큼만 딱 자르기!
    const shuffled = [...questions].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, selectedCount);

    setActiveQuestions(selected); // 진짜 풀 문제로 저장
    setIsReady(true); // 플레이 화면으로 전환!
    setTimeLeft(timeLimit); // 시작할 때 타이머 꽉 채우기!
  };

  const restartQuiz = () => {
    setIsReady(false);
    setCurrentIndex(0);
    setCombo(0);
    setScore(0);
    setIsFinished(false);
    setUserInput("");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center font-bold text-gray-500">
        問題を読み込んでいます....
      </div>
    );
  }

  // 등록된 문제가 없을 경우의 예외 처리
  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-10 rounded-3xl shadow-sm text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            まだ問題がありません🥲
          </h2>

          <Link
            href="/list"
            className="bg-sky-500 text-white font-bold py-3 px-6 rounded-2xl"
          >
            一覧に戻る
          </Link>
        </div>
      </div>
    );
  }
  // 대기실 화면
  if (!isReady && quiz) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white max-w-md w-full p-8 rounded-3xl shadow-sm">
          <h1 className="text-2xl font-extrabold text-gray-800 mb-4">
            {quiz.title}
          </h1>
          {quiz.description && (
            <p className="text-sm text-gray-500 mb-6 bg-gray-50 p-4 rounded-xl">
              {quiz.description}
            </p>
          )}

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                出題数 (풀 문제 수):{" "}
                <span className="text-sky-500">{selectedCount}</span> /{" "}
                {questions.length} 問
              </label>
              <input
                type="range"
                min="1"
                max={questions.length}
                value={selectedCount}
                onChange={(e) => setSelectedCount(Number(e.target.value))}
                className="w-full accent-sky-500"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                制限時間 (문제당 제한 시간)
              </label>
              <select
                value={timeLimit}
                onChange={(e) => setTimeLimit(Number(e.target.value))}
                className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 outline-none font-bold text-gray-600"
              >
                <option value={0}>制限なし (무제한)</option>
                <option value={5}>5秒 (5초)</option>
                <option value={10}>10秒 (10초)</option>
                <option value={30}>30秒 (30초)</option>
              </select>
            </div>

            <button
              onClick={handleStartQuiz}
              className="w-full bg-sky-500 text-white font-extrabold py-4 rounded-2xl hover:bg-sky-600 transition-all shadow-md mt-4 text-lg"
            >
              クイズスタート！ (시작!)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 결과 화면
  if (isFinished) {
    return (
      <div className="max-w-md w-full bg-white rounded-3xl shadow-sm p-10 text-center transform transition-all">
        <h2 className="text-3xl font-extrabold text-gray-800 mb-2">
          クイズ終了！
        </h2>
        <p className="text-gray-500 mb-8">お疲れ様でした</p>

        <div className="bg-sky-50 rounded-2xl p-6 mb-8 border border-sky-100">
          <p className="text-sm text-sky-600 font-bold mb-2">あなたのスコア</p>
          <div className="text-6xl font-black text-sky-500 mb-2">
            {score}{" "}
            <span className="text-2xl text-sky-300">
              / {activeQuestions.length}
            </span>
          </div>
          <p className="text-sm text-gray-600 font-medium">
            最大連続正解: {combo}回
          </p>
        </div>

        <div className="space-y-3">
          <button
            onClick={restartQuiz}
            className="w-full bg-sky-500 hover:bg-sky-600 text-white font-bold py-4 px-4 rounded-2xl transition-all shadow-md"
          >
            もう一度プレイ
          </button>
          <Link
            href="/list"
            className="block w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-4 px-4 rounded-2xl transition-all"
          >
            他のクイズを探す
          </Link>
        </div>
      </div>
    );
  }
  // 카운트다운 렌더링 화면
  if (countdown !== null && countdown > 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-9xl font-black text-sky-500 animate-pulse drop-shadow-lg">
          {countdown}
        </div>
      </div>
    );
  }

  // 플레이 화면
  const currentQuestion = activeQuestions[currentIndex];

  return (
    <div className="w-full flex flex-col items-center">
      <div className="w-full max-w-md flex justify-between items-center mb-6">
        <Link
          href="/list"
          className="text-sm font-bold text-gray-400 hover:text-gray-600"
        >
          ← 戻る
        </Link>
        <div className="bg-white px-4 py-2 rounded-full shadow-sm text-sm font-bold text-sky-500">
          🔥 連続正解: {combo}
        </div>
      </div>

      <div className="max-w-md w-full bg-white rounded-3xl shadow-sm p-8 text-center">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-gray-400 text-sm font-bold tracking-widest">
            QUESTION {currentIndex + 1}
          </h2>
          <span className="text-xs font-bold text-gray-300 bg-gray-50 px-2 py-1 rounded-md">
            {currentIndex + 1} / {activeQuestions.length}
          </span>
        </div>

        {/* 제한 시간이 있을 때만 보여주는 빨간색 타임바! */}
        {timeLimit > 0 && (
          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden shadow-inner">
              <div
                className={`h-full rounded-full transition-all duration-100 ease-linear ${timeLeft <= 3 ? "bg-red-500" : "bg-orange-400"}`}
                style={{
                  width: `${(Math.max(0, timeLeft) / timeLimit) * 100}%`,
                }}
              ></div>
            </div>

            <div
              className={`font-black text-lg tracking-wider w-10 text-right transition-colors ${
                timeLeft <= 3 ? "text-red-500 animate-pulse" : "text-orange-400"
              }`}
            >
              {Math.ceil(timeLeft)}
            </div>
          </div>
        )}

        {/* 1. 유튜브 주소가 있으면 유튜브 플레이어 렌더링! */}
        {currentQuestion.youtube_url ? (
          <div className="w-full h-56 relative rounded-2xl mb-6 overflow-hidden shadow-inner border-2 border-gray-200 bg-black flex items-center justify-center">
            {/* 🚀 피드백(정답 확인) 전에는 영상을 덮어버리는 가짜 UI */}
            {!feedback && (
              <div className="absolute inset-0 bg-gray-900 flex flex-col items-center justify-center z-10 rounded-2xl p-4">
                <div className="text-5xl mb-2">
                  {audioTimeLeft <= 0 ? "🔇" : "🎵"}
                </div>
                <div className="text-gray-300 font-bold text-sm text-center mb-3">
                  {audioTimeLeft > 0
                    ? "再生中... (음원 재생 중)"
                    : "再生終了 (재생 종료)"}
                  <br />
                  <span className="text-sky-400 text-xs mt-1 block">
                    音楽の残り: {Math.ceil(audioTimeLeft)}秒 (음악 남은 시간)
                  </span>
                </div>

                {/* 🚀 새로 추가: 다시 듣기 버튼! */}
                <button
                  onClick={() => setReplayTrigger((prev) => prev + 1)}
                  className="bg-gray-700 hover:bg-gray-600 active:scale-95 text-white font-bold py-2 px-6 rounded-full border border-gray-600 transition-all text-sm flex items-center gap-2 shadow-md"
                >
                  🔄 もう一度聴く (다시 듣기)
                </button>
              </div>
            )}

            {/* 실제 영상: 피드백 전에는 투명하게, 정답 나오면 보이게 */}
            <iframe
              key={`${currentQuestion.id}-${replayTrigger}`} // 🚀 마법의 key: replayTrigger가 바뀔 때마다 iframe이 새로고침됨!
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${currentQuestion.youtube_url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^"&?\/\s]{11})/)?.[1]}?start=${currentQuestion.start_time || 0}${!feedback && currentQuestion.end_time ? `&end=${currentQuestion.end_time}` : ""}&autoplay=1`}
              title="YouTube video player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              // 💡 pointer-events-none을 넣어서 유저가 투명한 영상을 클릭해 멈추지 못하게 막음!
              className={`w-full h-full ${!feedback ? "opacity-0 pointer-events-none" : "opacity-100 transition-opacity duration-500"}`}
            ></iframe>
          </div>
        ) : currentQuestion.image_text.startsWith("http") ? (
          <div className="w-full h-56 relative rounded-2xl mb-6 overflow-hidden shadow-inner border-2 border-gray-200 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentQuestion.image_text}
              alt="문제 이미지"
              className="object-contain w-full h-full"
            />
          </div>
        ) : (
          <div className="w-full h-56 bg-gray-100 rounded-2xl mb-6 flex items-center justify-center border-2 border-dashed border-gray-200 text-7xl shadow-inner">
            {currentQuestion.image_text}
          </div>
        )}

        <div className="h-6 mb-2">
          {feedback && (
            <span
              className={`font-bold ${feedback.includes("正解") ? "text-green-500" : "text-red-500"}`}
            >
              {feedback}
            </span>
          )}
        </div>

        <input
          type="text"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && checkAnswer()}
          disabled={feedback !== ""}
          placeholder="答えを入力してね"
          className="w-full bg-gray-50 border-2 border-gray-100 focus:border-sky-400 focus:bg-white rounded-2xl px-4 py-4 mb-4 outline-none transition-all text-center text-lg font-bold text-gray-700 placeholder-gray-300 disabled:opacity-50"
        />

        {/* 피드백이 있으면 '다음 문제' 버튼을, 없으면 '제출' 버튼을 렌더링! */}
        {feedback !== "" ? (
          <button
            onClick={goToNextQuestion}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-bold py-4 px-4 rounded-2xl transition-all shadow-md mt-4 animate-bounce"
          >
            {currentIndex + 1 < activeQuestions.length
              ? "次の問題へ (다음 문제로 ➡️)"
              : "結果を見る (결과 보기 🏆)"}
          </button>
        ) : (
          <button
            onClick={checkAnswer}
            disabled={feedback !== ""}
            className="w-full bg-sky-500 hover:bg-sky-600 disabled:bg-sky-300 text-white font-bold py-4 px-4 rounded-2xl transition-all shadow-md transform active:scale-95"
          >
            解答する (답 제출하기)
          </button>
        )}
      </div>
    </div>
  );
}

// 메인 페이지 컴포넌트
export default function QuizPage() {
  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 font-sans">
      <Suspense
        fallback={<div className="font-bold text-gray-500">Loading...</div>}
      >
        <QuizContent />
      </Suspense>
    </main>
  );
}
