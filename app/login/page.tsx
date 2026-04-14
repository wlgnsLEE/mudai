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
} from "lucide-react";
import { CustomAlert } from "../../components/custom_alert";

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

  // 🚀 핵심 로그인 & 회원가입 로직 (에러 핸들링까지 100% 완벽 유지)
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 flex flex-col items-center justify-center p-4 font-sans relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-10 left-10 w-72 h-72 bg-white/10 rounded-full blur-3xl"
          animate={{ x: [0, 50, 0], y: [0, 50, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-10 right-10 w-96 h-96 bg-pink-300/20 rounded-full blur-3xl"
          animate={{ x: [0, -50, 0], y: [0, -30, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* Main Container */}
      <div className="w-full max-w-md relative z-10">
        {/* Back to Home Button */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex justify-center"
        >
          <Link
            href="/"
            className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-5 py-2.5 rounded-full text-white font-bold hover:bg-white/30 transition-all shadow-lg"
          >
            <Home className="w-4 h-4" />
            <span>ホームに戻る (홈으로)</span>
          </Link>
        </motion.div>

        {/* Auth Card */}
        <motion.div
          className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/50"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 text-white mb-4 shadow-lg"
              key={isLogin ? "login-icon" : "signup-icon"}
              initial={{ rotateY: 90, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              {isLogin ? (
                <LogIn className="w-8 h-8" />
              ) : (
                <UserPlus className="w-8 h-8" />
              )}
            </motion.div>
            <h1 className="text-3xl font-black text-gray-800 tracking-tight">
              {isLogin ? "ログイン" : "新規登録"}
            </h1>
            <p className="text-sm text-gray-500 mt-2 font-medium">
              {isLogin
                ? "おかえりなさい！Mudaiへようこそ"
                : "新しくアカウントを作成して始めよう"}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-5">
            {/* 💡 회원가입 시에만 나타나는 확장 영역 (애니메이션 적용) */}
            <AnimatePresence>
              {!isLogin && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="bg-purple-50 border border-purple-100 p-5 rounded-2xl mb-2 space-y-5">
                    {/* Avatar Upload */}
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-2 flex items-center gap-1">
                        <Camera className="w-3 h-3" />
                        アイコン (프로필 사진)
                      </label>
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-full border-2 border-dashed border-purple-300 bg-white flex items-center justify-center overflow-hidden shadow-inner">
                          {avatarPreview ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={avatarPreview}
                              alt="preview"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User className="w-6 h-6 text-purple-300" />
                          )}
                        </div>
                        <label className="cursor-pointer bg-white hover:bg-purple-100 text-purple-600 font-bold text-xs py-2 px-4 rounded-xl transition-all border border-purple-200 flex items-center gap-2 shadow-sm">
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
                      <label className="block text-xs font-bold text-gray-500 mb-1">
                        ニックネーム (닉네임)
                      </label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
                        <input
                          type="text"
                          value={nickname}
                          onChange={(e) => setNickname(e.target.value)}
                          placeholder="省略時はメールアドレスを使用"
                          className="w-full bg-white border-2 border-purple-100 focus:border-purple-400 rounded-xl py-3 pl-11 pr-4 outline-none transition-all font-medium text-sm text-gray-700"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Email Field */}
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                メールアドレス (이메일)
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@email.com"
                  required
                  className="w-full bg-gray-50 border-2 border-gray-200 focus:border-purple-400 focus:bg-white rounded-xl py-3.5 pl-12 pr-4 outline-none transition-all font-medium text-gray-700"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                パスワード (비밀번호)
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-gray-50 border-2 border-gray-200 focus:border-purple-400 focus:bg-white rounded-xl py-3.5 pl-12 pr-4 outline-none transition-all font-medium text-gray-700"
                />
              </div>
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-black text-lg py-4 rounded-xl shadow-xl flex items-center justify-center gap-2 mt-2 transition-all"
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
            >
              {loading ? (
                <>
                  <motion.div
                    className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full"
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
                "ログインする"
              ) : (
                "登録して始める"
              )}
            </motion.button>

            {/* Toggle Login/Signup */}
            <div className="text-center pt-4 mt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setAvatarPreview("");
                  setAvatarFile(null);
                  setNickname("");
                }}
                className="text-sm font-bold text-purple-600 hover:text-purple-700 transition-colors"
              >
                {isLogin
                  ? "アカウントをお持ちでない方はこちら →"
                  : "すでにアカウントをお持ちの方はこちら →"}
              </button>
            </div>
          </form>
        </motion.div>

        {/* Bottom Decorative Element */}
        <motion.div
          className="mt-8 flex justify-center items-center gap-2 text-white/80 text-sm font-medium"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Sparkles className="w-4 h-4 text-yellow-300" />
          <span>安全で簡単なログイン</span>
        </motion.div>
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
