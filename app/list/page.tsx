"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase"; // 아까 만든 통신병 가져오기

// 퀴즈 데이터의 형태를 미리 정의해 두면 에러를 방지할 수 있어
type Quiz = {
  id: number;
  title: string;
  type: string;
  author: string;
  tags: string[];
  plays: number;
};

export default function QuizList() {
  // 가짜 배열 대신, DB에서 가져올 데이터를 담을 빈 바구니(State)
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("すべて");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // 화면이 처음 렌더링될 때 딱 한 번 실행되는 함수
  useEffect(() => {
    const fetchQuizzes = async () => {
      // Supabase야, 'quizzes' 테이블에서 모든 데이터('*')를 가져와줘!
      const { data, error } = await supabase
        .from("quizzes")
        .select("*")
        .order("id", { ascending: false }); // 최신순으로 정렬

      if (error) {
        console.error("데이터 로딩 에러:", error);
      } else if (data) {
        setQuizzes(data); // 가져온 진짜 데이터를 바구니에 쏙 담기
      }
      setIsLoading(false); // 로딩 끝!
    };

    fetchQuizzes();
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 p-6 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">
            クイズ一覧{" "}
            <span className="text-sky-500 text-lg ml-2 font-medium">
              (퀴즈 목록)
            </span>
          </h1>
          <Link
            href="/"
            className="text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors"
          >
            ← ホームへ戻る (홈으로)
          </Link>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm mb-8 flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            value={searchQuery} /* 1. 입력창의 값을 상태와 연결! */
            onChange={(e) =>
              setSearchQuery(e.target.value)
            } /* 2. 타이핑 시 상태를 업데이트! */
            placeholder="タイトル、作成者、タグで検索... (제목, 작성자, 태그로 검색...)"
            className="flex-1 bg-gray-50 border-2 border-gray-100 focus:border-sky-400 focus:bg-white rounded-xl px-4 py-3 outline-none transition-all text-sm font-medium"
          />
          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
            {[
              { label: "すべて (전체)", value: "すべて" },
              { label: "画像 (일반/이모지)", value: "画像" },
              { label: "一部表示 (일부)", value: "一部表示" },
              { label: "音楽 (음악)", value: "音楽" },
              { label: "動画 (동영상)", value: "動画" },
            ].map((category) => (
              <button
                key={category.value}
                onClick={() => setSelectedCategory(category.value)}
                className={`whitespace-nowrap px-4 py-2 text-sm font-bold rounded-xl transition-all ${
                  selectedCategory === category.value
                    ? "bg-sky-500 text-white shadow-md" // 선택된 버튼은 파란색!
                    : "bg-gray-100 hover:bg-gray-200 text-gray-600" // 안 선택된 건 회색!
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>

        {/* 로딩 중일 때와 로딩이 끝났을 때 화면을 다르게 보여줘 */}
        {isLoading ? (
          <div className="text-center text-gray-500 py-10 font-bold">
            データを読み込んでいます... (데이터를 불러오는 중...)
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {quizzes
              .filter((quiz) => {
                // 1. 카테고리 탭 필터
                const categoryMatch =
                  selectedCategory === "すべて" ||
                  quiz.type === selectedCategory;

                // 2. 🚀 만능 통합 검색 필터! (검색어가 없으면 무조건 통과)
                if (!searchQuery) return categoryMatch;

                // 대소문자 상관없이 검색되도록 소문자로 통일하고, '#' 기호도 떼어줌
                const keyword = searchQuery.toLowerCase().replace("#", "");

                // 제목에 포함되어 있거나?
                const titleMatch = quiz.title?.toLowerCase().includes(keyword);
                // 작성자 이름에 포함되어 있거나?
                const authorMatch = quiz.author
                  ?.toLowerCase()
                  .includes(keyword);
                // 태그 배열 중에 하나라도 포함되어 있거나?
                const tagMatch =
                  quiz.tags &&
                  quiz.tags.some((t: string) =>
                    t.toLowerCase().includes(keyword),
                  );

                // 제목, 작성자, 태그 중 하나라도 일치하면 보여준다!
                const searchMatch = titleMatch || authorMatch || tagMatch;

                return categoryMatch && searchMatch;
              })
              .map((quiz) => (
                // URL 뒤에 ?id=숫자 형태로 퀴즈 번호를 달아서 넘겨줄 거야 (다음 단계를 위한 빌드업!)
                <Link
                  href={`/quiz?id=${quiz.id}`}
                  key={quiz.id}
                  className="group block bg-white rounded-3xl shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-1 overflow-hidden border border-gray-100"
                >
                  <div className="h-32 bg-sky-50 flex items-center justify-center relative">
                    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-sky-600 shadow-sm">
                      {quiz.type}
                    </div>
                    <span className="text-sky-200 text-5xl">🎮</span>
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-gray-800 mb-2 group-hover:text-sky-500 transition-colors">
                      {quiz.title}
                    </h3>
                    <div className="flex justify-between items-center text-xs text-gray-400 font-medium mt-4">
                      <span>作成者: {quiz.author}</span>
                      <span className="bg-gray-50 px-2 py-1 rounded-md text-gray-500">
                        ▶ {quiz.plays}回 プレイ
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
          </div>
        )}
      </div>
    </main>
  );
}
