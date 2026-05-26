"use client";

import React, { useState, useEffect, Suspense, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { supabase } from "@/lib/supabase"; // DB 연동
import {
  Home,
  Plus,
  X,
  Upload,
  Image as ImageIcon,
  Music,
  Video,
  Eye,
  Save,
  Tag as TagIcon,
  User,
  FileText,
  Clock,
  Lightbulb,
  CheckCircle,
  Trash2,
  EyeOff,
  ArrowRight,
  Settings2,
  PencilLine,
  Info,
} from "lucide-react";
import { CustomAlert } from "@/components/custom_alert";
import Loader from "@/components/dots_loader";

function CreateQuizContent() {
  const router = useRouter();
  const TAG_LIST = [
    "ゲーム",
    "放送",
    "漫画",
    "常識",
    "人物",
    "スポーツ",
    "ネタ",
  ]; // 태그 리스트

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [type, setType] = useState("画像");
  const [isPublic, setIsPublic] = useState(true);
  const [questions, setQuestions] = useState([
    {
      image_text: "",
      answer: "",
      alt_answers: "",
      hint: "",
      answer_image: "",
      isUploading: false,
      isAnswerUploading: false,
      youtube_url: "",
      start_time: 0,
      end_time: 0,
    },
  ]);

  const [isSettingsOpen, setIsSettingsOpen] = useState(true); // 모달 오픈 여부
  const [isSettingsComplete, setIsSettingsComplete] = useState(false); // 설정 완료 여부

  const pendingUploads = useRef<{ bucket: string; path: string }[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info" as "success" | "error" | "info",
    onConfirm: () => {}, // 확인 버튼 클릭 시 실행할 함수
  });

  const [isMobile, setIsMobile] = useState(false);

  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");

  const closeAlert = () =>
    setAlertConfig((prev) => ({ ...prev, isOpen: false }));

  // 알림창을 쉽게 띄우기 위한 헬퍼 함수
  const showAlert = (
    title: string,
    message: string,
    type: "success" | "error" | "info",
    onConfirm = closeAlert,
  ) => {
    setAlertConfig({ isOpen: true, title, message, type, onConfirm });
  };

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  useEffect(() => {
    const checkMobile = () => {
      // 1. 화면 너비 체크 (일반적인 태블릿/모바일 기준 1024px 혹은 768px)
      const isWidthMobile = window.innerWidth < 512;

      // 2. 기기 정보 체크 (애플, 안드로이드 키워드 확인)
      const isUserAgentMobile = /iPhone|iPad|iPod|Android/i.test(
        navigator.userAgent,
      );

      // 두 조건 중 하나라도 만족하면 모바일 환경으로 간주
      // (혹은 서비스 특성에 따라 AND 조건으로 더 엄격하게 관리)
      if (isWidthMobile || isUserAgentMobile)
        showAlert(
          "モバイルではご利用いただけません。",
          "クイズの作成はPCで可能です！",
          "info",
          () => {
            closeAlert();
            router.push("/");
          },
        );
    };

    checkMobile(); // 초기 실행
  }, [router]);

  //  1. 진짜 권한 체크 (로그인 안 했으면 쫓아냄!)
  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        //alert("クイズを作るにはログインが必要です。");
        //router.push("/login");
        showAlert(
          "ログインが必要",
          "クイズを作るにはログインが必要です。",
          "info",
          () => {
            closeAlert();
            router.push("/login");
          },
        );
      } else {
        const { data: profile } = await supabase
          .from("profiles")
          .select("nickname")
          .eq("id", session.user.id)
          .single();

        // 프로필에 닉네임이 있으면 그걸 쓰고, 없으면 이메일 앞부분 사용
        if (profile && profile.nickname) {
          setAuthor(profile.nickname);
        } else {
          showAlert(
            "エラー",
            "サーバとの通信中にエラーが発生しました",
            "error",
            () => {
              closeAlert();
              router.push("../");
            },
          );
        }

        setUserId(session.user.id);
        setIsCheckingAuth(false);
      }
    };

    checkAuth();
  }, [router]);

  useEffect(() => {
    if (editId) {
      const fetchQuizData = async () => {
        try {
          const BACKEND_URL =
            process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
          const response = await fetch(`${BACKEND_URL}/api/quizzes/${editId}`);
          const result = await response.json();

          if (result.status === "success") {
            const { quiz, questions: qData } = result;

            setTitle(quiz.title);
            setType(quiz.type);
            setDescription(quiz.description || "");
            setSelectedTags(quiz.tags || []);
            setThumbnailPreview(quiz.thumbnail_url || "");
            setIsPublic(quiz.is_public ?? true);

            // DB 문제 데이터에 프론트엔드용 업로드 상태값을 추가해서 세팅!
            setQuestions(
              qData.map((q: any) => ({
                ...q,
                isUploading: false,
                isAnswerUploading: false,
              })),
            );
          }
        } catch (error) {
          console.error("데이터 로딩 에러:", error);
        }
      };
      fetchQuizData();
    }
  }, [editId]);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        image_text: "",
        answer: "",
        alt_answers: "",
        hint: "",
        answer_image: "",
        isUploading: false,
        isAnswerUploading: false,
        youtube_url: "",
        start_time: 0,
        end_time: 0,
      },
    ]);
  };

  const removeQuestion = (index: number) => {
    if (questions.length === 1) {
      // alert("最低1つの問題が必要です！");
      showAlert("注意", "最低1つの問題が必要です！", "error");
      return;
    }
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestion = (
    index: number,
    field: string,
    value: string | boolean | number,
  ) => {
    setQuestions((prevQuestions) => {
      const newQuestions = [...prevQuestions];
      newQuestions[index] = { ...newQuestions[index], [field]: value };
      return newQuestions;
    });
  };

  // 2-1. 이미지 업로드 로직
  const handleImageUpload = async (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    updateQuestion(index, "isUploading", true);

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("quiz-images")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from("quiz-images")
        .getPublicUrl(filePath);

      pendingUploads.current.push({ bucket: "quiz-images", path: filePath });

      updateQuestion(index, "image_text", data.publicUrl);
    } catch (error) {
      console.error("업로드 에러:", error);
      //alert("画像のアップロードに失敗しました。");
      showAlert(
        "アップロード失敗",
        "画像のアップロード中にエラーが発生しました。",
        "error",
      );
    } finally {
      updateQuestion(index, "isUploading", false);
    }
  };

  // 2-2. 정답 이미지 전용 업로드 로직
  const handleAnswerImageUpload = async (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    updateQuestion(index, "isAnswerUploading", true);

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `answer_${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("quiz-images") // 기존 버킷을 같이 사용
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from("quiz-images")
        .getPublicUrl(filePath);

      pendingUploads.current.push({ bucket: "quiz-images", path: filePath });

      // answer_image 필드에 URL 저장
      updateQuestion(index, "answer_image", data.publicUrl);
    } catch (error) {
      console.error("정답 이미지 업로드 에러:", error);
      showAlert(
        "アップロード失敗",
        "正解画像のアップロード中にエラーが発生しました。",
        "error",
      );
    } finally {
      updateQuestion(index, "isAnswerUploading", false);
    }
  };

  // 3. 제출 및 썸네일 자동생성 로직
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const isInvalidQuestion = questions.some((q) => {
      if (!q.answer) return true;

      if (type === "動画") {
        return !q.youtube_url;
      } else {
        return !q.image_text;
      }
    });

    if (!title || !author || isInvalidQuestion) {
      showAlert(
        "入力確認",
        "タイトル、問題の内容(画像/URL)と答えをすべて入力してください。",
        "error",
      );
      return;
    }
    setIsSubmitting(true);

    try {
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
      // 상황 B: Edit모드로 진입했을 때, 썸네일을 올리지는 않았지만 원래 쓰던 썸네일이 있을 때
      else if (
        thumbnailPreview.startsWith("http") ||
        thumbnailPreview == questions[0].image_text
      ) {
        finalThumbnailUrl = thumbnailPreview;
      }
      // 상황 C: 첫 번째 문제에 사진이 있는 경우 (자동 생성)
      else if (
        questions.length > 0 &&
        questions[0].image_text.startsWith("http")
      ) {
        try {
          const firstImageSource = questions[0].image_text;
          const response = await fetch(firstImageSource);
          const blob = await response.blob();

          const ext = blob.type.split("/")[1] || "png";
          const fileName = `auto_thumb_${Date.now()}.${ext}`;

          const { error: uploadError } = await supabase.storage
            .from("quiz-thumbnails")
            .upload(fileName, blob, {
              contentType: blob.type,
            });

          if (uploadError) throw uploadError;

          const { data } = supabase.storage
            .from("quiz-thumbnails")
            .getPublicUrl(fileName);
          finalThumbnailUrl = data.publicUrl;
        } catch (copyError) {
          console.error("썸네일 자동 생성 중 에러:", copyError);
        }
      }

      const quizPayload = {
        title,
        type,
        author,
        user_id: userId,
        tags: selectedTags,
        description: description,
        thumbnail_url: finalThumbnailUrl,
        is_public: isPublic,
        questions: questions.map((q) => ({
          image_text: q.image_text,
          answer: q.answer,
          alt_answers: q.alt_answers,
          hint: q.hint,
          answer_image:
            q.answer_image ||
            (q.image_text.startsWith("http") ? q.image_text : ""),
          youtube_url: q.youtube_url,
          start_time: Number(q.start_time),
          end_time: Number(q.end_time),
        })),
      };

      //  백엔드 API 호출 (3-Tier)
      const BACKEND_URL =
        process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

      // 1. 현재 로그인된 유저의 세션(토큰) 가져오기
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const token = session?.access_token; // 입장권!

      const url = editId
        ? `${BACKEND_URL}/api/quizzes/${editId}`
        : `${BACKEND_URL}/api/quizzes`;
      const method = editId ? "PUT" : "POST";

      const response = await fetch(url, {
        method: method, // PUT 또는 POST
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(quizPayload),
      });

      const result = await response.json();

      if (result.status === "success") {
        pendingUploads.current = [];

        const successMsg = editId
          ? "クイズを更新しました！ 🎉"
          : "クイズが完成しました！ 🎉";
        showAlert("完了", successMsg, "success", () => {
          closeAlert();
          router.push("/my-quizzes");
        });
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      console.error("저장 에러:", error);
      showAlert(
        "エラー",
        "エラーが発生しました。もう一度お試しください。",
        "error",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const typeOptions = [
    {
      value: "画像",
      label: "画像",
      icon: ImageIcon,
      color: "from-blue-500 to-cyan-500",
    },
    {
      value: "一部表示",
      label: "一部表示",
      icon: Eye,
      color: "from-purple-500 to-pink-500",
    },
    {
      value: "文字だけ",
      label: "文字だけ",
      icon: PencilLine,
      color: "from-green-500 to-emerald-500",
    },
    {
      value: "動画",
      label: "動画",
      icon: Video,
      color: "from-orange-500 to-red-500",
    },
  ];

  // 컴포넌트가 사라질 때(뒤로가기, 취소 등) 실행
  useEffect(() => {
    return () => {
      const cleanupPendingFiles = async () => {
        const uploads = pendingUploads.current;
        if (uploads.length === 0) return;

        try {
          const BACKEND_URL =
            process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

          await fetch(`${BACKEND_URL}/api/storage/cleanup`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            // 백엔드가 이해할 수 있게 { files: [...] } 형태로 보냄
            body: JSON.stringify({ files: uploads }),

            //  핵심: 페이지가 꺼지더라도 이 백그라운드 요청이 취소되지 않고 끝까지 가도록 보장합니다!
            keepalive: true,
          });
        } catch (error) {
          console.error("임시 파일 청소 실패:", error);
        }
      };

      cleanupPendingFiles();
    };
  }, []);

  const selectedTypeOption = typeOptions.find((opt) => opt.value === type);

  return (
    <div className="min-h-screen bg-gradient-back relative overflow-hidden">
      {/* 1. Header */}
      <motion.header
        className="relative z-10 p-6"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex flex-col">
            <h1 className="text-2xl sm:text-4xl font-black text-slate-700 dark:text-zinc-200 mb-1 sm:-mx-6">
              {isSettingsComplete ? `「 ${title} 」` : "クイズを作る"}
            </h1>
            {isSettingsComplete && (
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="flex items-center gap-1.5 text-sky-600 dark:text-zinc-300 font-bold text-sm hover:underline cursor-pointer"
              >
                <Settings2 className="w-4 h-4" /> 基本情報の編集
              </button>
            )}
          </div>
          <Link href="/">
            <motion.div
              className="group flex overflow-hidden items-center gap-2 bg-white px-5 py-3 rounded-full border border-white/30 text-slate-700 font-bold hover:bg-white/30 shadow-lg transition-all cursor-pointer dark:bg-zinc-700 dark:hover:bg-zinc-400 dark:border-zinc-600 dark:text-zinc-200 dark:hover:text-zinc-700"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Home className="w-4 h-4 block origin-center transition-transform duration-500 ease-in-out sm:group-hover:translate-x-[3em] sm:group-hover:rotate-360 group-hover:scale-160 group-hover:fill-current" />
              <span className="hidden sm:inline block ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-y-[5em]">
                キャンセル
              </span>
            </motion.div>
          </Link>
        </div>
      </motion.header>

      {/* 2. Main Form Area (모달 오픈시 블러 처리) */}
      <main
        className={`relative z-10 px-6 pb-20 transition-all duration-500 ${isSettingsOpen ? "blur-md pointer-events-none opacity-50 scale-95" : "blur-0 opacity-100 scale-100"}`}
      >
        <motion.form
          onSubmit={handleSubmit}
          className="max-w-5xl mx-auto space-y-6"
        >
          {/* 문제 리스트 영역 */}
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border dark:bg-zinc-700 dark:border-zinc-600">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-3 rounded-2xl dark:from-zinc-100 dark:to-zinc-500">
                  <CheckCircle className="w-6 h-6 text-white dark:text-zinc-700" />
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-gray-800 dark:text-zinc-200">
                  問題リスト
                  <span className="text-base sm:text-lg text-sky-500 ml-2 dark:text-zinc-400">
                    ({questions.length}問)
                  </span>
                </h2>
              </div>
            </div>

            <div className="space-y-6">
              <AnimatePresence mode="popLayout">
                {questions.map((q, index) => (
                  <motion.div
                    key={index}
                    className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-2xl border-2 relative dark:from-zinc-500 dark:to-zinc-500 dark:border-zinc-600"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                  >
                    <div className="absolute -top-3 -left-3 bg-gradient-to-br from-blue-500 to-cyan-500 text-white w-10 h-10 rounded-full flex items-center justify-center font-black shadow-lg dark:from-zinc-100 dark:to-zinc-400 dark:text-zinc-700">
                      Q{index + 1}
                    </div>
                    {questions.length > 1 && (
                      <motion.button
                        type="button"
                        onClick={() => removeQuestion(index)}
                        className="absolute -top-3 -right-3 bg-red-500 text-white w-10 h-10 rounded-full flex items-center justify-center shadow-lg cursor-pointer hover:bg-red-600"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <Trash2 className="w-5 h-5" />
                      </motion.button>
                    )}

                    <div className="space-y-4 mt-4">
                      {/* 영상/사진/텍스트 입력부 (기존 로직 그대로) */}
                      {type === "動画" ? (
                        <div className="bg-white p-5 rounded-2xl border-2 border-blue-200 dark:bg-zinc-700">
                          <label className="block text-sm font-bold text-blue-600 mb-3 flex items-center gap-2 dark:text-zinc-200">
                            <Video className="w-4 h-4" /> YouTube
                            リンクと再生区間
                          </label>
                          <input
                            type="text"
                            value={q.youtube_url}
                            onChange={(e) =>
                              updateQuestion(
                                index,
                                "youtube_url",
                                e.target.value,
                              )
                            }
                            placeholder="https://youtu.be/..."
                            className="w-full bg-gray-50 border-2 rounded-xl px-4 py-3 outline-none dark:bg-zinc-900 dark:border-zinc-600 dark:text-zinc-200"
                          />
                          <div className="grid grid-cols-2 gap-4 mt-4">
                            <input
                              type="number"
                              value={q.start_time || ""}
                              onChange={(e) =>
                                updateQuestion(
                                  index,
                                  "start_time",
                                  Number(e.target.value),
                                )
                              }
                              placeholder="開始(秒)"
                              className="w-full bg-gray-50 border-2 rounded-xl px-4 py-3 text-center dark:bg-zinc-900 dark:border-zinc-600 dark:text-zinc-200"
                            />
                            <input
                              type="number"
                              value={q.end_time || ""}
                              onChange={(e) =>
                                updateQuestion(
                                  index,
                                  "end_time",
                                  Number(e.target.value),
                                )
                              }
                              placeholder="終了(秒)"
                              className="w-full bg-gray-50 border-2 rounded-xl px-4 py-3 text-center dark:bg-zinc-900 dark:border-zinc-600 dark:text-zinc-200"
                            />
                          </div>
                        </div>
                      ) : type === "文字だけ" ? (
                        /*  텍스트(文字だけ) 전용 UI */
                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-3 dark:text-zinc-200 flex items-center gap-2">
                            <PencilLine className="w-4 h-4" /> 問題文を入力
                          </label>
                          <textarea
                            value={q.image_text}
                            onChange={(e) =>
                              updateQuestion(
                                index,
                                "image_text",
                                e.target.value,
                              )
                            }
                            placeholder="ここに出題するテキストを入力してください"
                            className="w-full min-h-48 bg-white border-2 rounded-2xl px-5 py-4 outline-none text-xl font-bold text-center dark:bg-zinc-900 dark:border-zinc-600 dark:text-zinc-200 resize-y"
                          />
                        </div>
                      ) : (
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-bold text-gray-700 mb-3 dark:text-zinc-200 flex items-center gap-1">
                              <ImageIcon className="w-4 h-4" /> 画像アップロード
                            </label>
                            {!q.image_text.startsWith("http") && (
                              <label className="block cursor-pointer">
                                <div className="min-h-42 group bg-sky-50 border-2 border-sky-200 border-dashed rounded-xl px-6 py-10 hover:bg-sky-100 transition-all flex justify-center items-center dark:bg-zinc-900 dark:border-zinc-600 dark:hover:bg-zinc-700">
                                  {q.isUploading ? (
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-500" />
                                  ) : (
                                    <div className="text-center">
                                      <Upload className="w-8 h-8 text-sky-500 mx-auto mb-2 dark:text-zinc-400" />
                                      <p className="font-bold text-sky-700 text-sm dark:text-zinc-400">
                                        クリックして画像をアップロード
                                      </p>
                                    </div>
                                  )}
                                </div>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handleImageUpload(index, e)}
                                  disabled={q.isUploading}
                                  className="hidden"
                                />
                              </label>
                            )}
                            <div className="flex items-center justify-center mt-2">
                              {q.image_text.startsWith("http") ? (
                                <div className="relative group">
                                  <img
                                    src={q.image_text}
                                    alt="preview"
                                    className="min-w-60 max-w-80 max-h-48 object-contain rounded-xl shadow-md bg-white dark:bg-zinc-900"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateQuestion(index, "image_text", "")
                                    }
                                    className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white w-6 h-6 rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              ) : null}
                            </div>
                          </div>

                          {/* Answer Image */}
                          <div className="sm:border-l-2 border-dashed border-gray-200 dark:border-zinc-600 sm:pl-4">
                            <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-1 dark:text-zinc-200">
                              <ImageIcon className="w-4 h-4 text-green-500 dark:text-zinc-200" />
                              正解の画像（任意）
                              <span className="hidden lg:inline text-xs font-normal text-gray-500 dark:text-zinc-200">
                                ※未指定の場合、問題の画像が表示されます
                              </span>
                              <span className="inline-block lg:hidden relative group cursor-pointer text-gray-100 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200 text-xs bg-slate-400 dark:bg-zinc-800 px-0.5 py-0.5 rounded-full font-normal">
                                <Info className="w-4 h-4 dark:text-zinc-200" />
                                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 bg-slate-800 text-white text-xs font-normal px-3 py-2 rounded-xl shadow-xl whitespace-nowrap z-50">
                                  ※未指定の場合、問題の画像が表示されます
                                  {/* 말풍선 아래쪽 뾰족한 꼬리 삼각형 */}
                                  <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800" />
                                </span>
                              </span>
                            </label>

                            <div className="flex items-center gap-4 justify-center">
                              {q.answer_image ? (
                                <div className="relative group">
                                  <img
                                    src={q.answer_image}
                                    alt="answer preview"
                                    className="min-w-60 max-w-80 max-h-48 object-contain rounded-xl shadow-md bg-white dark:bg-zinc-900"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateQuestion(index, "answer_image", "")
                                    }
                                    className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white w-6 h-6 rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              ) : (
                                <label className="block cursor-pointer w-full">
                                  <div className="min-h-42 bg-green-50/50 border-2 border-green-200 border-dashed rounded-xl px-6 py-10 hover:bg-green-50 transition-all flex justify-center items-center dark:bg-zinc-900 dark:border-zinc-600 dark:hover:bg-zinc-700">
                                    {q.isAnswerUploading ? (
                                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500" />
                                    ) : (
                                      <div className="text-center">
                                        <Upload className="w-8 h-8 text-green-500 mx-auto mb-2 dark:text-zinc-400" />
                                        <p className="font-bold text-green-700 text-sm dark:text-zinc-400">
                                          クリックして正解画像をアップロード
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) =>
                                      handleAnswerImageUpload(index, e)
                                    }
                                    disabled={q.isAnswerUploading}
                                    className="hidden"
                                  />
                                </label>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 정답 및 힌트 (기존 로직 유지) */}
                      <div className="grid md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 mb-2 dark:text-zinc-200">
                            答え（正解）
                          </label>
                          <input
                            type="text"
                            value={q.answer}
                            onChange={(e) =>
                              updateQuestion(index, "answer", e.target.value)
                            }
                            placeholder="答えを入力"
                            className="w-full bg-white border-2 rounded-xl px-4 py-3 font-bold dark:bg-zinc-900 dark:border-zinc-600 dark:text-zinc-200"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-700 mb-2 dark:text-zinc-200">
                            別解（カンマ区切り）
                          </label>
                          <input
                            type="text"
                            value={q.alt_answers}
                            onChange={(e) =>
                              updateQuestion(
                                index,
                                "alt_answers",
                                e.target.value,
                              )
                            }
                            placeholder="別解１、別解２、。。。"
                            className="w-full bg-white border-2 rounded-xl px-4 py-3 font-bold dark:bg-zinc-900 dark:border-zinc-600 dark:text-zinc-200"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-700 mb-2 flex items-center gap-1 dark:text-zinc-200">
                            <Lightbulb className="w-3 h-3" />
                            ヒント（任意）
                          </label>
                          <input
                            type="text"
                            value={q.hint}
                            onChange={(e) =>
                              updateQuestion(index, "hint", e.target.value)
                            }
                            placeholder="ヒントを入力"
                            className="w-full bg-white border-2 rounded-xl px-4 py-3 font-bold dark:bg-zinc-900 dark:border-zinc-600 dark:text-zinc-200"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <motion.button
              type="button"
              onClick={addQuestion}
              className="mt-6 w-full bg-sky-50 hover:bg-sky-100 border-2 border-dashed border-sky-200 text-sky-700 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 cursor-pointer dark:bg-zinc-300 dark:text-zinc-700"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              <Plus className="w-5 h-5" /> 問題を追加する
            </motion.button>
          </div>

          <motion.button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-blue-600 to-sky-500 text-white font-black text-xl py-5 rounded-2xl shadow-2xl flex items-center justify-center gap-3 disabled:opacity-50 cursor-pointer"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {isSubmitting ? (
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white" />
            ) : (
              <>
                <Save className="w-6 h-6" />{" "}
                {editId ? "変更を保存する" : "クイズを公開する！"}
              </>
            )}
          </motion.button>
        </motion.form>
      </main>

      {/* 3.  기본 정보 & 공개 설정 모달 (Overlay) */}
      <AnimatePresence>
        {isSettingsOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* 배경 어둡게 */}
            <motion.div
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            {/* 모달 박스 */}
            <motion.div
              className="relative w-full max-w-5xl bg-white dark:bg-zinc-800 rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/20"
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
            >
              <div className="p-8 sm:p-10 space-y-8">
                <div className="flex items-center gap-3">
                  <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-3 rounded-2xl dark:from-zinc-100 dark:to-zinc-500">
                    <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-white dark:text-zinc-700" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-gray-800 dark:text-zinc-200">
                      基本情報設定
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-zinc-400">
                      クイズの基本情報を入力してください
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* 제목 & 설명 */}
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-zinc-200 mb-1">
                          タイトル
                        </label>
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="タイトルを入力"
                          className="w-full bg-gray-50 border-2 border-gray-200 focus:border-sky-400 rounded-2xl px-5 py-4 outline-none transition-all font-medium text-sm sm:text-lg dark:bg-zinc-900 dark:border-zinc-900 dark:focus:border-zinc-400 dark:placeholder-zinc-400 dark:text-zinc-200"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-zinc-200 mb-1">
                          説明
                        </label>
                        <textarea
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="クイズの説明を入力"
                          rows={3}
                          className="w-full bg-gray-50 border-2 border-gray-200 focus:border-sky-400 rounded-2xl px-5 py-4 outline-none transition-all resize-none font-medium text-sm sm:text-lg dark:bg-zinc-900 dark:border-zinc-900 dark:focus:border-zinc-400 dark:placeholder-zinc-400 dark:text-zinc-200"
                        />
                      </div>
                    </div>

                    {/* 썸네일 */}
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1 dark:text-zinc-200">
                        サムネイル
                      </label>
                      <div className="w-full h-48 sm:h-56 aspect-video rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-zinc-800 dark:to-zinc-950 border-gray-300 flex items-center justify-center relative group">
                        {thumbnailPreview ? (
                          <>
                            <img
                              src={thumbnailPreview}
                              className="w-full h-full object-cover rounded-2xl"
                            />
                            <button
                              onClick={() => {
                                setThumbnailFile(null);
                                setThumbnailPreview("");
                              }}
                              className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white w-8 h-8 rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <label className="flex-1 text-center cursor-pointer">
                            <div className="w-full h-48 sm:h-56 rounded-2xl px-6 py-4 text-sky-600 hover:bg-sky-100 transition-all flex flex-col justify-center items-center gap-3 dark:hover:bg-zinc-400 dark:text-zinc-400 dark:hover:text-zinc-900">
                              <Upload className="w-5 h-5" />
                              <p className="font-bold text-xs sm:text-sm">
                                <span className="hidden sm:inline">
                                  サムネイルをアップロード
                                </span>
                                <span className="inline sm:hidden">
                                  アップロード
                                </span>
                              </p>
                            </div>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  setThumbnailFile(file);
                                  setThumbnailPreview(
                                    URL.createObjectURL(file),
                                  );
                                }
                              }}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 타입 & 공개설정 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-zinc-200 mb-3">
                        タイプ
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {typeOptions.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setType(opt.value)}
                            className={`flex items-center justify-center gap-2 p-3 rounded-xl transition-all font-bold text-sm cursor-pointer bg-gradient-to-br ${type === opt.value ? "from-cyan-400 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 hover:from-cyan-600 hover:to-blue-700 dark:hover:from-zinc-50 dark:hover:to-zinc-100 text-white dark:text-zinc-700" : "bg-gray-100 dark:bg-zinc-700 text-gray-500 dark:text-zinc-400"}`}
                          >
                            <opt.icon className="w-4 h-4" /> {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-zinc-200 mb-3">
                        公開設定
                      </label>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setIsPublic(true)}
                          className={`cursor-pointer flex-1 flex items-center justify-center gap-2 p-3 rounded-xl font-bold transition-all bg-gradient-to-br ${isPublic ? "from-sky-400 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 hover:from-cyan-600 hover:to-blue-700 dark:hover:from-zinc-50 dark:hover:to-zinc-100 text-white dark:text-zinc-700 shadow-md" : "bg-gray-100 dark:bg-zinc-700 text-gray-500"}`}
                        >
                          <Eye className="w-4 h-4" /> 公開
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsPublic(false)}
                          className={`cursor-pointer flex-1 flex items-center justify-center gap-2 p-3 rounded-xl font-bold transition-all ${!isPublic ? "bg-zinc-800 text-white shadow-md" : "bg-gray-100 dark:bg-zinc-700 text-gray-500"}`}
                        >
                          <EyeOff className="w-4 h-4" /> 非公開
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    disabled={!title}
                    onClick={() => {
                      setIsSettingsComplete(true);
                      setIsSettingsOpen(false);
                    }}
                    className="w-full bg-gradient-to-r from-sky-400 to-blue-500 dark:from-zinc-100 dark:to-zinc-400  text-white dark:text-zinc-700 font-black py-4 rounded-2xl shadow-xl flex items-center justify-center gap-2 disabled:opacity-30 cursor-pointer"
                  >
                    問題を作成する <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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

export default function CreateQuizPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-back flex items-center justify-center text-white font-bold">
          読み込み中...
        </div>
      }
    >
      <CreateQuizContent />
    </Suspense>
  );
}
