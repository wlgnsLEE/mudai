"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function CreateQuizPage() {
  const router = useRouter();

  // 퀴즈 기본 정보 상태
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [type, setType] = useState("画像"); // 기본값: 일반(이미지/이모지)

  // 퀴즈 문제 목록 상태 (초기엔 빈 문제 1개 세팅)
  const [questions, setQuestions] = useState([
    { image_text: "", answer: "", hint: "" },
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // 문제 추가 버튼 함수
  const addQuestion = () => {
    setQuestions([...questions, { image_text: "", answer: "", hint: "" }]);
  };

  // 특정 문제의 입력값을 변경하는 함수
  const updateQuestion = (index: number, field: string, value: string) => {
    const newQuestions = [...questions];
    newQuestions[index] = { ...newQuestions[index], [field]: value };
    setQuestions(newQuestions);
  };

  // 🚀 DB에 퀴즈 저장하는 핵심 로직
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // 폼 제출 시 새로고침 방지

    // 필수 입력값 검사
    if (
      !title ||
      !author ||
      questions.some((q) => !q.image_text || !q.answer)
    ) {
      alert(
        "タイトル、作成者、問題の絵文字と答えはすべて入力してください！(필수 항목을 모두 입력해주세요)",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. quizzes 테이블에 퀴즈 기본 정보 먼저 저장
      const { data: quizData, error: quizError } = await supabase
        .from("quizzes")
        .insert([{ title, type, author, plays: 0 }])
        .select(); // 👈 이 select()가 방금 만든 퀴즈의 ID를 돌려받게 해줘!

      if (quizError) throw quizError;

      const newQuizId = quizData[0].id; // 방금 생성된 퀴즈의 번호

      // 2. 입력받은 문제들에 방금 만든 quiz_id를 달아서 questions 테이블에 한꺼번에 저장
      const questionsToInsert = questions.map((q) => ({
        quiz_id: newQuizId,
        image_text: q.image_text,
        answer: q.answer,
        hint: q.hint,
      }));

      const { error: questionsError } = await supabase
        .from("questions")
        .insert(questionsToInsert);

      if (questionsError) throw questionsError;

      // 성공하면 퀴즈 목록 페이지로 이동!
      alert("クイズが完成しました！🎉 (퀴즈가 완성되었습니다!)");
      router.push("/list");
    } catch (error) {
      console.error("저장 에러:", error);
      alert(
        "エラーが発生しました。もう一度お試しください。(에러가 발생했습니다.)",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-6 font-sans flex justify-center">
      <div className="max-w-2xl w-full">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">
            クイズを作る{" "}
            <span className="text-sky-500 text-lg ml-2 font-medium">
              (퀴즈 만들기)
            </span>
          </h1>
          <Link
            href="/"
            className="text-sm font-bold text-gray-400 hover:text-gray-600"
          >
            ← キャンセル (취소)
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 퀴즈 기본 정보 입력 섹션 */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-700 mb-4">
              基本情報 (기본 정보)
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-500 mb-1">
                  タイトル (제목)
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例：動物当てクイズ！"
                  className="w-full bg-gray-50 border-2 border-gray-100 focus:border-sky-400 rounded-xl px-4 py-3 outline-none transition-all font-medium"
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-gray-500 mb-1">
                    作成者 (작성자 닉네임)
                  </label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="ニックネーム"
                    className="w-full bg-gray-50 border-2 border-gray-100 focus:border-sky-400 rounded-xl px-4 py-3 outline-none transition-all font-medium"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold text-gray-500 mb-1">
                    タイプ (유형)
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full bg-gray-50 border-2 border-gray-100 focus:border-sky-400 rounded-xl px-4 py-3 outline-none transition-all font-medium appearance-none"
                  >
                    <option value="画像">画像 (일반/이모지)</option>
                    <option value="一部表示">一部表示 (일부 보기)</option>
                    <option value="音楽">音楽 (음악)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* 퀴즈 문제 입력 섹션 */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-700">
                問題リスト (문제 목록)
              </h2>
            </div>

            <div className="space-y-6">
              {questions.map((q, index) => (
                <div
                  key={index}
                  className="bg-gray-50 p-4 rounded-2xl border border-gray-200 relative"
                >
                  <div className="absolute top-2 right-4 text-xs font-bold text-gray-400">
                    Q{index + 1}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">
                        絵文字/テキスト (이모지/텍스트)
                      </label>
                      <input
                        type="text"
                        value={q.image_text}
                        onChange={(e) =>
                          updateQuestion(index, "image_text", e.target.value)
                        }
                        placeholder="🍎"
                        className="w-full bg-white border-2 border-gray-100 focus:border-sky-400 rounded-xl px-3 py-2 outline-none transition-all text-center text-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">
                        答え (정답 - 가타카나 권장)
                      </label>
                      <input
                        type="text"
                        value={q.answer}
                        onChange={(e) =>
                          updateQuestion(index, "answer", e.target.value)
                        }
                        placeholder="リンゴ"
                        className="w-full bg-white border-2 border-gray-100 focus:border-sky-400 rounded-xl px-3 py-2 outline-none transition-all font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">
                        ヒント (힌트 - 선택)
                      </label>
                      <input
                        type="text"
                        value={q.hint}
                        onChange={(e) =>
                          updateQuestion(index, "hint", e.target.value)
                        }
                        placeholder="赤い果物"
                        className="w-full bg-white border-2 border-gray-100 focus:border-sky-400 rounded-xl px-3 py-2 outline-none transition-all text-sm"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addQuestion}
              className="mt-4 w-full bg-sky-50 hover:bg-sky-100 text-sky-600 font-bold py-3 rounded-xl transition-all border border-sky-200 border-dashed"
            >
              + 問題を追加する (문제 추가하기)
            </button>
          </div>

          {/* 제출 버튼 */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-sky-500 hover:bg-sky-600 disabled:bg-sky-300 text-white font-bold py-4 px-4 rounded-2xl transition-all shadow-md text-lg"
          >
            {isSubmitting
              ? "保存中... (저장 중...)"
              : "クイズを公開する！ (퀴즈 공개하기!)"}
          </button>
        </form>
      </div>
    </main>
  );
}
