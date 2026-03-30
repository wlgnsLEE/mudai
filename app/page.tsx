"use client";

import React from "react";
import Link from "next/link"; // 이 줄을 맨 위에 추가!

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function Home() {
  const [user, setUser] = useState<any>(null);

  // 화면이 켜질 때 로그인 상태 확인하기
  useEffect(() => {
    // 1. 처음에 현재 로그인된 정보 가져오기
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // 2. 로그인/로그아웃 할 때마다 자동으로 화면 업데이트 해주는 감지기 켜기
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // 로그아웃 버튼 눌렀을 때 실행될 함수
  const handleLogout = async () => {
    await supabase.auth.signOut();
    alert("ログアウトしました！ (로그아웃 되었습니다!)");
  };
  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 font-sans">
      <div className="absolute top-4 right-4 flex items-center gap-4">
        {user ? (
          // 로그인 했을 때 보이는 화면
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-gray-600 bg-white px-3 py-1.5 rounded-full shadow-sm border border-gray-100">
              {user.email} 님
            </span>
            <Link
              href="/my-quizzes"
              className="text-sm font-bold text-sky-500 bg-sky-50 hover:bg-sky-100 px-4 py-1.5 rounded-full transition-colors border border-sky-100"
            >
              私のクイズ (내 퀴즈)
            </Link>
            <button
              onClick={handleLogout}
              className="text-xs font-bold text-gray-400 hover:text-red-500 transition-colors"
            >
              ログアウト (로그아웃)
            </button>
          </div>
        ) : (
          // 로그인 안 했을 때 보이는 화면
          <Link
            href="/login"
            className="text-sm font-bold text-sky-500 bg-sky-50 hover:bg-sky-100 px-4 py-2 rounded-full transition-colors border border-sky-100"
          >
            ログイン / 登録 (로그인 / 가입)
          </Link>
        )}
      </div>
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
            href="login"
            className="text-sky-500 hover:underline mt-1 inline-block"
          >
            ログイン / 新規登録
          </a>
        </div>
      </div>
    </main>
  );
}
