"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";

export default function MyQuizzesPage() {
  const router = useRouter();
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 화면이 켜지면 내 퀴즈 목록 불러오기
  useEffect(() => {
    fetchMyQuizzes();
  }, []);

  const fetchMyQuizzes = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    // 로그인 안 한 사람이 들어오면 입구컷!
    if (!session) {
      alert("ログインが必要です。(로그인이 필요합니다.)");
      router.push("/login");
      return;
    }

    // 🚀 핵심: quizzes 테이블에서 'user_id'가 '내 ID'랑 똑같은 것만 골라오기!
    const { data, error } = await supabase
      .from("quizzes")
      .select("*")
      .eq("user_id", session.user.id)
      .order("id", { ascending: false }); // 최신순 정렬

    if (error) {
      console.error("퀴즈 불러오기 에러:", error);
    } else {
      setQuizzes(data || []);
    }
    setLoading(false);
  };

  // 🗑️ 퀴즈 삭제 함수
  const handleDelete = async (quizId: number) => {
    const isConfirm = window.confirm(
      "本当に削除しますか？ (정말로 삭제하시겠습니까?)",
    );
    if (!isConfirm) return;

    try {
      // 💡 진짜 중요한 로직!
      // 퀴즈 본체를 지우기 전에, 그 퀴즈에 딸린 '문제(questions)'들부터 먼저 싹 지워야 해!
      // 안 그러면 DB가 "어? 이 문제들은 아직 퀴즈 번호를 가리키고 있는데 부모를 지우면 어떡해!" 하고 에러를 뿜어.
      await supabase.from("questions").delete().eq("quiz_id", quizId);

      // 문제들을 다 지웠으니 이제 퀴즈 본체를 안전하게 삭제!
      const { error } = await supabase
        .from("quizzes")
        .delete()
        .eq("id", quizId);
      if (error) throw error;

      alert("削除しました！ (삭제되었습니다!)");
      fetchMyQuizzes(); // 삭제 성공 후 목록 새로고침
    } catch (error) {
      console.error("삭제 에러:", error);
      alert("削除に失敗しました。(삭제에 실패했습니다.)");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center font-bold text-gray-500 bg-gray-50">
        読み込み中... (로딩 중...)
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">
            私のクイズ{" "}
            <span className="text-sky-500 text-lg ml-2 font-medium">
              (내 퀴즈 관리)
            </span>
          </h1>
          <Link
            href="/"
            className="text-sm font-bold text-gray-400 hover:text-gray-600 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100"
          >
            ← ホームに戻る (홈으로)
          </Link>
        </div>

        {quizzes.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl shadow-sm border border-gray-100 text-center">
            <p className="text-gray-500 font-bold mb-4">
              まだ作成したクイズがありません。(아직 만든 퀴즈가 없습니다.)
            </p>
            <Link
              href="/create"
              className="text-sky-500 font-bold hover:underline"
            >
              最初のクイズを作ってみましょう！ (첫 퀴즈를 만들어보세요!)
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {quizzes.map((quiz) => (
              <div
                key={quiz.id}
                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center hover:shadow-md transition-shadow"
              >
                <div>
                  <h2 className="text-xl font-bold text-gray-800 mb-1">
                    {quiz.title}
                  </h2>
                  <div className="flex gap-3 text-sm font-bold text-gray-400">
                    <span className="bg-gray-100 px-2 py-1 rounded-md text-gray-500">
                      {quiz.type}
                    </span>
                    <span className="flex items-center">
                      ▶ プレイ回数: {quiz.plays}回
                    </span>
                  </div>
                </div>

                <div className="flex gap-3">
                  {/* 플레이 버튼 */}
                  <Link
                    href={`/quiz?id=${quiz.id}`}
                    className="bg-sky-50 text-sky-600 hover:bg-sky-100 px-4 py-2 rounded-xl font-bold transition-colors"
                  >
                    プレイ (플레이)
                  </Link>
                  {/* 삭제 버튼 */}
                  <button
                    onClick={() => handleDelete(quiz.id)}
                    className="bg-red-50 text-red-500 hover:bg-red-100 px-4 py-2 rounded-xl font-bold transition-colors"
                  >
                    削除 (삭제)
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
