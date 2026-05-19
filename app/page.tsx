"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Brain,
  Trophy,
  Users,
  LogOut,
  Settings,
  BookOpen,
  ChevronDown,
  LogIn,
  Menu,
  User,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import { CustomAlert } from "@/components/custom_alert";
import NicknameModal from "@/components/nickname_modal";
import { ThemeToggle } from "@/components/theme_toggle";
import BackGroundMain from "@/components/background_main";

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false); // 메뉴 열림 상태 추가
  const [showNicknameModal, setShowNicknameModal] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "success" as "success" | "error" | "info",
  });

  const closeAlert = () => setAlertConfig({ ...alertConfig, isOpen: false });

  useEffect(() => {
    // const getProfile = async () => {
    //   const {
    //     data: { session },
    //   } = await supabase.auth.getSession();
    //   if (session) {
    //     const { data: profile } = await supabase
    //       .from("profiles")
    //       .select("*")
    //       .eq("id", session.user.id)
    //       .single();
    //     setUser({ ...session.user, profile });

    //     if (profile && !profile.is_initial_setup) {
    //       setShowNicknameModal(true);
    //     }
    //   }
    // };
    // getProfile();

    // const {
    //   data: { subscription },
    // } = supabase.auth.onAuthStateChange((_event, session) => {
    //   setUser(session?.user ?? null);
    // });

    // 1. 유저 정보와 프로필(닉네임)을 합쳐서 저장하는 함수
    const fetchAndSetProfile = async (sessionUser: any) => {
      if (!sessionUser) {
        setUser(null);
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", sessionUser.id)
        .single();

      setUser({ ...sessionUser, profile });

      if (profile && !profile.is_initial_setup) {
        setShowNicknameModal(true);
      }
    };

    // 2. 처음 페이지가 켜졌을 때 세션 확인 후 함수 실행
    const initProfile = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      fetchAndSetProfile(session?.user);
    };
    initProfile();

    // 3. 다른 탭에 갔다가 돌아올 때 (포커스 변경) 실행
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      // 이제 단순히 setUser(session?.user)를 하는 게 아니라, 프로필까지 싹 다시 가져옴!
      fetchAndSetProfile(session?.user);
    });

    // 🚀 메뉴 바깥 클릭 시 닫히는 기능 추가
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      subscription.unsubscribe();
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsMenuOpen(false);
    setAlertConfig({
      isOpen: true,
      title: "ログアウト完了",
      message: "ログアウトしました！",
      type: "success",
    });
  };

  const handleNicknameComplete = (newNickname: string) => {
    setUser((prev: any) => ({
      ...prev,
      profile: {
        ...prev.profile,
        nickname: newNickname,
        is_initial_setup: true,
      },
    }));
    setShowNicknameModal(false); // 모달 닫기
  };

  return (
    <div className="min-h-screen fixed inset-0 w-full h-full relative overflow-hidden stars-bg-container">
      <div id="stars" />
      <div id="stars2" />
      <div id="stars3" />
      {/* Header Navigation */}
      <motion.header
        className="relative z-50 p-3 sm:p-6"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div
            className={`flex items-center gap-3 ${!user ? "mb-12 sm:mb-0" : ""}`}
          >
            <motion.div
              className="bg-white/20 backdrop-blur-md p-2 rounded-2xl"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Brain className="w-8 h-8 text-white" />
            </motion.div>
            <div>
              <h1 className="text-xl sm:text-3xl font-black text-white tracking-tight">
                Mudai
              </h1>
              <p className="text-sm sm:text-base text-white/80 text-xs font-medium">
                Quiz Platform
              </p>
            </div>
          </div>

          {user ? (
            <div className="relative" ref={menuRef}>
              <div className="flex gap-2.5">
                <ThemeToggle />
                {/* 메뉴 버튼 (모바일에서는 이것만 보임) */}
                <motion.div
                  className="flex items-center justify-center gap-3 bg-white p-2.5 bg-btn-dark sm:p-2 sm:px-5 sm:py-3.5 rounded-full cursor-pointer shadow-2xl"
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Menu className="w-7 h-7 sm:w-5 sm:h-5 block object-cover text-cyan-600 sm:text-slate-600 dark:text-zinc-300" />

                  {/* 데스크톱에서만 보이는 닉네임과 화살표 */}
                  <span className="font-bold text-slate-600 dark:text-zinc-300 hidden sm:block">
                    {user.profile?.nickname}
                  </span>
                  <ChevronDown
                    className={`w-6 h-6 text-slate-700 dark:text-zinc-300 transition-transform hidden sm:block ${isMenuOpen ? "rotate-180" : ""}`}
                  />
                </motion.div>
              </div>

              {/* 드롭다운 메뉴 (모바일/데스크톱 공용) */}
              <AnimatePresence>
                {isMenuOpen && (
                  <motion.div
                    className="absolute right-0 mt-3 w-48 bg-white dark:bg-zinc-700 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden"
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="p-2 space-y-1">
                      <div className="block sm:hidden flex items-center gap-3 px-4 py-1.5 text-sm font-bold text-gray-700 dark:text-zinc-100 rounded-xl transition-colors">
                        <User className="w-4 h-4 text-gray-500 dark:text-zinc-200" />
                        <span>{user.profile?.nickname}</span>
                      </div>

                      <div className="block sm:hidden flex-grow border-t border-gray-400 dark:border-zinc-200 mx-2"></div>

                      <Link
                        href="/my-quizzes"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <div className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-700 dark:text-zinc-100 hover:bg-slate-300 dark:hover:bg-zinc-400 rounded-xl transition-colors">
                          <BookOpen className="w-4 h-4 text-gray-500 dark:text-zinc-200" />
                          <span>マイクイズ</span>
                        </div>
                      </Link>
                      {/* <Link
                        href="/settings"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <div className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-700 hover:bg-slate-300 rounded-xl transition-colors">
                          <Settings className="w-4 h-4 text-gray-500" />
                          <span>設定</span>
                        </div>
                      </Link> */}
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-500 dark:text-red-500 hover:bg-red-200 dark:hover:bg-red-200 rounded-xl transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>ログアウト</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="sm:flex gap-2.5">
              <div className="hidden sm:inline">
                <ThemeToggle />
              </div>
              <Link href="/login">
                <motion.div className="group flex items-center justify-center text-sm sm:text-base md:text-lg bg-white dark:bg-zinc-500 text-sky-600 dark:text-zinc-300 px-6 py-3.5 sm:py-3 md:py-2.5 rounded-full font-bold hover:bg-white/90 dark:hover:bg-zinc-400 dark:hover:text-zinc-700 transition-colors shadow-lg gap-2 overflow-hidden duration-300 ease-in-out">
                  <LogIn className="w-5 h-5 block origin-center transition-transform duration-500 ease-in-out group-hover:translate-x-[2.5em] group-hover:scale-160" />
                  <span className="block ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-x-[7em]">
                    ログイン
                  </span>
                </motion.div>
              </Link>
              <div className="flex justify-end mt-2 sm:hidden">
                <ThemeToggle />
              </div>
            </div>
          )}
        </div>
      </motion.header>

      {/* Main Content (기존과 동일) */}
      <main className="relative z-10 flex items-center justify-center px-4 py-20">
        <div className="max-w-5xl w-full">
          {/* Hero Section */}
          <motion.div
            className="text-center mb-16"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md px-4 py-2 rounded-full mb-6 border border-white/30">
              <Sparkles className="w-4 h-4 text-yellow-300 dark:text-white" />
              <span className="text-sm sm:text-base text-white dark:text-zinc-300 text-sm font-semibold">
                みんなで楽しむクイズプラットフォーム
              </span>
            </div>
            <h2 className="text-5xl md:text-8xl font-black text-white mb-6 tracking-tight dark:text-zinc-300 leading-tight">
              知識を競い合う
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-sky-200 to-white dark:from-zinc-500 dark:via-zinc-400 dark:to-zinc-300">
                新しい体験
              </span>
            </h2>
            <p className="text-sm sm:text-xl text-white/90 dark:text-zinc-300 font-medium max-w-2xl mx-auto">
              友達とクイズを作って、解いて、ランキングで競い合おう
            </p>
          </motion.div>

          {/* Action Cards */}
          <div className="grid md:grid-cols-2 gap-6 mb-12">
            <Link href="/list">
              <motion.div
                className="group relative bg-white dark:bg-zinc-900 rounded-3xl p-8 shadow-2xl hover:shadow-3xl overflow-hidden"
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                whileHover={{ y: -8, scale: 1.04 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="bg-gradient-to-br from-blue-500 to-cyan-600 dark:from-zinc-800 dark:to-zinc-900 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform">
                  <Trophy className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-gray-800 dark:text-zinc-200 mb-3">
                  クイズを始める
                </h3>
                <p className="text-sm sm:text-base text-gray-600 dark:text-zinc-400 font-medium mb-6">
                  様々なクイズに挑戦してハイスコアを目指そう
                </p>
                <div className="flex items-center text-cyan-600 dark:text-white font-bold group-hover:gap-3 gap-2 transition-all">
                  <span>チャレンジする</span>
                  <motion.span
                    animate={{ x: [0, 5, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    →
                  </motion.span>
                </div>
              </motion.div>
            </Link>

            <Link href="/create">
              <motion.div
                className="group relative bg-white dark:bg-zinc-900 rounded-3xl p-8 shadow-2xl hover:shadow-3xl overflow-hidden "
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                whileHover={{ y: -8, scale: 1.04 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="bg-gradient-to-br from-sky-500 to-indigo-600 dark:from-zinc-800 dark:to-zinc-900 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-gray-800 dark:text-zinc-200 mb-3">
                  クイズを作る
                </h3>
                <p className="text-sm sm:text-base text-gray-600 font-medium dark:text-zinc-400 mb-6">
                  クイズを作成してみんなにシェアしよう
                </p>
                <div className="flex items-center text-sky-600 dark:text-white font-bold group-hover:gap-3 gap-2 transition-all">
                  <span>作成する</span>
                  <motion.span
                    animate={{ x: [0, 5, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    →
                  </motion.span>
                </div>
              </motion.div>
            </Link>
          </div>

          {/* Stats Section */}
          {/* <motion.div
            className="grid grid-cols-3 gap-4"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.6 }}
          >
            {[
              { icon: Users, label: "アクティブユーザー", value: "10,000+" },
              { icon: Brain, label: "総クイズ数", value: "5,000+" },
              { icon: Trophy, label: "挑戦回数", value: "50,000+" },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                className="bg-white/20 backdrop-blur-md rounded-2xl p-6 text-center border border-white/30 hidden sm:block"
                whileHover={{ scale: 1.05 }}
                transition={{ delay: 0.9 + index * 0.1 }}
              >
                <stat.icon className="w-8 h-8 text-white mx-auto mb-2" />
                <div className="text-2xl font-black text-white mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-white/80 font-medium">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </motion.div> */}

          {/* Login CTA for non-logged users */}
          {/* {!user && (
            <motion.div
              className="mt-12 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              <div className="bg-white/20 backdrop-blur-md rounded-2xl p-6 border border-white/30 inline-block">
                <p className="text-white font-semibold mb-3">
                  ログインして記録を保存しよう
                </p>
                <Link href="/login">
                  <span className="inline-block bg-white text-cyan-600 px-8 py-3 rounded-full font-bold hover:bg-white/90 transition-colors shadow-lg cursor-pointer">
                    ログイン / 新規登録
                  </span>
                </Link>
              </div>
            </motion.div>
          )} */}
        </div>
      </main>

      {user && (
        <NicknameModal
          isOpen={showNicknameModal}
          userId={user.id}
          onComplete={handleNicknameComplete}
        />
      )}
      {/* Footer decorative element */}
      {/* <motion.div
        className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r rom-cyan-300 via-blue-300 to-indigo-300"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 1.2, duration: 1 }}
      /> */}
      <CustomAlert
        isOpen={alertConfig.isOpen}
        onClose={closeAlert}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
      />
    </div>
  );
}
