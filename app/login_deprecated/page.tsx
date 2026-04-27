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
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  // 🚀 기존 기능: 닉네임, 프로필 사진 파일, 사진 미리보기 상태 유지
  const [nickname, setNickname] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState("");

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

  // 📷 사진 선택했을 때 미리보기 띄워주는 함수 (유지)
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  // 핵심 로그인 & 회원가입 로직 (에러 핸들링까지 100% 완벽 유지)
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
        showAlert({
          title: "ログイン成功",
          message: "ログインしました！",
          type: "success",
          onConfirm: () => {
            closeAlert();
            router.push("/"); // 확인 누르면 홈으로 이동
          },
        });
      } else {
        // [회원가입 로직]
        let avatarUrl = "";

        // 1. 프로필 사진 업로드
        if (avatarFile) {
          const fileExt = avatarFile.name.split(".").pop();
          const fileName = `${Date.now()}_${Math.random()
            .toString(36)
            .substring(7)}.${fileExt}`;

          const { error: uploadError } = await supabase.storage
            .from("avatars")
            .upload(fileName, avatarFile);

          if (uploadError) throw uploadError;

          const { data } = supabase.storage
            .from("avatars")
            .getPublicUrl(fileName);
          avatarUrl = data.publicUrl;
        }

        // 2. 유저 정보(metadata)와 함께 가입
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              nickname: nickname || email.split("@")[0],
              avatar_url: avatarUrl,
            },
          },
        });

        if (error) throw error;
        showAlert({
          title: "登録完了",
          message: "登録が完了しました！",
          type: "success",
          onConfirm: () => {
            closeAlert();
            setIsLogin(true); // 확인 누르면 로그인 폼으로 변경
          },
        });
      }
    } catch (error: any) {
      console.error("Auth error:", error);

      // 💡 DB에서 닉네임 중복 때문에 튕겨낸 에러를 가로채기!
      if (error.message?.includes("Database error saving new user")) {
        showAlert({
          title: "注意",
          message:
            "すでに存在するニックネームです。別のニックネームを選択してください。",
          type: "error",
        });
      } else {
        showAlert({
          title: "エラー",
          message: error.message || "エラーが発生しました。",
          type: "error",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // 소셜 로그인 실행 함수 (기존 코드의 handleAuth 밑에 추가!)
  const handleOAuthLogin = async (
    provider: "google" | "apple" | "x" | "custom:line",
  ) => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: provider,
        options: {
          // 인증이 끝나면 다시 돌아올 페이지 (우리는 홈 화면으로 쏨!)
          redirectTo: `${window.location.origin}/`,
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
    <div className="min-h-screen bg-gradient-to-br from-white via-sky-50/20 to-slate-50 flex flex-col items-center justify-center p-4 relative overflow-hidden">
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
            className="group flex items-center gap-2 bg-white backdrop-blur-md px-5 py-2.5 rounded-full text-slate-700 font-bold hover:bg-white/30 transition-all shadow-xl overflow-hidden"
          >
            <Home className="w-4 h-4 block origin-center transition-transform duration-500 ease-in-out group-hover:translate-x-[3.5em] group-hover:rotate-360 group-hover:scale-160 group-hover:fill-current" />
            <span className="block ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-y-[5em]">
              ホームへ戻る
            </span>
          </Link>
        </motion.div>

        {/* Auth Card */}
        <motion.div
          className="w-full max-w-md bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden"
          initial={{ scale: 0.95, y: 30, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          {/* Header */}
          <div className="relative bg-gradient-to-br from-blue-500 via-cyan-500 to-sky-500 p-8 text-center">
            <motion.div
              className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-md rounded-full mb-4 border-4 border-white/50"
              key={isLogin ? "login-icon" : "signup-icon"}
              initial={{ rotateY: 90, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              {isLogin ? (
                <LogIn className="w-10 h-10 text-white" />
              ) : (
                <UserPlus className="w-10 h-10 text-white" />
              )}
            </motion.div>
            <h1 className="text-3xl font-black text-white mb-2 tracking-tight">
              {isLogin ? "ログイン" : "新規登録"}
            </h1>
            <p className="text-sm text-white/90 font-medium">
              {isLogin
                ? "おかえりなさい！Mudaiへようこそ"
                : "新しくアカウントを作成して始めよう"}
            </p>
          </div>

          <form onSubmit={handleAuth} className="p-8 space-y-5">
            {/* 💡 회원가입 시에만 나타나는 확장 영역 (애니메이션 적용) */}
            <AnimatePresence>
              {!isLogin && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="bg-gradient-to-br from-cyan-50 to-sky-50 border-2 border-sky-100 p-5 rounded-2xl mb-2 space-y-5">
                    {/* Avatar Upload */}
                    <div>
                      <label className="block text-xs font-bold text-sky-700 mb-2 flex items-center gap-2">
                        <Camera className="w-3 h-3" />
                        アイコン
                      </label>
                      <div className="flex items-center gap-5">
                        <div className="w-20 h-20 rounded-full border-3 border-white bg-gray-300 flex items-center justify-center overflow-hidden shadow-inner">
                          {avatarPreview ? (
                            <img
                              src={avatarPreview}
                              alt="preview"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User className="w-6 h-6 text-white" />
                          )}
                        </div>
                        <label className="cursor-pointer bg-white hover:bg-sky-100 text-gray-600 font-bold text-xs py-2 px-4 rounded-xl transition-all border border-sky-200 flex items-center gap-2 shadow-sm">
                          <Upload className="w-3 h-3" />
                          画像を選択
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarChange}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    {/* Nickname Input */}
                    <div className="relative">
                      <label className="block text-xs font-bold text-sky-700 mb-2 flex items-center gap-2">
                        <User className="w-4 h-4" />
                        ニックネーム
                      </label>
                      <div className="relative">
                        <ChevronRight className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-700/70" />
                        <input
                          type="text"
                          value={nickname}
                          onChange={(e) => setNickname(e.target.value)}
                          placeholder="省略時はメールアドレスを使用"
                          className="w-full bg-white border-2 border-sky-200 focus:border-sky-500 rounded-xl py-3 pl-8 sm:pl-10 pr-4 outline-none transition-all font-medium text-xs sm:text-sm text-gray-700"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Email Field */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-2 flex items-center gap-2">
                <Mail className="w-4 h-4" />
                メールアドレス
              </label>
              <div className="relative">
                <ChevronRight className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-5 sm:w-5 sm:h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@email.com"
                  required
                  className="w-full bg-gray-50 border-2 border-gray-200 focus:border-sky-500 focus:bg-white rounded-xl py-3.5 pl-8 sm:pl-10 pr-4 outline-none transition-all font-medium text-gray-700"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-2 flex items-center gap-2">
                <Lock className="w-4 h-4" />
                パスワード
              </label>
              <div className="relative">
                <ChevronRight className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-gray-50 border-2 border-gray-200 focus:border-sky-400 focus:bg-white rounded-xl py-3.5 pl-8 sm:pl-10 pr-4 outline-none transition-all font-medium text-gray-700"
                />
              </div>
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-br from-cyan-500 to-sky-500 hover:from-cyan-600 hover:to-sky-600 disabled:from-gray-400 disabled:to-gray-400 text-white font-black text-lg py-4 rounded-xl shadow-xl flex items-center justify-center gap-2 mt-2 transition-all cursor-pointer"
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
            >
              {loading ? (
                <>
                  <motion.div
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  />
                  <span>処理中...</span>
                </>
              ) : isLogin ? (
                <>
                  <LogIn className="w-5 h-5" />
                  ログインする
                </>
              ) : (
                <>
                  <UserPlus className="w-5 h-5" />
                  登録して始める
                </>
              )}
            </motion.button>

            {/* Social Login */}
            <div className="mt-6">
              <div className="relative flex items-center py-2">
                <div className="flex-grow border-t border-gray-200"></div>
                <span className="flex-shrink-0 mx-4 text-gray-400 text-xs font-bold">
                  またはソーシャルアカウントで
                </span>
                <div className="flex-grow border-t border-gray-200"></div>
              </div>

              <div className="flex flex-col gap-3 mt-4">
                {/* 🔴 구글 로그인 */}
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
                <button
                  type="button"
                  onClick={() => handleOAuthLogin("x")}
                  className="flex items-center justify-center gap-3 w-full bg-[#000000] text-white font-bold py-3.5 rounded-xl shadow-sm hover:bg-gray-800 transition-all cursor-pointer"
                >
                  <img
                    src="/logos/x_base.png"
                    alt="X Logo"
                    className="w-6.5 h-6.5 object-cover block group-hover:hidden"
                  />
                  Xで続ける
                </button>

                <button
                  type="button"
                  // 🚀 TS 에러를 막기 위해 'custom:line' as any 로 처리
                  onClick={() => handleOAuthLogin("custom:line" as any)}
                  className="group flex items-center justify-center gap-3 w-full bg-[#06C755] text-white font-bold py-1.5 rounded-xl shadow-sm hover:bg-[#05b34d] transition-all cursor-pointer"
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

            {/* Toggle Login/Signup */}
            <div className="text-center pt-4 mt-2 border-t border-gray-100">
              <motion.button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setAvatarPreview("");
                  setAvatarFile(null);
                  setNickname("");
                }}
                className="text-sm font-bold text-cyan-600 hover:text-cyan-700 transition-colors"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.95 }}
              >
                {isLogin
                  ? "アカウントをお持ちでない方はこちら →"
                  : "すでにアカウントをお持ちの方はこちら →"}
              </motion.button>
            </div>
          </form>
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
