"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLogin, setIsLogin] = useState(true); // true면 로그인 화면, false면 회원가입 화면
  const [loading, setLoading] = useState(false);

  // 🚀 로그인 / 회원가입 처리 함수
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // [로그인 로직]
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        alert("ログインしました！ (로그인 성공!)");
        router.push("/"); // 메인 화면으로 이동
      } else {
        // [회원가입 로직]
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        alert("登録が完了しました！ (회원가입 성공!)");
        setIsLogin(true); // 가입 성공하면 로그인 화면으로 전환
      }
    } catch (error: any) {
      console.error("Auth error:", error);
      alert(error.message || "エラーが発生しました。(에러가 발생했습니다.)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
        <h1 className="text-2xl font-extrabold text-gray-800 text-center mb-6">
          {isLogin ? "ログイン (로그인)" : "新規登録 (회원가입)"}
        </h1>

        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-500 mb-1">
              メールアドレス (이메일)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@email.com"
              required
              className="w-full bg-gray-50 border-2 border-gray-100 focus:border-sky-400 rounded-xl px-4 py-3 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-500 mb-1">
              パスワード (비밀번호 - 6자리 이상)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full bg-gray-50 border-2 border-gray-100 focus:border-sky-400 rounded-xl px-4 py-3 outline-none transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-sky-500 hover:bg-sky-600 disabled:bg-sky-300 text-white font-bold py-3 rounded-xl transition-all shadow-md mt-4"
          >
            {loading
              ? "処理中... (처리 중...)"
              : isLogin
                ? "ログイン (로그인)"
                : "登録する (가입하기)"}
          </button>
        </form>

        {/* 로그인 <-> 회원가입 화면 전환 버튼 */}
        <div className="mt-6 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm font-bold text-sky-500 hover:text-sky-600"
          >
            {isLogin
              ? "アカウントをお持ちでない方はこちら (계정이 없으신가요?)"
              : "すでにアカウントをお持ちの方はこちら (이미 계정이 있으신가요?)"}
          </button>
        </div>

        <div className="mt-4 text-center">
          <Link
            href="/"
            className="text-sm font-bold text-gray-400 hover:text-gray-600"
          >
            ← ホームに戻る (홈으로 돌아가기)
          </Link>
        </div>
      </div>
    </main>
  );
}
