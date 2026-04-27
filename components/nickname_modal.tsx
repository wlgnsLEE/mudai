"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { User, Sparkles, ArrowRight } from "lucide-react";
import { supabase } from "../lib/supabase";

interface NicknameModalProps {
  isOpen: boolean;
  onComplete: (newNickname: string) => void;
  userId: string;
}

export default function NicknameModal({
  isOpen,
  onComplete,
  userId,
}: NicknameModalProps) {
  const [nickname, setNickname] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) return;

    setLoading(true);
    // 🚀 profiles 테이블의 nickname을 업데이트하고 설정 완료 플래그를 true로 변경
    const { error } = await supabase
      .from("profiles")
      .update({
        nickname: nickname.trim(),
        is_initial_setup: true,
      })
      .eq("id", userId);

    if (!error) {
      onComplete(nickname.trim());
    } else {
      console.error("닉네임 저장 에러:", error.message);
    }
    setLoading(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        // 🚀 fixed inset-0와 backdrop-blur-md로 메인 화면을 블러 처리!
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-md p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-white/20"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
          >
            <div className="flex flex-col items-center text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-3xl flex items-center justify-center mb-4 shadow-lg rotate-3">
                <User className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-black text-gray-800 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                はじめまして！
              </h2>
              <p className="text-gray-500 text-sm mt-2 font-medium">
                Mudaiで使うニックネームを
                <br />
                決めてください。
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="ニックネームを入力"
                  maxLength={15}
                  className="w-full bg-gray-50 border-2 border-gray-100 focus:border-cyan-400 focus:bg-white rounded-2xl px-6 py-4 outline-none transition-all font-bold text-gray-700 text-lg"
                  required
                />
              </div>
              <motion.button
                type="submit"
                disabled={loading || !nickname.trim()}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-black py-4 rounded-2xl shadow-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {loading ? (
                  "保存中..."
                ) : (
                  <>
                    <span>決定!</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </motion.button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
