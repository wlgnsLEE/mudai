"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  // 🚀 새로 추가된 상태들 (닉네임, 프로필 사진 파일, 사진 미리보기)
  const [nickname, setNickname] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState("");

  // 📷 사진 선택했을 때 미리보기 띄워주는 함수
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file)); // 임시 주소 만들어서 화면에 띄우기
    }
  };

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
        alert("ログインしました！");
        router.push("/");
      } else {
        // [회원가입 로직]
        let avatarUrl = "";

        // 1. 프로필 사진을 선택했다면 스토리지에 먼저 업로드!
        if (avatarFile) {
          const fileExt = avatarFile.name.split(".").pop();
          const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;

          const { error: uploadError } = await supabase.storage
            .from("avatars") // 아까 만든 avatars 버킷에 업로드
            .upload(fileName, avatarFile);

          if (uploadError) throw uploadError;

          // 업로드된 사진의 공개 주소 가져오기
          const { data } = supabase.storage
            .from("avatars")
            .getPublicUrl(fileName);
          avatarUrl = data.publicUrl;
        }

        // 2. 가입할 때 유저 정보(metadata)에 닉네임과 사진 주소 같이 묶어서 보내기
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              nickname: nickname || email.split("@")[0], // 닉네임 안 적었으면 이메일 앞부분 사용
              avatar_url: avatarUrl,
            },
          },
        });

        if (error) throw error;
        alert("登録が完了しました！");
        setIsLogin(true);
      }
    } catch (error: any) {
      console.error("Auth error:", error);

      // 🚀 핵심: DB에서 닉네임 중복 때문에 튕겨낸 에러를 가로채서 문구 바꾸기!
      if (error.message?.includes("Database error saving new user")) {
        alert(
          "すでに存在するニックネームです。別のニックネームを選択してください。",
        );
      } else {
        // 그 외의 다른 에러들 (비밀번호가 짧다거나, 이메일 형식이 틀렸다거나)
        alert(error.message || "エラーが発生しました。(에러가 발생했습니다.)");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
        <h1 className="text-2xl font-extrabold text-gray-800 text-center mb-6">
          {isLogin ? "ログイン" : "新規登録"}
        </h1>

        <form onSubmit={handleAuth} className="space-y-4">
          {/* 💡 회원가입 모드일 때만 보이는 프로필 정보 입력칸 */}
          {!isLogin && (
            <div className="p-4 bg-sky-50 rounded-2xl mb-4 border border-sky-100 space-y-4">
              <label className="block text-sm font-bold text-gray-500 mb-1">
                アイコン
              </label>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-white border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
                  {avatarPreview ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={avatarPreview}
                      alt="preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl">👤</span>
                  )}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-sky-100 file:text-sky-700 hover:file:bg-sky-200"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-500 mb-1">
                  ニックネーム
                </label>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="ニックネームを入力"
                  className="w-full bg-white border-2 border-gray-100 focus:border-sky-400 rounded-xl px-4 py-2 outline-none transition-all"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-gray-500 mb-1">
              メールアドレス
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
            {loading ? "処理中..." : isLogin ? "ログイン" : "登録する"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm font-bold text-sky-500 hover:text-sky-600"
          >
            {isLogin
              ? "アカウントをお持ちでない方はこちら"
              : "すでにアカウントをお持ちの方はこちら"}
          </button>
        </div>
        <div className="mt-4 text-center">
          <Link
            href="/"
            className="text-sm font-bold text-gray-400 hover:text-gray-600"
          >
            ← ホームに戻る
          </Link>
        </div>
      </div>
    </main>
  );
}
