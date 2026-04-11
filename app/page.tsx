"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link"; // Next.js 라우팅을 위해 추가
import { motion } from "motion/react";
import {
  Sparkles,
  Brain,
  Trophy,
  Users,
  LogOut,
  Settings,
  BookOpen,
} from "lucide-react";
import { supabase } from "../lib/supabase"; // 🚀 진짜 DB 연동

export default function Home() {
  const [user, setUser] = useState<any>(null);

  // 🚀 기존에 있던 '진짜' Supabase 로그인 상태 확인 로직
  useEffect(() => {
    const getProfile = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();

        setUser({ ...session.user, profile });
      }
    };
    getProfile();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // 🚀 진짜 로그아웃 기능
  const handleLogout = async () => {
    await supabase.auth.signOut();
    alert("ログアウトしました！");
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 font-sans">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-20 left-10 w-72 h-72 bg-white/10 rounded-full blur-3xl"
          animate={{
            x: [0, 100, 0],
            y: [0, 50, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-20 right-10 w-96 h-96 bg-pink-300/20 rounded-full blur-3xl"
          animate={{
            x: [0, -80, 0],
            y: [0, -60, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      {/* Header Navigation */}
      <motion.header
        className="relative z-10 p-6"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              className="bg-white/20 backdrop-blur-md p-2 rounded-2xl"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Brain className="w-8 h-8 text-white" />
            </motion.div>
            <div>
              <h1 className="text-3xl font-black text-white tracking-tight">
                Mudai
              </h1>
              <p className="text-white/80 text-xs font-medium">Quiz Platform</p>
            </div>
          </div>

          {user ? (
            <motion.div
              className="flex items-center gap-4 bg-white/20 backdrop-blur-lg px-5 py-3 rounded-full border border-white/30"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center gap-3">
                {user.profile?.avatar_url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={user.profile.avatar_url}
                    alt="profile"
                    className="w-10 h-10 rounded-full object-cover border-2 border-white/50"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-white/30 flex items-center justify-center border-2 border-white/50">
                    <span className="text-xl">👤</span>
                  </div>
                )}
                <span className="font-bold text-white hidden sm:block">
                  {user.profile?.nickname || user.email?.split("@")[0]} 님
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Link href="/my-quizzes">
                  <motion.div
                    className="p-2 hover:bg-white/20 rounded-lg transition-colors cursor-pointer"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    title="マイクイズ"
                  >
                    <BookOpen className="w-5 h-5 text-white" />
                  </motion.div>
                </Link>
                <Link href="/settings">
                  <motion.div
                    className="p-2 hover:bg-white/20 rounded-lg transition-colors cursor-pointer"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    title="設定"
                  >
                    <Settings className="w-5 h-5 text-white" />
                  </motion.div>
                </Link>
                <motion.button
                  onClick={handleLogout}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  title="ログアウト"
                >
                  <LogOut className="w-5 h-5 text-white" />
                </motion.button>
              </div>
            </motion.div>
          ) : (
            <Link href="/login">
              <motion.div
                className="bg-white text-purple-600 px-6 py-3 rounded-full font-bold hover:bg-white/90 transition-colors shadow-lg cursor-pointer inline-block"
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                ログイン / 登録
              </motion.div>
            </Link>
          )}
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="relative z-10 flex items-center justify-center px-4 py-20">
        <div className="max-w-5xl w-full">
          {/* Hero Section */}
          <motion.div
            className="text-center mb-16"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
          >
            <motion.div
              className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full mb-6 border border-white/30"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <Sparkles className="w-4 h-4 text-yellow-300" />
              <span className="text-white text-sm font-semibold">
                みんなで楽しむクイズプラットフォーム
              </span>
            </motion.div>

            <h2 className="text-7xl md:text-8xl font-black text-white mb-6 tracking-tight leading-tight">
              知識を競い合う
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-pink-200 to-white">
                新しい体験
              </span>
            </h2>

            <p className="text-xl text-white/90 font-medium max-w-2xl mx-auto">
              友達とクイズを作って、解いて、ランキングで競い合おう
            </p>
          </motion.div>

          {/* Action Cards */}
          <div className="grid md:grid-cols-2 gap-6 mb-12">
            {/* Start Quiz Card */}
            <Link href="/list">
              <motion.div
                className="group relative bg-white rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-300 overflow-hidden cursor-pointer"
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                whileHover={{ y: -8, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-violet-200 to-purple-200 rounded-full blur-3xl opacity-50 group-hover:opacity-70 transition-opacity" />

                <div className="relative">
                  <div className="bg-gradient-to-br from-violet-500 to-purple-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform">
                    <Trophy className="w-8 h-8 text-white" />
                  </div>

                  <h3 className="text-3xl font-black text-gray-800 mb-3">
                    クイズを始める
                  </h3>
                  <p className="text-gray-600 font-medium mb-6">
                    様々なクイズに挑戦してハイスコアを目指そう
                  </p>

                  <div className="flex items-center text-purple-600 font-bold group-hover:gap-3 gap-2 transition-all">
                    <span>チャレンジする</span>
                    <motion.span
                      animate={{ x: [0, 5, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      →
                    </motion.span>
                  </div>
                </div>
              </motion.div>
            </Link>

            {/* Create Quiz Card */}
            <Link href="/create">
              <motion.div
                className="group relative bg-white rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-300 overflow-hidden cursor-pointer"
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                whileHover={{ y: -8, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-pink-200 to-fuchsia-200 rounded-full blur-3xl opacity-50 group-hover:opacity-70 transition-opacity" />

                <div className="relative">
                  <div className="bg-gradient-to-br from-pink-500 to-fuchsia-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform">
                    <Sparkles className="w-8 h-8 text-white" />
                  </div>

                  <h3 className="text-3xl font-black text-gray-800 mb-3">
                    クイズを作る
                  </h3>
                  <p className="text-gray-600 font-medium mb-6">
                    オリジナルクイズを作成してみんなにシェアしよう
                  </p>

                  <div className="flex items-center text-pink-600 font-bold group-hover:gap-3 gap-2 transition-all">
                    <span>作成する</span>
                    <motion.span
                      animate={{ x: [0, 5, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      →
                    </motion.span>
                  </div>
                </div>
              </motion.div>
            </Link>
          </div>

          {/* Stats Section */}
          <motion.div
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
                className="bg-white/20 backdrop-blur-md rounded-2xl p-6 text-center border border-white/30"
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
          </motion.div>

          {/* Login CTA for non-logged users */}
          {!user && (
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
                  <span className="inline-block bg-white text-purple-600 px-8 py-3 rounded-full font-bold hover:bg-white/90 transition-colors shadow-lg cursor-pointer">
                    ログイン / 新規登録
                  </span>
                </Link>
              </div>
            </motion.div>
          )}
        </div>
      </main>

      {/* Footer decorative element */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 1.2, duration: 1 }}
      />
    </div>
  );
}
