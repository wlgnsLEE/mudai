"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  Mail,
  Lock,
  User,
  Home,
  Sparkles,
  LogIn,
  UserPlus,
  Upload,
  Camera,
  SquarePen,
  ChevronsRight,
  ChevronRight,
} from "lucide-react";
import { CustomAlert } from "@/components/custom_alert";

export default function LoginPage() {
  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info" as "success" | "error" | "info",
    onConfirm: () => {},
  });

  const closeAlert = () =>
    setAlertConfig((prev) => ({ ...prev, isOpen: false }));

  const showAlert = (options: {
    title: string;
    message: string;
    type?: "success" | "error" | "info";
    onConfirm?: () => void;
  }) => {
    setAlertConfig({
      isOpen: true,
      title: options.title,
      message: options.message,
      type: options.type || "info",
      onConfirm: options.onConfirm || closeAlert,
    });
  };

  // 소셜 로그인 실행 함수 (기존 코드의 handleAuth 밑에 추가!)
  const handleOAuthLogin = async (
    provider: "google" | "apple" | "x" | "custom:line",
  ) => {
    let additionalQueryParams = {};

    if (provider === "google") {
      // 구글: 강제로 계정 선택 화면을 띄우도록 명령
      additionalQueryParams = {
        prompt: "select_account",
      };
    } else if (provider === "x") {
      // X(트위터)에게 강제 로그인을 요청해 보는 파라미터 (최신 버전에선 무시될 확률이 있음)
      additionalQueryParams = { force_login: "true" };
    }

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: provider,
        options: {
          // 인증이 끝나면 다시 돌아올 페이지 (우리는 홈 화면으로 쏨!)
          redirectTo: `${window.location.origin}/`,
          queryParams: additionalQueryParams,
        },
      });

      if (error) throw error;
    } catch (error: any) {
      console.error("Social login error:", error);
      showAlert({
        title: "エラー",
        message: error.message || "ソーシャルログインに失敗しました。",
        type: "error",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-back flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Main Container */}
      <div className="w-full max-w-md relative z-10">
        {/* Back to Home Button */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="mb-6 flex justify-center"
        >
          <Link
            href="/"
            className="group flex items-center gap-2 bg-white backdrop-blur-md px-5 py-2.5 rounded-full text-slate-700 font-bold hover:bg-white/30 transition-all shadow-xl overflow-hidden dark:bg-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-400 dark:hover:text-zinc-700"
          >
            <Home className="w-4 h-4 block origin-center transition-transform duration-500 ease-in-out group-hover:translate-x-[3.5em] group-hover:rotate-360 group-hover:scale-160 group-hover:fill-current" />
            <span className="block ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-y-[5em]">
              ホームへ戻る
            </span>
          </Link>
        </motion.div>

        {/* Auth Card */}
        <motion.div
          className="w-full max-w-md bg-white/95 dark:bg-zinc-700 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden"
          initial={{ scale: 0.95, y: 30, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          {/* Header */}
          <div className="relative bg-gradient-to-br from-blue-500 via-cyan-500 to-sky-500 dark:from-zinc-100 dark:via-zinc-300 dark:to-zinc-500 p-8 text-center">
            <motion.div
              className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-md rounded-full mb-4 border-4 border-white/50 dark:bg-zinc-500/30 dark:border-zinc-500/40"
              key="login-icon"
              initial={{ rotateY: 90, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              <LogIn className="w-10 h-10 text-white dark:text-zinc-600" />
            </motion.div>
            <h1 className="text-3xl font-black text-white dark:text-zinc-600 mb-2 tracking-tight">
              ログイン
            </h1>
            <p className="text-sm text-white/90 dark:text-zinc-600/90 font-medium">
              おかえりなさい！Mudaiへようこそ
            </p>
          </div>

          {/* Social Login */}
          <div className="p-8 space-y-5">
            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-gray-200"></div>
              <span className="flex-shrink-0 mx-4 text-gray-400 dark:text-zinc-300 text-xs font-bold">
                簡単にソーシャルアカウントで
              </span>
              <div className="flex-grow border-t border-gray-200"></div>
            </div>

            <div className="flex flex-col gap-4 mt-4">
              {/* 구글 로그인 */}
              <button
                type="button"
                onClick={() => handleOAuthLogin("google")}
                className="flex items-center justify-center gap-3 w-full bg-white border border-gray-200 text-gray-700 font-bold py-2.5 rounded-xl shadow-sm hover:bg-gray-50 transition-all cursor-pointer"
              >
                <img
                  src="https://www.svgrepo.com/show/475656/google-color.svg"
                  className="w-7 h-7"
                  alt="Google"
                />
                Googleで続ける
              </button>

              {/* ✖️ X (Twitter) 로그인 */}
              <div className="relative group w-full">
                <button
                  type="button"
                  onClick={() => handleOAuthLogin("x")}
                  className="flex items-center justify-center gap-3 w-full bg-[#000000] text-white font-bold py-3.5 rounded-xl shadow-sm hover:bg-gray-800 transition-all cursor-pointer"
                >
                  <img
                    src="/logos/x_base.png"
                    alt="X Logo"
                    className="w-6.5 h-6.5 object-cover block"
                  />
                  Xで続ける
                </button>

                <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-max px-3 py-2 bg-gray-700 text-white text-[11px] font-bold rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10 pointer-events-none shadow-xl">
                  別のアカウントを使用する場合は、先にブラウザでXからログアウトしてください。
                  {/* 말풍선 아래쪽 뾰족한 꼬리 부분 */}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 border-[5px] border-transparent border-t-gray-700"></div>
                </div>
              </div>

              <button
                type="button"
                // 🚀 TS 에러를 막기 위해 'custom:line' as any 로 처리
                onClick={() => handleOAuthLogin("custom:line" as any)}
                className="group flex items-center justify-center gap-3 w-full bg-[#06C755] text-white font-bold py-1.5 rounded-xl shadow-sm hover:bg-[#05b34d] transition-all duration-0 cursor-pointer"
              >
                {/* 라인 로고 (SVG) */}
                <img
                  src="/logos/line_base.png"
                  alt="LINE Logo"
                  className="w-10 h-10 object-cover block group-hover:hidden"
                />
                <img
                  src="/logos/line_hover.png"
                  alt="LINE Logo"
                  className="w-10 h-10 object-contain hidden group-hover:block"
                />
                LINEで続ける
              </button>
            </div>
          </div>
        </motion.div>

        {/* Bottom Decorative Element */}
        {/* <motion.div
          className="mt-8 flex justify-center items-center gap-2 text-white/80 text-sm font-medium"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Sparkles className="w-4 h-4 text-yellow-300" />
          <span>安全で簡単なログイン</span>
        </motion.div> */}
      </div>
      <CustomAlert
        isOpen={alertConfig.isOpen}
        onClose={closeAlert}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        onConfirm={alertConfig.onConfirm}
      />
    </div>
  );
}
