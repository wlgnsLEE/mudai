"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Home,
  User,
  Mail,
  Lock,
  Camera,
  Save,
  Shield,
  Edit3,
  Check,
  AlertCircle,
  ChevronRight,
} from "lucide-react";
import { CustomAlert } from "@/components/custom_alert";
import Loader from "@/components/loader";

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

  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info" as "success" | "error" | "info",
    onConfirm: () => {},
  });

  const closeAlert = () =>
    setAlertConfig((prev) => ({ ...prev, isOpen: false }));

  // 알림창을 편리하게 띄우기 위한 함수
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

  // 🚀 1. 유저 정보 및 프로필 가져오기 (기존 기능 100% 유지)
  useEffect(() => {
    const getUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        showAlert({
          title: "ログインが必要",
          message: "ログインが必要です。",
          type: "info",
          onConfirm: () => {
            closeAlert();
            router.push("/login"); // 확인을 누르면 로그인 페이지로 이동
          },
        });
        return;
      }

      const currentUser = session.user;
      setUser(currentUser);
      setNewEmail(currentUser.email || "");

      // profiles 테이블에서 내 프로필 정보 가져오기!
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

  // 🚀 2. 프로필(닉네임, 사진) 업데이트 (중복검사 및 스토리지 업로드 유지)
  const updateProfile = async () => {
    try {
      // 닉네임 중복 검사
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
          showAlert({
            title: "注意",
            message: "すでに使用されているニックネームです。",
            type: "info",
          });
          return;
        }
      }

      let avatarUrl = avatarPreview;

      // 새 사진 업로드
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

      // profiles 테이블 업데이트
      const { error } = await supabase
        .from("profiles")
        .update({
          nickname: nickname,
          avatar_url: avatarUrl,
        })
        .eq("id", user.id);

      if (error) throw error;

      showAlert({
        title: "更新完了",
        message: "プロフィールが更新されました！",
        type: "success",
      });
    } catch (error: any) {
      console.error("업데이트 에러:", error);
      showAlert({
        title: "エラー",
        message: "エラーが発生しました。(" + error.message + ")",
        type: "error",
      });
    }
  };

  // 🚀 3. 이메일 및 비밀번호 변경 (기존 기능 100% 유지)
  const updateEmail = async () => {
    const { error } = await supabase.auth.updateUser({ email: newEmail });
    if (error)
      showAlert({
        title: "エラー",
        message: "エラーが発生しました。(" + error.message + ")",
        type: "error",
      });
    else
      showAlert({
        title: "Info",
        message:
          "이메일 변경 확인 메일을 보냈습니다. 새 이메일함을 확인해주세요!",
        type: "info",
      });
  };

  const updatePassword = async () => {
    if (newPassword.length < 6)
      return showAlert({
        title: "Info",
        message: "비밀번호는 6자리 이상이어야 합니다.",
        type: "info",
      });
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error)
      showAlert({
        title: "エラー",
        message: "エラーが発生しました。(" + error.message + ")",
        type: "error",
      });
    else
      showAlert({
        title: "成功",
        message: "비밀번호가 변경되었습니다!",
        type: "success",
      });
  };

  // 🎨 로딩 화면
  if (loading) {
    return (
      <>
        <div className="min-h-screen bg-gradient-to-br from-white via-sky-50/20 to-slate-50 flex flex-col items-center justify-center">
          {/* <motion.div
            className="inline-block w-16 h-16 border-4 border-slate-700 border-t-white rounded-full mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          <p className="text-slate-700 font-bold text-lg">読み込み中...</p> */}
          <Loader type="loading" message_main="読み込み中..." />
        </div>

        <CustomAlert
          isOpen={alertConfig.isOpen}
          onClose={closeAlert}
          title={alertConfig.title}
          message={alertConfig.message}
          type={alertConfig.type}
          onConfirm={alertConfig.onConfirm}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-sky-50/20 to-slate-50 relative overflow-hidden">
      {/* Header */}
      <motion.header
        className="relative z-10 p-6"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-4xl font-black text-slate-700 mb-1">
              設定
            </h1>
            <p className="text-slate-700 text-xs sm:text-sm font-medium">
              プロフィールとアカウントの管理
            </p>
          </div>
          <Link href="/">
            <motion.div
              className="group overflow-hidden flex items-center gap-2 bg-white backdrop-blur-lg px-5 py-3 rounded-full border border-white/30 text-slate-700 font-bold hover:bg-white/30 transition-all shadow-xl cursor-pointer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Home className="w-4 h-4 block origin-center transition-transform duration-500 ease-in-out group-hover:translate-x-[3.5em] group-hover:rotate-360 group-hover:scale-160 group-hover:fill-current" />
              <span className="hidden sm:inline ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-y-[5em]">
                ホームへ戻る
              </span>
            </motion.div>
          </Link>
        </div>
      </motion.header>

      <main className="relative z-10 px-4 sm:px-6 pb-20">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Profile Section */}
          <motion.div
            className="bg-white/95 backdrop-blur-xl rounded-3xl p-5 sm:p-8 shadow-2xl border border-white/50"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center gap-3 mb-8 border-b border-gray-100 pb-4">
              <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-3 rounded-2xl">
                <User className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-700">
                プロフィール
              </h2>
            </div>

            {/* Avatar Upload */}
            <div className="flex flex-col items-center mb-8">
              <div className="relative w-32 h-32 mb-4 group">
                <div className="w-full h-full rounded-full overflow-hidden border-4 border-white shadow-xl bg-gray-100 flex items-center justify-center text-4xl">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-12 h-12 text-gray-400" />
                  )}
                </div>
                <label className="absolute bottom-0 right-0 bg-gradient-to-br from-blue-500 to-sky-400 text-white p-3 rounded-full shadow-lg cursor-pointer hover:from-blue-700 hover:to-sky-600 transition-colors group-hover:scale-110">
                  <Camera className="w-5 h-5" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setAvatarFile(file);
                        setAvatarPreview(URL.createObjectURL(file));
                      }
                    }}
                  />
                </label>
              </div>
              <p className="text-xs sm:text-sm text-gray-500 font-bold">
                プロフィール画像を変更
              </p>
            </div>

            {/* Nickname Input */}
            <div className="mb-3">
              <label className="block text-xs sm:text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                <Edit3 className="w-4 h-4" />
                ニックネーム
              </label>
              <div className="relative">
                <ChevronRight className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600/70" />
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="ニックネームを入力"
                  className="w-full bg-gray-50 border-2 border-gray-200 focus:border-sky-500 rounded-2xl px-5 pl-10 py-4 outline-none transition-all font-medium text-base sm:text-lg"
                />
              </div>
            </div>

            {/* Save Profile Button */}
            <motion.button
              onClick={updateProfile}
              className="w-full bg-gradient-to-br from-gray-500 to-gray-900 hover:from-blue-600 hover:to-sky-500 text-white font-bold text-base sm:text-lg py-4 rounded-2xl shadow-xl flex items-center justify-center gap-3"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Save className="w-5 h-5 sm:w-6 sm:h-6" />
              プロフィールを保存
            </motion.button>
          </motion.div>

          {/* Account Security Section */}
          <motion.div
            className="bg-white/95 backdrop-blur-xl rounded-3xl p-5 sm:p-8 shadow-2xl border border-white/50"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center gap-3 mb-8 border-b border-gray-100 pb-4">
              <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-3 rounded-2xl">
                <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-gray-800">
                アカウント・セキュリティ
              </h2>
            </div>

            <div className="space-y-6">
              {/* Email Update */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  メールアドレス
                </label>
                <div className="flex gap-2 sm:gap-3 relative">
                  <ChevronRight className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600/70" />
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="flex-1 bg-gray-50 border-2 border-gray-200 focus:border-blue-400 rounded-2xl px-5 pl-10 py-4 outline-none transition-all font-medium text-sm sm:text-base"
                  />
                  <motion.button
                    onClick={updateEmail}
                    className="bg-gradient-to-br from-gray-500 to-gray-900 hover:from-blue-600 hover:to-sky-500 text-white px-6 rounded-2xl font-bold flex items-center gap-2 transition-all whitespace-nowrap"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Check className="w-4 h-4" />
                    <span className="hidden sm:inline">変更</span>
                  </motion.button>
                </div>
              </div>

              {/* Password Update */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  新しいパスワード
                </label>
                <div className="flex gap-2 sm:gap-3 relative">
                  <ChevronRight className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600/70" />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="flex-1 bg-gray-50 border-2 border-gray-200 focus:border-blue-400 rounded-2xl px-5 pl-10 py-4 outline-none transition-all font-medium"
                  />
                  <motion.button
                    onClick={updatePassword}
                    className="bg-gradient-to-br from-gray-500 to-gray-900 hover:from-blue-600 hover:to-sky-500 text-white px-6 rounded-2xl font-bold flex items-center gap-2 transition-all whitespace-nowrap"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Check className="w-4 h-4" />
                    <span className="hidden sm:inline">変更</span>
                  </motion.button>
                </div>
                <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  6文字以上で設定してください
                </p>
              </div>
            </div>
          </motion.div>

          {/* Info Card */}
          {/* <motion.div
            className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl p-6 border-2 border-blue-200 shadow-sm"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-start gap-3">
              <div className="bg-blue-500 p-2 rounded-full mt-1">
                <AlertCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-blue-900 mb-1">
                  セキュリティのヒント
                </h3>
                <p className="text-sm text-blue-700 leading-relaxed font-medium">
                  メールアドレスやパスワードを変更した場合は、再度ログインが必要になることがあります。設定した情報は安全に暗号化されて保存されます。
                  <br />
                  <span className="text-xs opacity-70">
                    (이메일이나 비밀번호 변경 시 다시 로그인이 필요할 수
                    있습니다. 설정 정보는 안전하게 암호화되어 저장됩니다.)
                  </span>
                </p>
              </div>
            </div>
          </motion.div> */}
        </div>
      </main>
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
