"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function CreateQuizPage() {
  const router = useRouter();

  const TAG_LIST = ["게임", "방송", "만화", "상식", "인물", "스포츠", "병맛"];

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [type, setType] = useState("画像");
  const [questions, setQuestions] = useState([
    {
      image_text: "",
      answer: "",
      alt_answers: "",
      hint: "",
      isUploading: false,
      youtube_url: "",
      start_time: 0,
      end_time: 0,
    },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  // 화면이 딱 켜지자마자 실행되는 마법의 검문소!
  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        // 로그인을 안 했다면? 경고창 띄우고 로그인 페이지로 강제 이동!
        alert(
          "クイズを作るにはログインが必要です。(퀴즈를 만들려면 로그인이 필요합니다.)",
        );
        router.push("/login");
      } else {
        // 로그인 한 사람이면 검문 통과!
        // setIsCheckingAuth(false);

        const userEmail = session.user.email || "";
        const defaultNickname = userEmail.split("@")[0]; // 이메일의 @ 앞부분만 따오기

        setAuthor(defaultNickname); // 작성자 칸에 자동으로 이름 채워주기
        setUserId(session.user.id); // 유저 고유 ID 저장해두기
        setIsCheckingAuth(false);
      }
    };

    checkAuth();
  }, [router]);

  // 검문하는 아주 짧은 순간 동안 보여줄 로딩 화면 (이게 없으면 쫓겨나기 전에 폼 화면이 잠깐 보여버려!)
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center font-bold text-gray-500 bg-gray-50">
        認証情報を確認中... (인증 정보 확인 중...)
      </div>
    );
  }

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        image_text: "",
        answer: "",
        alt_answers: "",
        hint: "",
        isUploading: false,
        youtube_url: "",
        start_time: 0,
        end_time: 0,
      },
    ]);
  };

  //   const updateQuestion = (
  //     index: number,
  //     field: string,
  //     value: string | boolean,
  //   ) => {
  //     const newQuestions = [...questions];
  //     newQuestions[index] = { ...newQuestions[index], [field]: value };
  //     setQuestions(newQuestions);
  //   };

  // 수정: 항상 최신의 이전 상태(prevQuestions)를 가져와서 업데이트하는 방식
  const updateQuestion = (
    index: number,
    field: string,
    value: string | boolean,
  ) => {
    setQuestions((prevQuestions) => {
      const newQuestions = [...prevQuestions];
      newQuestions[index] = { ...newQuestions[index], [field]: value };
      return newQuestions;
    });
  };

  // 🚀 핵심 로직: 이미지 파일을 Supabase Storage에 업로드하는 함수
  const handleImageUpload = async (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    updateQuestion(index, "isUploading", true);

    try {
      // 파일 이름을 유니크하게 만들기 (현재 시간 + 원래 이름)
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `${fileName}`;

      // Supabase Storage에 업로드!
      const { error: uploadError } = await supabase.storage
        .from("quiz-images")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // 업로드 성공 후, 그 이미지의 공개 주소(URL)를 가져오기
      const { data } = supabase.storage
        .from("quiz-images")
        .getPublicUrl(filePath);

      //console.log("✅ Supabase에서 가져온 URL:", data.publicUrl); // 디버깅용 로그

      // 가져온 URL을 image_text 자리에 쏙 넣어주기
      updateQuestion(index, "image_text", data.publicUrl);
    } catch (error) {
      console.error("업로드 에러:", error);
      alert(
        "画像のアップロードに失敗しました。(이미지 업로드에 실패했습니다.)",
      );
    } finally {
      updateQuestion(index, "isUploading", false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // if (
    //   !title ||
    //   !author ||
    //   questions.some((q) => !q.image_text || !q.answer)
    // ) {
    //   alert(
    //     "タイトル、作成者、問題の画像(または絵文字)と答えはすべて入力してください！",
    //   );
    //   return;
    // }

    const isInvalidQuestion = questions.some((q) => {
      if (!q.answer) return true; // 정답은 무조건 있어야 함

      if (type === "動画") {
        return !q.youtube_url; // 동영상 타입일 땐 유튜브 URL이 없으면 에러
      } else {
        return !q.image_text; // 일반 타입일 땐 이미지나 텍스트가 없으면 에러
      }
    });

    if (!title || !author || isInvalidQuestion) {
      alert(
        "タイトル、作成者、問題の内容(画像/URL)と答えはすべて入力してください！(필수 항목을 모두 입력해주세요)",
      );
      return;
    }
    setIsSubmitting(true);

    try {
      //   let thumbnailUrl = "";
      //   if (thumbnailFile) {
      //     const fileExt = thumbnailFile.name.split(".").pop();
      //     const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;

      //     const { error: uploadError } = await supabase.storage
      //       .from("quiz-thumbnails")
      //       .upload(fileName, thumbnailFile);

      //     if (uploadError) throw uploadError;

      //     const { data } = supabase.storage
      //       .from("quiz-thumbnails")
      //       .getPublicUrl(fileName);
      //     thumbnailUrl = data.publicUrl;
      //   }
      let finalThumbnailUrl = "";

      // 상황 A: 유저가 썸네일을 직접 올린 경우
      if (thumbnailFile) {
        const fileExt = thumbnailFile.name.split(".").pop();
        const fileName = `thumb_${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("quiz-thumbnails")
          .upload(fileName, thumbnailFile);

        if (uploadError) throw uploadError;

        const { data } = supabase.storage
          .from("quiz-thumbnails")
          .getPublicUrl(fileName);
        finalThumbnailUrl = data.publicUrl;
      }
      // 상황 B: 직접 올린 건 없지만, 첫 번째 문제에 사진이 있는 경우!
      else if (questions.length > 0 && questions[0].image_text) {
        try {
          const firstImageSource = questions[0].image_text;

          // 💡 핵심: 원본이 어디 있든(URL이든 데이터 문자열이든) 데이터를 긁어와서 Blob으로 변환!
          const response = await fetch(firstImageSource);
          const blob = await response.blob();

          // 파일 확장자 추출 (기본값 png)
          const ext = blob.type.split("/")[1] || "png";
          const fileName = `auto_thumb_${Date.now()}.${ext}`;

          // 🚀 썸네일 전용 버킷(quiz_thumbnails)에 새 파일로 업로드!
          const { error: uploadError } = await supabase.storage
            .from("quiz-thumbnails")
            .upload(fileName, blob, {
              contentType: blob.type,
            });

          if (uploadError) throw uploadError;

          // 새로 업로드된 썸네일의 주소를 가져옴
          const { data } = supabase.storage
            .from("quiz-thumbnails")
            .getPublicUrl(fileName);
          finalThumbnailUrl = data.publicUrl;
        } catch (copyError) {
          console.error("썸네일 자동 생성 중 에러:", copyError);
          // 에러 시에는 그냥 빈 주소로 둬서 기본 아이콘이 뜨게 함
        }
      }
      const { data: quizData, error: quizError } = await supabase
        .from("quizzes")
        .insert([
          {
            title,
            type,
            author,
            user_id: userId,
            tags: selectedTags,
            plays: 0,
            description: description,
            thumbnail_url: finalThumbnailUrl,
          },
        ])
        .select();

      if (quizError) throw quizError;

      const newQuizId = quizData[0].id;

      const questionsToInsert = questions.map((q) => ({
        quiz_id: newQuizId,
        image_text: q.image_text, // 여기에 이미지 URL 또는 텍스트가 들어감!
        answer: q.answer,
        alt_answers: q.alt_answers,
        hint: q.hint,
        youtube_url: q.youtube_url,
        start_time: Number(q.start_time),
        end_time: Number(q.end_time),
      }));

      const { error: questionsError } = await supabase
        .from("questions")
        .insert(questionsToInsert);

      if (questionsError) throw questionsError;

      alert("クイズが完成しました！🎉 (퀴즈가 완성되었습니다!)");
      router.push("/list");
    } catch (error) {
      console.error("저장 에러:", error);
      alert("エラーが発生しました。もう一度お試しください。");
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
                  placeholder="例：うちの猫当てクイズ！"
                  className="w-full bg-gray-50 border-2 border-gray-100 focus:border-sky-400 rounded-xl px-4 py-3 outline-none transition-all font-medium"
                />
              </div>
              {/* 💡 썸네일 업로드 UI */}
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-500 mb-2">
                  サムネイル (썸네일 - 선택)
                </label>
                <div className="flex items-center gap-4">
                  <div className="w-32 h-20 rounded-xl bg-gray-50 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
                    {thumbnailPreview ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={thumbnailPreview}
                        alt="thumbnail"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-gray-400 text-xs font-bold">
                        画像なし
                      </span>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setThumbnailFile(file);
                        setThumbnailPreview(URL.createObjectURL(file));
                      }
                    }}
                    className="text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-sky-100 file:text-sky-700 hover:file:bg-sky-200 cursor-pointer"
                  />
                </div>
              </div>

              {/* 💡 퀴즈 설명 입력 UI */}
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-500 mb-2">
                  説明 (퀴즈 설명 - 선택)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="このクイズはどんなクイズですか？ (이 퀴즈에 대해 간단히 설명해주세요)"
                  rows={3}
                  className="w-full bg-white border-2 border-gray-100 focus:border-sky-400 rounded-2xl px-5 py-3 outline-none transition-all shadow-sm resize-none"
                />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-500 mb-2">
                  タグ (태그 선택)
                </label>
                <div className="flex flex-wrap gap-2">
                  {TAG_LIST.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all border-2 ${
                        selectedTags.includes(tag)
                          ? "bg-sky-500 border-sky-500 text-white"
                          : "bg-white border-gray-100 text-gray-400 hover:border-gray-200"
                      }`}
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-gray-500 mb-1">
                    作成者 (작성자)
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
                    <option value="動画">動画 (YouTube 동영상)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-700 mb-4">
              問題リスト (문제 목록)
            </h2>

            <div className="space-y-6">
              {questions.map((q, index) => (
                <div
                  key={index}
                  className="bg-gray-50 p-4 rounded-2xl border border-gray-200 relative flex flex-col gap-3"
                >
                  <div className="absolute top-2 right-4 text-xs font-bold text-gray-400">
                    Q{index + 1}
                  </div>
                  {/* 💡 퀴즈 타입이 '동영상'일 때 유튜브 입력창 보여주기 */}
                  {type === "動画" ? (
                    <div className="bg-white p-4 rounded-xl border-2 border-blue-100 mb-4">
                      <label className="block text-xs font-bold text-blue-500 mb-2">
                        YouTube リンクと再生区間 (유튜브 링크 및 재생 구간)
                      </label>
                      <input
                        type="text"
                        value={q.youtube_url}
                        onChange={(e) =>
                          updateQuestion(index, "youtube_url", e.target.value)
                        }
                        placeholder="YouTube URL (예: https://youtu.be/...)"
                        className="w-full bg-gray-50 border-2 border-gray-100 focus:border-blue-400 rounded-xl px-3 py-2 outline-none transition-all mb-3 text-sm"
                      />
                      <div className="flex gap-2">
                        <div className="flex-1 flex items-center gap-2">
                          <span className="text-xs font-bold text-gray-400">
                            開始(시작)
                          </span>
                          <input
                            type="number"
                            value={q.start_time || ""}
                            onChange={(e) =>
                              updateQuestion(
                                index,
                                "start_time",
                                e.target.value,
                              )
                            }
                            placeholder="0"
                            className="w-full bg-gray-50 border-2 border-gray-100 focus:border-blue-400 rounded-xl px-3 py-2 outline-none text-sm"
                          />
                          <span className="text-xs font-bold text-gray-400">
                            秒(초)
                          </span>
                        </div>
                        <div className="flex-1 flex items-center gap-2">
                          <span className="text-xs font-bold text-gray-400">
                            終了(종료)
                          </span>
                          <input
                            type="number"
                            value={q.end_time || ""}
                            onChange={(e) =>
                              updateQuestion(index, "end_time", e.target.value)
                            }
                            placeholder="10"
                            className="w-full bg-gray-50 border-2 border-gray-100 focus:border-blue-400 rounded-xl px-3 py-2 outline-none text-sm"
                          />
                          <span className="text-xs font-bold text-gray-400">
                            秒(초)
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* 이미지 업로드 & 미리보기 영역 */
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">
                        画像アップロード (이미지 업로드) もしくは テキスト (또는
                        텍스트)
                      </label>

                      {/* 💡 핵심: 사진이 업로드된 상태(http로 시작)가 아닐 때만 파일 선택창 보여주기 */}
                      {!q.image_text.startsWith("http") && (
                        <div className="flex items-center gap-3 mb-3">
                          <input
                            key={q.image_text ? "uploaded" : "empty"}
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(index, e)}
                            disabled={q.isUploading}
                            className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100 disabled:opacity-50"
                          />
                        </div>
                      )}

                      <div className="h-32 flex items-center justify-center">
                        {/* 1단계: 업로드 중이면 로딩 표시 */}
                        {q.isUploading ? (
                          <div className="text-sm text-sky-500 font-bold animate-pulse">
                            アップロード中... (업로드 중...)
                          </div>
                        ) : /* 2단계: 업로드가 완료되어 진짜 URL이 생겼다면 사진 표시 */
                        q.image_text.startsWith("http") ? (
                          <div className="relative w-32 h-32 rounded-xl overflow-hidden border-2 border-sky-200 shadow-sm">
                            {/*eslint-disable-next-line @next/next/no-img-element*/}
                            <img
                              src={q.image_text}
                              alt="preview"
                              className="object-cover w-full h-full"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateQuestion(index, "image_text", "")
                              }
                              className="absolute top-1 right-1 bg-white/70 backdrop-blur-sm text-gray-500 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold hover:bg-white transition-colors"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          /* 3단계: 둘 다 아니면 이모지/URL 입력창 표시 */
                          <input
                            type="text"
                            value={q.image_text}
                            onChange={(e) =>
                              updateQuestion(
                                index,
                                "image_text",
                                e.target.value,
                              )
                            }
                            placeholder="🍎 또는 URL"
                            className="w-full bg-white border-2 border-gray-100 focus:border-sky-400 rounded-xl px-3 py-2 outline-none transition-all text-xl"
                          />
                        )}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                        別解 (인정 답안 - 쉼표로 구분)
                      </label>
                      <input
                        type="text"
                        value={q.alt_answers}
                        onChange={(e) =>
                          updateQuestion(index, "alt_answers", e.target.value)
                        }
                        placeholder="アップル, apple"
                        className="w-full bg-white border-2 border-gray-100 focus:border-sky-400 rounded-xl px-3 py-2 outline-none transition-all text-sm"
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
