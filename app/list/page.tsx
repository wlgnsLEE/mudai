import React from "react";
import Link from "next/link";

export default function QuizList() {
  // 화면에 보여줄 가짜 퀴즈 데이터 배열이야 (나중엔 DB에서 진짜 데이터를 가져올 거야)
  const quizzes = [
    {
      id: 1,
      title: "90年代のアニメ当てクイズ！ (90년대 애니 맞히기)",
      type: "画像 (이미지)",
      author: "アニメオタク",
      plays: 1205,
    },
    {
      id: 2,
      title: "イントロドン！J-POP編 (전주 듣고 맞히기! J-POP)",
      type: "音楽 (음악)",
      author: "DJ_TARO",
      plays: 840,
    },
    {
      id: 3,
      title: "これ誰だっけ？(이거 누구였지? 일부만 표시)",
      type: "一部表示 (일부 보기)",
      author: "クイズマスター",
      plays: 320,
    },
    {
      id: 4,
      title: "日本の都道府県のシルエット (일본 도도부현 실루엣)",
      type: "画像 (이미지)",
      author: "地理マニア",
      plays: 2150,
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50 p-6 font-sans">
      <div className="max-w-4xl mx-auto">
        {/* 헤더 부분 */}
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

        {/* 검색 및 카테고리 필터 영역 */}
        <div className="bg-white p-4 rounded-2xl shadow-sm mb-8 flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            placeholder="クイズを検索... (퀴즈 검색)"
            className="flex-1 bg-gray-50 border-2 border-gray-100 focus:border-sky-400 focus:bg-white rounded-xl px-4 py-3 outline-none transition-all text-sm font-medium"
          />
          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
            {[
              "すべて (전체)",
              "画像 (일반)",
              "一部表示 (일부)",
              "音楽 (음악)",
            ].map((category) => (
              <button
                key={category}
                className="whitespace-nowrap px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-bold rounded-xl transition-colors"
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* 퀴즈 목록 카드 (그리드) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {quizzes.map((quiz) => (
            /* 카드를 누르면 아까 만든 /quiz 페이지로 이동해! */
            <Link
              href="/quiz"
              key={quiz.id}
              className="group block bg-white rounded-3xl shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-1 overflow-hidden border border-gray-100"
            >
              <div className="h-32 bg-sky-50 flex items-center justify-center relative">
                {/* 타입 뱃지 */}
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
                  <span>作成者(제작자): {quiz.author}</span>
                  <span className="bg-gray-50 px-2 py-1 rounded-md text-gray-500">
                    ▶ {quiz.plays}回 プレイ
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
