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

  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [isFinished, setIsFinished] = useState(false);

  // DB에서 문제 가져오기
  useEffect(() => {
    const fetchQuestions = async () => {
      if (!quizId) {
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("questions")
        .select("*")
        .eq("quiz_id", quizId) // 방금 클릭한 그 퀴즈의 문제만 가져와!
        .order("id", { ascending: true });

      if (error) {
        console.error("문제 로딩 에러:", error);
      } else if (data) {
        setQuestions(data);
      }
      setIsLoading(false);
    };

    fetchQuestions();
  }, [quizId]);

  const toKatakana = (str: string) => {
    return str.replace(/[\u3041-\u3096]/g, (match) =>
      String.fromCharCode(match.charCodeAt(0) + 0x60),
    );
  };

  const checkAnswer = () => {
    if (!userInput) return;

    const currentQuestion = questions[currentIndex];

    // 유저가 입력한 값
    const normalizedInput = toKatakana(userInput).trim();
    // 메인 정답
    const normalizedMainAnswer = toKatakana(currentQuestion.answer);

    // 인정 답안이 있으면 쉼표(,) 단위로 쪼개서 배열로 만듦! (없으면 빈 배열)
    const altAnswersArray = currentQuestion.alt_answers
      ? currentQuestion.alt_answers.split(",").map((a) => toKatakana(a.trim()))
      : [];

    // 유저의 입력이 메인 정답이랑 똑같거나(===) 인정 답안 배열 안에 포함되어(includes) 있다면? -> 정답!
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

    setTimeout(() => {
      setFeedback("");
      setUserInput("");

      if (currentIndex + 1 < questions.length) {
        setCurrentIndex(currentIndex + 1);
      } else {
        setIsFinished(true);
      }
    }, 1200);
  };

  const restartQuiz = () => {
    setCurrentIndex(0);
    setCombo(0);
    setScore(0);
    setIsFinished(false);
    setUserInput("");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center font-bold text-gray-500">
        問題を読み込んでいます... (문제 로딩 중...)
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
          <p className="text-gray-500 mb-6">(아직 등록된 문제가 없어요)</p>
          <Link
            href="/list"
            className="bg-sky-500 text-white font-bold py-3 px-6 rounded-2xl"
          >
            一覧に戻る (목록으로)
          </Link>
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
        <p className="text-gray-500 mb-8">お疲れ様でした (수고하셨습니다)</p>

        <div className="bg-sky-50 rounded-2xl p-6 mb-8 border border-sky-100">
          <p className="text-sm text-sky-600 font-bold mb-2">あなたのスコア</p>
          <div className="text-6xl font-black text-sky-500 mb-2">
            {score}{" "}
            <span className="text-2xl text-sky-300">/ {questions.length}</span>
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
            もう一度プレイ (다시 하기)
          </button>
          <Link
            href="/list"
            className="block w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-4 px-4 rounded-2xl transition-all"
          >
            他のクイズを探す (다른 퀴즈 찾기)
          </Link>
        </div>
      </div>
    );
  }

  // 플레이 화면
  const currentQuestion = questions[currentIndex];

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
        <div className="w-10 h-10 bg-orange-200 rounded-full flex items-center justify-center text-xl shadow-sm">
          🐶
        </div>
      </div>

      <div className="max-w-md w-full bg-white rounded-3xl shadow-sm p-8 text-center">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-gray-400 text-sm font-bold tracking-widest">
            QUESTION {currentIndex + 1}
          </h2>
          <span className="text-xs font-bold text-gray-300 bg-gray-50 px-2 py-1 rounded-md">
            {currentIndex + 1} / {questions.length}
          </span>
        </div>

        {/* 1. 유튜브 주소가 있으면 유튜브 플레이어 렌더링! */}
        {currentQuestion.youtube_url ? (
          <div className="w-full h-56 relative rounded-2xl mb-6 overflow-hidden shadow-inner border-2 border-gray-200 bg-black flex items-center justify-center">
            <iframe
              width="100%"
              height="100%"
              // URL에서 비디오 ID를 추출하고, 시작/종료 시간 옵션을 붙여서 자동재생!
              src={`https://www.youtube.com/embed/${currentQuestion.youtube_url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^"&?\/\s]{11})/)?.[1]}?start=${currentQuestion.start_time || 0}${currentQuestion.end_time ? `&end=${currentQuestion.end_time}` : ""}&autoplay=1`}
              title="YouTube video player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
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

        <button
          onClick={checkAnswer}
          disabled={feedback !== ""}
          className="w-full bg-sky-500 hover:bg-sky-600 disabled:bg-sky-300 text-white font-bold py-4 px-4 rounded-2xl transition-all shadow-md transform active:scale-95"
        >
          解答する
        </button>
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
