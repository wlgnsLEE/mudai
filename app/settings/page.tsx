"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import Link from "next/link";

export default function SettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  // 수정할 정보 상태들
  const [nickname, setNickname] = useState("");
  const [avatarPreview, setAvatarPreview] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");

  //   useEffect(() => {
  //     const getUser = async () => {
  //       const {
  //         data: { session },
  //       } = await supabase.auth.getSession();
  //       if (!session) {
  //         alert("ログインが必要です。(로그인이 필요합니다.)");
  //         router.push("/login");
  //         return;
  //       }
  //       const currentUser = session.user;
  //       setUser(currentUser);
  //       setNickname(currentUser.user_metadata?.nickname || "");
  //       setAvatarPreview(currentUser.user_metadata?.avatar_url || "");
  //       setNewEmail(currentUser.email || "");
  //       setLoading(false);
  //     };
  //     getUser();
  //   }, [router]);
  useEffect(() => {
    const getUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        alert("ログインが必要です。(로그인이 필요합니다.)");
        router.push("/login");
        return;
      }

      const currentUser = session.user;
      setUser(currentUser);
      setNewEmail(currentUser.email || "");

      // 🚀 핵심: profiles 테이블에서 내 프로필 정보 가져오기!
      const { data: profileData, error } = await supabase
        .from("profiles")
        .select("nickname, avatar_url")
        .eq("id", currentUser.id)
        .single();

      if (profileData) {
        setNickname(profileData.nickname || "");
        setAvatarPreview(profileData.avatar_url || "");
      }

      setLoading(false);
    };
    getUser();
  }, [router]);

  // 프로필(닉네임, 사진) 업데이트
  // 프로필(닉네임, 사진) 업데이트
  const updateProfile = async () => {
    try {
      // 1. 닉네임 중복 검사 (아까 고친 정석 RPC 함수 사용!)
      // (기존 닉네임이랑 다를 때만 검사)
      const { data: currentProfile } = await supabase
        .from("profiles")
        .select("nickname")
        .eq("id", user.id)
        .single();

      if (nickname !== currentProfile?.nickname) {
        const { data: isDuplicate } = await supabase.rpc(
          "check_nickname_exists",
          { checking_nickname: nickname },
        );
        if (isDuplicate) {
          alert(
            "すでに使用されているニックネームです。(이미 사용 중인 닉네임입니다.)",
          );
          return;
        }
      }

      let avatarUrl = avatarPreview;

      // 2. 새 사진이 선택되었다면 스토리지에 업로드
      if (avatarFile) {
        const fileExt = avatarFile.name.split(".").pop();
        const fileName = `${user.id}_${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from("avatars")
          .upload(fileName, avatarFile);

        if (uploadError) throw uploadError;
        const { data } = supabase.storage
          .from("avatars")
          .getPublicUrl(fileName);
        avatarUrl = data.publicUrl;
      }

      // 🚀 3. 핵심: profiles 테이블을 직접 업데이트!
      const { error } = await supabase
        .from("profiles")
        .update({
          nickname: nickname,
          avatar_url: avatarUrl,
        })
        .eq("id", user.id);

      if (error) throw error;

      alert("プロフィールが更新されました！ ✨ (프로필이 업데이트되었습니다!)");

      // 메인 화면으로 돌아가기 (선택사항)
      // router.push('/');
    } catch (error: any) {
      console.error("업데이트 에러:", error);
      alert(
        "エラーが発生しました。(에러가 발생했습니다: " + error.message + ")",
      );
    }
  };

  // 이메일 변경 (Supabase는 보안상 새 이메일로 확인 메일을 보냄)
  const updateEmail = async () => {
    const { error } = await supabase.auth.updateUser({ email: newEmail });
    if (error) alert(error.message);
    else
      alert("이메일 변경 확인 메일을 보냈습니다. 새 이메일함을 확인해주세요!");
  };

  // 비밀번호 변경
  const updatePassword = async () => {
    if (newPassword.length < 6)
      return alert("비밀번호는 6자리 이상이어야 합니다.");
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) alert(error.message);
    else alert("비밀번호가 변경되었습니다!");
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center font-bold text-gray-500">
        読み込み中...
      </div>
    );

  return (
    <main className="min-h-screen bg-gray-50 p-6 font-sans">
      <div className="max-w-xl mx-auto space-y-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-extrabold text-gray-800">設定 (설정)</h1>
          <Link
            href="/"
            className="text-sm font-bold text-gray-400 hover:text-gray-600"
          >
            ← 戻る
          </Link>
        </div>

        {/* 1. 프로필 수정 섹션 */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
          <h2 className="font-bold text-gray-700 border-b pb-2">
            プロフィール (프로필)
          </h2>
          <div className="flex flex-col items-center gap-4">
            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-sky-50 shadow-inner bg-gray-100 flex items-center justify-center text-3xl">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                "👤"
              )}
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setAvatarFile(file);
                  setAvatarPreview(URL.createObjectURL(file));
                }
              }}
              className="text-xs file:bg-sky-50 file:border-0 file:rounded-full file:px-4 file:py-2 file:text-sky-600 font-bold cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">
              ニックネーム (닉네임)
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full bg-gray-50 border-2 border-gray-100 focus:border-sky-400 rounded-xl px-4 py-2 outline-none"
            />
          </div>
          <button
            onClick={updateProfile}
            className="w-full bg-sky-500 text-white font-bold py-3 rounded-xl hover:bg-sky-600 transition-all"
          >
            プロフィール保存 (저장하기)
          </button>
        </div>

        {/* 2. 계정 보안 섹션 */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
          <h2 className="font-bold text-gray-700 border-b pb-2">
            アカウント (계정 보안)
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">
                メールアドレス (이메일)
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="flex-1 bg-gray-50 border-2 border-gray-100 focus:border-sky-400 rounded-xl px-4 py-2 outline-none"
                />
                <button
                  onClick={updateEmail}
                  className="bg-gray-800 text-white px-4 rounded-xl text-sm font-bold"
                >
                  変更
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">
                新しいパスワード (새 비밀번호)
              </label>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="flex-1 bg-gray-50 border-2 border-gray-100 focus:border-sky-400 rounded-xl px-4 py-2 outline-none"
                />
                <button
                  onClick={updatePassword}
                  className="bg-gray-800 text-white px-4 rounded-xl text-sm font-bold"
                >
                  変更
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
