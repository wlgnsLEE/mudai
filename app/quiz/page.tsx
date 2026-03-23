import React from "react";

export default function QuizPage() {
  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 font-sans">
      {/* 상단: 상태창 (연속 정답 & 아바타) */}
      <div className="w-full max-w-md flex justify-between items-center mb-6">
        <div className="bg-white px-4 py-2 rounded-full shadow-sm text-sm font-bold text-sky-500">
          🔥 連続正解: 3 (연속 정답: 3)
        </div>
        <div className="w-10 h-10 bg-orange-200 rounded-full flex items-center justify-center text-xl shadow-sm">
          🐶
        </div>
      </div>

      <div className="max-w-md w-full bg-white rounded-3xl shadow-sm p-8 text-center">
        {/* 퀴즈 진행도 / 타이틀 */}
        <h2 className="text-gray-400 text-sm font-bold mb-4 tracking-widest">
          QUESTION 4
        </h2>

        {/* 퀴즈 이미지 영역 (지금은 가짜 박스) */}
        <div className="w-full h-56 bg-gray-100 rounded-2xl mb-6 flex items-center justify-center border-2 border-dashed border-gray-200">
          <span className="text-gray-400 font-medium">
            画像が入る場所 (이미지 영역)
          </span>
        </div>

        {/* 힌트 버튼 */}
        <div className="flex justify-end mb-2">
          <button className="text-sm text-sky-500 hover:text-sky-600 font-bold transition-colors">
            💡 ヒントを使う (힌트 사용)
          </button>
        </div>

        {/* 정답 입력창 */}
        <input
          type="text"
          placeholder="答えを入力してね"
          className="w-full bg-gray-50 border-2 border-gray-100 focus:border-sky-400 focus:bg-white rounded-2xl px-4 py-4 mb-4 outline-none transition-all text-center text-lg font-bold text-gray-700 placeholder-gray-300"
        />

        {/* 제출 버튼 */}
        <button className="w-full bg-sky-500 hover:bg-sky-600 text-white font-bold py-4 px-4 rounded-2xl transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-1">
          解答する (정답 제출)
        </button>
      </div>
    </main>
  );
}
