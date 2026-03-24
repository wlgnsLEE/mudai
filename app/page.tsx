import React from "react";
import Link from "next/link"; // 이 줄을 맨 위에 추가!

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 font-sans">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-sm p-10 text-center">
        <h1 className="text-5xl font-extrabold text-gray-800 tracking-tight mb-3">
          Mudai
        </h1>
        <p className="text-gray-500 text-sm mb-10 font-medium">
          みんなで楽しむクイズプラットフォーム
          <br />
          (모두가 즐기는 퀴즈 플랫폼)
        </p>

        <div className="space-y-4">
          {/* button을 Link로 감싸서 /quiz로 이동하게 만듦 */}
          <Link
            href="/list"
            className="block w-full bg-sky-500 hover:bg-sky-600 text-white font-bold py-4 px-4 rounded-2xl transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-1"
          >
            クイズを始める (퀴즈 시작하기)
          </Link>

          <Link
            href="/create"
            className="block w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-4 px-4 rounded-2xl transition-all duration-200"
          >
            クイズを作る (퀴즈 만들기)
          </Link>
        </div>

        <div className="mt-8 text-xs text-gray-400">
          <p>ログインして記録を保存しよう</p>
          <a
            href="#"
            className="text-sky-500 hover:underline mt-1 inline-block"
          >
            ログイン / 新規登録
          </a>
        </div>
      </div>
    </main>
  );
}
