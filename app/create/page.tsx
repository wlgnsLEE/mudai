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
  Check,
} from "lucide-react";
import { CustomAlert } from "@/components/custom_alert";
import Loader from "@/components/dots_loader";

// 유튜브 URL에서 썸네일 추출하는 헬퍼 함수
const getYoutubeThumbnail = (url: string) => {
  if (!url) return null;
  const regExp =
    /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  if (match && match[2].length === 11) {
    return `https://img.youtube.com/vi/${match[2]}/mqdefault.jpg`;
  }
  return null;
};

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
  ];

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [type, setType] = useState("画像");
  const [isPublic, setIsPublic] = useState(true);

  // 전체 문제 리스트 상태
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

  const [isSettingsOpen, setIsSettingsOpen] = useState(true); // 기본정보 모달 오픈 여부
  const [isSettingsComplete, setIsSettingsComplete] = useState(false); // 기본정보 설정 완료 여부
  const [isTagListOpen, setIsTagListOpen] = useState(false); // 태그목록 토글 상태

  // 1. 현재 어떤 문제를 수정/추가 모달로 열어두고 있는지 제어할 인덱스 상태 (null 이면 모달 닫힘)
  const [editingQuestionIndex, setEditingQuestionIndex] = useState<
    number | null
  >(null);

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
    onConfirm: () => {},
  });

  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");

  const closeAlert = () =>
    setAlertConfig((prev) => ({ ...prev, isOpen: false }));
  const showAlert = (
    title: string,
    message: string,
    type: "success" | "error" | "info",
    onConfirm = closeAlert,
  ) => {
    setAlertConfig({ isOpen: true, title, message, type, onConfirm });
  };

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag))
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    else {
      if (selectedTags.length >= 2) {
        showAlert("制限", "タグは最大2つまで選択できます！", "info");
        return;
      }

      setSelectedTags([...selectedTags, tag]);
    }
  };

  // 모바일 및 접근 권한 체크 (기존 그대로 병합 유지)
  useEffect(() => {
    const checkAccess = async () => {
      const isWidthMobile = window.innerWidth < 512;
      const isUserAgentMobile = /iPhone|iPad|iPod|Android/i.test(
        navigator.userAgent,
      );

      if (isWidthMobile || isUserAgentMobile) {
        showAlert(
          "モバイルではご利用いただけません。",
          "クイズの作成はPCで可能です！",
          "info",
          () => {
            closeAlert();
            router.push("/");
          },
        );
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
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
        if (profile && profile.nickname) setAuthor(profile.nickname);
        else {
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
    checkAccess();
  }, [router]);

  // 수정 모드 데이터 불러오기 (기존 로직 완벽 보존)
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

            setQuestions(
              qData.map((q: any) => ({
                ...q,
                isUploading: false,
                isAnswerUploading: false,
              })),
            );
            // setIsSettingsComplete(true);
            // setIsSettingsOpen(false);
          }
        } catch (error) {
          console.error("데이터 로딩 에러:", error);
        }
      };
      fetchQuizData();
    }
  }, [editId]);

  // 문제 추가 버튼 클릭 시 -> 새 데이터 밀어넣고 해당 모달 즉시 열기
  const handleAddNewQuestion = () => {
    const newQuestion = {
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
    };
    setQuestions([...questions, newQuestion]);
    setEditingQuestionIndex(questions.length); // 방금 생성된 카드의 인덱스로 모달을 엶
  };

  const removeQuestion = (index: number, e: React.MouseEvent) => {
    e.stopPropagation(); // 카드 클릭 이벤트와 겹치지 않게 방지
    if (questions.length === 1) {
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

  // 이미지 업로드 로직 (기존 함수 바인딩 그대로 유지)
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
      const { error: uploadError } = await supabase.storage
        .from("quiz-images")
        .upload(fileName, file);
      if (uploadError) throw uploadError;
      const { data } = supabase.storage
        .from("quiz-images")
        .getPublicUrl(fileName);
      pendingUploads.current.push({ bucket: "quiz-images", path: fileName });
      updateQuestion(index, "image_text", data.publicUrl);
    } catch (error) {
      showAlert(
        "アップロード失敗",
        "画像のアップロード中にエラーが発生しました。",
        "error",
      );
    } finally {
      updateQuestion(index, "isUploading", false);
    }
  };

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
      const { error: uploadError } = await supabase.storage
        .from("quiz-images")
        .upload(fileName, file);
      if (uploadError) throw uploadError;
      const { data } = supabase.storage
        .from("quiz-images")
        .getPublicUrl(fileName);
      pendingUploads.current.push({ bucket: "quiz-images", path: fileName });
      updateQuestion(index, "answer_image", data.publicUrl);
    } catch (error) {
      showAlert(
        "アップロード失敗",
        "正解画像のアップロード中にエラーが発生しました。",
        "error",
      );
    } finally {
      updateQuestion(index, "isAnswerUploading", false);
    }
  };

  // 최종 제출 로직 (기존 로직 완벽 동일)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isInvalidQuestion = questions.some((q) => {
      if (!q.answer) return true;
      return type === "動画" ? !q.youtube_url : !q.image_text;
    });

    if (!title || !author || isInvalidQuestion) {
      showAlert(
        "入力確認",
        "問題の内容(画像/URL)と答えをすべて入力してください。",
        "error",
      );
      return;
    }
    setIsSubmitting(true);

    try {
      let finalThumbnailUrl = "";
      if (thumbnailFile) {
        const fileExt = thumbnailFile.name.split(".").pop();
        const fileName = `thumb_${Date.now()}.${fileExt}`;
        await supabase.storage
          .from("quiz-thumbnails")
          .upload(fileName, thumbnailFile);
        finalThumbnailUrl = supabase.storage
          .from("quiz-thumbnails")
          .getPublicUrl(fileName).data.publicUrl;
      } else if (
        thumbnailPreview.startsWith("http") ||
        thumbnailPreview == questions[0].image_text
      ) {
        finalThumbnailUrl = thumbnailPreview;
      } else if (
        questions.length > 0 &&
        questions[0].image_text.startsWith("http")
      ) {
        try {
          const response = await fetch(questions[0].image_text);
          const blob = await response.blob();
          const ext = blob.type.split("/")[1] || "png";
          const fileName = `auto_thumb_${Date.now()}.${ext}`;
          await supabase.storage
            .from("quiz-thumbnails")
            .upload(fileName, blob, { contentType: blob.type });
          finalThumbnailUrl = supabase.storage
            .from("quiz-thumbnails")
            .getPublicUrl(fileName).data.publicUrl;
        } catch (copyError) {
          console.error(copyError);
        }
      }

      const quizPayload = {
        title,
        type,
        author,
        user_id: userId,
        tags: selectedTags,
        description,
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

      const BACKEND_URL =
        process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const response = await fetch(
        editId
          ? `${BACKEND_URL}/api/quizzes/${editId}`
          : `${BACKEND_URL}/api/quizzes`,
        {
          method: editId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.access_token}`,
          },
          body: JSON.stringify(quizPayload),
        },
      );
      const result = await response.json();

      if (result.status === "success") {
        pendingUploads.current = [];
        showAlert(
          "完了",
          editId ? "クイズを更新しました！ 🎉" : "クイズが完成しました！ 🎉",
          "success",
          () => {
            closeAlert();
            router.push("/my-quizzes");
          },
        );
      } else throw new Error(result.message);
    } catch (error) {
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

  // 페이지 언마운트 시 임시파일 자동 청소 (기존 그대로 유지)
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
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ files: uploads }),
            keepalive: true,
          });
        } catch (error) {
          console.error("임시 파일 청소 실패:", error);
        }
      };
      cleanupPendingFiles();
    };
  }, []);

  // 모달에서 현재 수정 중인 단일 문제 데이터 가리키기
  const currentEditingQuestion =
    editingQuestionIndex !== null ? questions[editingQuestionIndex] : null;

  return (
    <div className="min-h-screen bg-gradient-back relative overflow-hidden">
      {/* 1. Header (기본 정보 수정 모달이 열리지 않았을 때만 노출) */}
      <motion.header
        className="relative z-10 p-6"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex flex-col">
            <h1 className="text-2xl sm:text-4xl font-black text-slate-700 dark:text-zinc-200 mb-1 -mx-3 sm:-mx-6">
              {isSettingsComplete ? `「 ${title} 」` : "クイズを作る"}
            </h1>
            {isSettingsComplete && (
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="flex items-center gap-1.5 text-sky-600 dark:text-zinc-300 font-bold text-sm hover:underline cursor-pointer w-fit"
              >
                <Settings2 className="w-4 h-4" /> 基本情報の編集
              </button>
            )}
          </div>
          <Link href="/">
            <motion.div
              className="group flex overflow-hidden items-center gap-2 bg-white px-5 py-3 rounded-full border border-white/30 text-slate-700 font-bold hover:bg-white/30 shadow-lg transition-all cursor-pointer dark:bg-zinc-700 dark:hover:bg-zinc-400 dark:border-zinc-600 dark:text-zinc-200"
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

      {/* 2. 메인 대시보드 (그리드 문제 카드 리스트) */}
      <main
        className={`relative z-10 px-6 pb-20 transition-all duration-500 ${
          isSettingsOpen || editingQuestionIndex !== null
            ? "blur-md pointer-events-none opacity-50 scale-95"
            : "blur-0 opacity-100 scale-100"
        }`}
      >
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="bg-white/95 backdrop-blur-xl rounded-[2rem] p-6 shadow-2xl border dark:bg-zinc-700 dark:border-zinc-600">
            <h2 className="text-xl sm:text-2xl font-black text-gray-800 dark:text-zinc-200 mb-6 flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-sky-500 dark:text-zinc-200" />
              問題の構成
              <span className="text-sm font-bold text-gray-400">
                ({questions.length}問)
              </span>
            </h2>

            {/* 문제 카드 그리드 배치 */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {questions.map((q, index) => {
                const ytThumb =
                  type === "動画" ? getYoutubeThumbnail(q.youtube_url) : null;

                return (
                  <motion.div
                    key={index}
                    onClick={() => setEditingQuestionIndex(index)} // 카드 클릭 시 모달 열기
                    className="relative aspect-[3/4] rounded-2xl bg-gray-50 border-2 border-gray-200 p-3 flex flex-col justify-between shadow-md hover:shadow-xl hover:border-sky-400 transition-all cursor-pointer dark:bg-zinc-800 dark:border-zinc-800 dark:hover:border-zinc-300 group overflow-hidden"
                    whileHover={{ y: -4 }}
                  >
                    {/* 카드 상단: 문제 번호 및 삭제 버튼 */}
                    <div className="flex items-center justify-between z-10">
                      <span className="bg-sky-500 text-white font-black text-xs px-2.5 py-1 rounded-lg dark:bg-zinc-600">
                        Q{index + 1}
                      </span>
                      <motion.button
                        type="button"
                        onClick={(e) => removeQuestion(index, e)}
                        className="opacity-0 group-hover:opacity-100 bg-red-500 text-white p-1.5 rounded-full shadow-md hover:bg-red-600 transition-all cursor-pointer"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </motion.button>
                    </div>

                    {/* 카드 중앙: 문제 타입별 자동 썸네일/텍스트 프리뷰 프리뷰 */}
                    <div className="flex-1 flex items-center justify-center my-3 relative overflow-hidden rounded-xl bg-gray-100 dark:bg-zinc-900 border border-gray-200/50 dark:border-none">
                      {type === "動画" && ytThumb ? (
                        <img
                          src={ytThumb}
                          alt="yt-thumb"
                          className="w-full h-full object-cover"
                        />
                      ) : type === "文字だけ" && q.image_text ? (
                        <p className="text-xs font-black text-center px-2 text-gray-700 dark:text-zinc-300 line-clamp-4">
                          {q.image_text}
                        </p>
                      ) : q.image_text.startsWith("http") ? (
                        <img
                          src={q.image_text}
                          alt="img-thumb"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-gray-300 dark:text-zinc-600 flex flex-col items-center gap-1">
                          {type === "動画" ? (
                            <Video className="w-6 h-6" />
                          ) : type === "文字だけ" ? (
                            <PencilLine className="w-6 h-6" />
                          ) : (
                            <ImageIcon className="w-6 h-6" />
                          )}
                          <span className="text-[10px] font-bold">未入力</span>
                        </div>
                      )}
                    </div>

                    {/* 카드 하단: 정답 미리보기 요약 */}
                    <div className="text-center truncate z-10">
                      <p className="text-xs font-black text-gray-800 dark:text-zinc-200">
                        {q.answer || "答えを入力"}
                      </p>
                    </div>
                  </motion.div>
                );
              })}

              {/* 문제 추가 카드 버튼 */}
              <motion.button
                type="button"
                onClick={handleAddNewQuestion}
                className="aspect-[3/4] rounded-2xl bg-sky-50/50 hover:bg-sky-50 border-2 border-dashed border-sky-200 flex flex-col items-center justify-center gap-2 cursor-pointer dark:bg-zinc-800/30 dark:border-zinc-600 dark:hover:bg-zinc-800 group transition-all"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="bg-sky-500 text-white p-3 rounded-full group-hover:scale-110 transition-transform shadow-lg dark:bg-zinc-500">
                  <Plus className="w-6 h-6" />
                </div>
                <span className="font-bold text-sm text-sky-700 dark:text-zinc-400">
                  問題を増やす
                </span>
              </motion.button>
            </div>
          </div>

          {/* 최종 공개 저장 버튼 */}
          <motion.button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-blue-600 to-sky-500 text-white font-black text-xl py-5 rounded-2xl shadow-2xl flex items-center justify-center gap-3 disabled:opacity-50 cursor-pointer dark:from-zinc-400 dark:to-zinc-600"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {isSubmitting ? (
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white" />
            ) : (
              <>
                <Save className="w-6 h-6" />
                {editId || !isPublic ? "変更を保存する" : "クイズを公開する！"}
              </>
            )}
          </motion.button>
        </div>
      </main>

      {/* 3. 개별 문제 작성 및 수정을 담당할 모달 (Overlay) */}
      <AnimatePresence>
        {editingQuestionIndex !== null && currentEditingQuestion && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 overflow-y-auto">
            {/* 반투명 블러 백드롭 */}
            <motion.div
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingQuestionIndex(null)} // 여백 클릭 시 모달 닫기
            />

            {/* 모달 박스 몸체 */}
            <motion.div
              className="relative w-full max-w-4xl bg-white dark:bg-zinc-800 rounded-[1.5rem] shadow-2xl border border-white/20 z-10 max-h-[90vh] flex flex-col"
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
            >
              {/* 상단 타이틀 구역 */}
              <div className="p-6 border-b dark:border-zinc-700 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white px-3 py-1 rounded-xl font-black dark:from-zinc-400 dark:to-zinc-700">
                    Q{editingQuestionIndex + 1}
                  </span>
                  <h3 className="text-xl font-black text-gray-800 dark:text-zinc-200">
                    問題カードの編集
                  </h3>
                </div>
                <button
                  onClick={() => setEditingQuestionIndex(null)}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-700 transition-all cursor-pointer"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* 중앙 컨텐츠 작성 구역 (스크롤 지원) */}
              <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1">
                {/* 영상 / 텍스트 / 이미지 입력부 분기 처리 */}
                {type === "動画" ? (
                  <div className="bg-white p-5 rounded-2xl border-2 border-blue-200 dark:bg-zinc-700 dark:border-zinc-700 shadow-xl">
                    <label className="block text-sm font-bold text-blue-600 mb-3 flex items-center gap-2 dark:text-zinc-200">
                      <Video className="w-4 h-4" /> YouTube リンクと再生区間
                    </label>
                    <input
                      type="text"
                      value={currentEditingQuestion.youtube_url}
                      onChange={(e) =>
                        updateQuestion(
                          editingQuestionIndex,
                          "youtube_url",
                          e.target.value,
                        )
                      }
                      placeholder="https://youtu.be/..."
                      className="w-full bg-gray-50 border-2 rounded-xl px-4 py-3 outline-none dark:bg-zinc-900 dark:border-zinc-900 dark:text-zinc-200 shadow-xl focus:-translate-y-1 focus:shadow-2xl dark:focus:border-b-zinc-400 ease-in-out duration-500 transition-all"
                    />
                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <input
                        type="number"
                        min="0"
                        value={currentEditingQuestion.start_time ?? ""}
                        onChange={(e) => {
                          const rawValue = e.target.value;

                          Number(rawValue) >= currentEditingQuestion.end_time
                            ? (currentEditingQuestion.end_time =
                                Number(rawValue) + 1)
                            : null;

                          updateQuestion(
                            editingQuestionIndex,
                            "start_time",
                            rawValue === ""
                              ? ""
                              : Math.max(0, Number(rawValue)),
                          );
                        }}
                        placeholder="開始(秒)"
                        className="w-full bg-gray-50 border-2 rounded-xl px-4 py-3 text-center outline-none dark:bg-zinc-900 dark:border-zinc-900 dark:text-zinc-200 shadow-xl focus:-translate-y-1 focus:shadow-2xl dark:focus:border-b-zinc-400 ease-in-out duration-500 transition-all"
                      />
                      <input
                        type="number"
                        min="0"
                        value={currentEditingQuestion.end_time || ""}
                        onChange={(e) => {
                          const rawValue = e.target.value;

                          updateQuestion(
                            editingQuestionIndex,
                            "end_time",
                            rawValue === ""
                              ? ""
                              : Number(rawValue) <=
                                  currentEditingQuestion.start_time
                                ? currentEditingQuestion.start_time + 1
                                : Number(rawValue),
                          );
                        }}
                        placeholder="終了(秒)"
                        className="w-full bg-gray-50 border-2 rounded-xl px-4 py-3 text-center outline-none dark:bg-zinc-900 dark:border-zinc-900 dark:text-zinc-200 shadow-xl focus:-translate-y-1 focus:shadow-2xl dark:focus:border-b-zinc-400 ease-in-out duration-500 transition-all"
                      />
                    </div>
                  </div>
                ) : type === "文字だけ" ? (
                  /* 텍스트(文字だけ) 전용 UI */
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3 dark:text-zinc-200 flex items-center gap-2">
                      <PencilLine className="w-4 h-4" /> 問題文を入力
                    </label>
                    <textarea
                      value={currentEditingQuestion.image_text}
                      onChange={(e) =>
                        updateQuestion(
                          editingQuestionIndex,
                          "image_text",
                          e.target.value,
                        )
                      }
                      placeholder="ここに出題するテキストを入力してください"
                      className="w-full min-h-36 bg-white border-2 rounded-2xl px-4 py-3 outline-none text-xl shadow-lg font-bold text-center dark:bg-zinc-900 dark:border-zinc-900 dark:text-zinc-200 focus:-translate-y-1 focus:shadow-2xl dark:focus:border-b-zinc-400 ease-in-out duration-500 transition-all resize-y"
                    />
                  </div>
                ) : (
                  /* 이미지(画像, 一部表示) 전용 UI */
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-3 dark:text-zinc-200 flex items-center gap-1">
                        <ImageIcon className="w-4 h-4" /> 画像アップロード
                      </label>
                      {!currentEditingQuestion.image_text.startsWith(
                        "http",
                      ) && (
                        <label className="block cursor-pointer">
                          <div className="min-h-42 group bg-sky-50 border-2 border-sky-200 border-dashed rounded-xl px-6 py-10 hover:bg-sky-100 transition-all flex justify-center items-center dark:bg-zinc-900 dark:border-zinc-900 dark:hover:bg-zinc-950 hover:-translate-y-1 hover:shadow-2xl ease-in-out duration-500">
                            {currentEditingQuestion.isUploading ? (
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
                            onChange={(e) =>
                              handleImageUpload(editingQuestionIndex, e)
                            }
                            disabled={currentEditingQuestion.isUploading}
                            className="hidden"
                          />
                        </label>
                      )}
                      <div className="flex items-center justify-center mt-2">
                        {currentEditingQuestion.image_text.startsWith(
                          "http",
                        ) ? (
                          <div className="relative group">
                            <img
                              src={currentEditingQuestion.image_text}
                              alt="preview"
                              className="min-w-60 max-w-80 max-h-48 object-contain rounded-xl shadow-md bg-white dark:bg-zinc-900"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateQuestion(
                                  editingQuestionIndex,
                                  "image_text",
                                  "",
                                )
                              }
                              className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white w-6 h-6 rounded-full flex items-center justify-center shadow-lg transition-all cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </div>

                    {/* 정답 이미지 영역 */}
                    <div className="sm:border-l border-gray-200 dark:border-zinc-700 sm:pl-6">
                      <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-1 dark:text-zinc-200">
                        <ImageIcon className="w-4 h-4 text-gray-700 dark:text-zinc-200" />
                        正解の画像（任意）
                      </label>
                      <div className="flex items-center gap-4 justify-center">
                        {currentEditingQuestion.answer_image ? (
                          <div className="relative group">
                            <img
                              src={currentEditingQuestion.answer_image}
                              alt="answer preview"
                              className="min-w-60 max-w-80 max-h-48 object-contain rounded-xl shadow-md bg-white dark:bg-zinc-900"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateQuestion(
                                  editingQuestionIndex,
                                  "answer_image",
                                  "",
                                )
                              }
                              className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white w-6 h-6 rounded-full flex items-center justify-center shadow-lg transition-all cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <label className="block cursor-pointer w-full">
                            <div className="min-h-42 bg-sky-50 border-2 border-sky-200 border-dashed rounded-xl px-6 py-10 hover:bg-sky-100 transition-all flex justify-center items-center dark:bg-zinc-900 dark:border-zinc-900 dark:hover:bg-zinc-950 hover:-translate-y-1 hover:shadow-2xl ease-in-out duration-500">
                              {currentEditingQuestion.isAnswerUploading ? (
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-500" />
                              ) : (
                                <div className="text-center">
                                  <Upload className="w-8 h-8 text-sky-500 mx-auto mb-2 dark:text-zinc-400" />
                                  <p className="font-bold text-sky-700 text-sm dark:text-zinc-400">
                                    クリックして正解画像をアップロード
                                  </p>
                                </div>
                              )}
                            </div>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) =>
                                handleAnswerImageUpload(editingQuestionIndex, e)
                              }
                              disabled={
                                currentEditingQuestion.isAnswerUploading
                              }
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* 정답 및 힌트 공통 기입 구역 */}
                <div className="grid md:grid-cols-3 gap-4 pt-4 border-t dark:border-zinc-700">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-2 dark:text-zinc-200">
                      答え（正解）
                    </label>
                    <input
                      type="text"
                      value={currentEditingQuestion.answer}
                      onChange={(e) =>
                        updateQuestion(
                          editingQuestionIndex,
                          "answer",
                          e.target.value,
                        )
                      }
                      placeholder="答えを入力"
                      className="w-full outline-none bg-gray-50 border-gray-100 focus:border-b-sky-400 border-2 rounded-xl px-4 py-3 font-bold dark:bg-zinc-900 dark:border-zinc-900 dark:text-zinc-200 shadow-lg focus:-translate-y-1 focus:shadow-2xl dark:focus:border-b-zinc-400 ease-in-out duration-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-2 dark:text-zinc-200">
                      別解（カンマ区切り）
                    </label>
                    <input
                      type="text"
                      value={currentEditingQuestion.alt_answers}
                      onChange={(e) =>
                        updateQuestion(
                          editingQuestionIndex,
                          "alt_answers",
                          e.target.value,
                        )
                      }
                      placeholder="別解１、別解２、。。。"
                      className="w-full outline-none bg-gray-50 border-gray-100 focus:border-b-sky-400 border-2 rounded-xl px-4 py-3 font-bold dark:bg-zinc-900 dark:border-zinc-900 dark:text-zinc-200 shadow-lg focus:-translate-y-1 focus:shadow-2xl dark:focus:border-b-zinc-400 ease-in-out duration-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-2 flex items-center gap-1 dark:text-zinc-200">
                      <Lightbulb className="w-3 h-3" />
                      ヒント（任意）
                    </label>
                    <input
                      type="text"
                      value={currentEditingQuestion.hint}
                      onChange={(e) =>
                        updateQuestion(
                          editingQuestionIndex,
                          "hint",
                          e.target.value,
                        )
                      }
                      placeholder="ヒントを入力"
                      className="w-full outline-none bg-gray-50 border-gray-100 focus:border-b-sky-400 border-2 rounded-xl px-4 py-3 font-bold dark:bg-zinc-900 dark:border-zinc-900 dark:text-zinc-200 shadow-lg focus:-translate-y-1 focus:shadow-2xl dark:focus:border-b-zinc-400 ease-in-out duration-500 transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* 하단 확인 버튼 구역 */}
              <div className="p-4 border-t dark:border-zinc-700 flex justify-end">
                <button
                  type="button"
                  onClick={() => setEditingQuestionIndex(null)}
                  className="bg-gradient-to-r from-sky-400 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700 px-8 py-3.5 rounded-xl font-black shadow-md flex items-center gap-2 cursor-pointer text-sm"
                >
                  <Check className="w-5 h-5" strokeWidth={4} /> 変更を適用
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. 기본 정보 & 공개 설정 모달 (Overlay) */}
      <AnimatePresence>
        {isSettingsOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            <motion.div
              className="relative w-full max-w-5xl bg-white dark:bg-zinc-800 rounded-[1.5rem] shadow-2xl overflow-hidden border border-white/20"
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
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-zinc-200 mb-2">
                          タイトル
                        </label>
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="タイトルを入力"
                          className="w-full bg-gray-50 border-2 border-gray-100 focus:border-b-sky-400 rounded-2xl px-5 py-4 outline-none transition-all font-medium text-sm sm:text-lg dark:bg-zinc-900 dark:border-zinc-900 dark:placeholder-zinc-400 dark:text-zinc-200 shadow-lg focus:-translate-y-1 focus:shadow-2xl dark:focus:border-b-zinc-400 ease-in-out duration-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-zinc-200 mb-2">
                          説明
                        </label>
                        <textarea
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="クイズの説明を入力"
                          rows={3}
                          className="w-full bg-gray-50 border-2 border-gray-100 focus:border-b-sky-400 rounded-2xl px-5 py-4 outline-none transition-all resize-none font-medium text-sm sm:text-lg dark:bg-zinc-900 dark:border-zinc-900 dark:placeholder-zinc-400 dark:text-zinc-200 shadow-lg focus:-translate-y-1 focus:shadow-2xl dark:focus:border-b-zinc-400 ease-in-out duration-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2 dark:text-zinc-200">
                        サムネイル
                      </label>
                      <div className="w-full h-48 sm:h-56 aspect-video rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-zinc-800 dark:to-zinc-950 border-gray-300 flex items-center justify-center relative group dark:hover:bg-zinc-950 hover:-translate-y-1 hover:shadow-2xl ease-in-out duration-500">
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
                            <div className="w-full h-48 sm:h-56 rounded-2xl px-6 py-4 text-sky-600 hover:bg-sky-100 transition-all flex flex-col justify-center items-center gap-3 dark:text-zinc-400 dark:hover:bg-zinc-950 hover:-translate-y-1 hover:shadow-2xl ease-in-out duration-500">
                              <Upload className="w-5 h-5" />
                              <p className="font-bold text-xs sm:text-sm">
                                サムネイルをアップロード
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
                            className={`flex items-center justify-center gap-2 p-3 rounded-xl transition-all font-bold text-sm cursor-pointer bg-gradient-to-br ${
                              type === opt.value
                                ? "from-cyan-400 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700"
                                : "bg-gray-100 dark:bg-zinc-700 text-gray-500 dark:text-zinc-400"
                            }`}
                          >
                            <opt.icon className="w-4 h-4" /> {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      {/* 공개/비공개 설정 */}
                      <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-zinc-200 mb-3">
                          公開設定
                        </label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setIsPublic(true)}
                            className={`cursor-pointer text-sm flex-1 flex items-center justify-center gap-2 p-3 rounded-xl font-bold transition-all bg-gradient-to-br ${
                              isPublic
                                ? "from-sky-400 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700 shadow-md"
                                : "bg-gray-100 dark:bg-zinc-700 text-gray-500"
                            }`}
                          >
                            <Eye className="w-4 h-4" /> 公開
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsPublic(false)}
                            className={`cursor-pointer text-sm flex-1 flex items-center justify-center gap-2 p-3 rounded-xl font-bold transition-all ${
                              !isPublic
                                ? "bg-zinc-800 text-white shadow-md"
                                : "bg-gray-100 dark:bg-zinc-700 text-gray-500"
                            }`}
                          >
                            <EyeOff className="w-4 h-4" /> 非公開
                          </button>
                        </div>
                      </div>

                      {/* 태그 등록 구역 */}
                      <div className="pt-2">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setIsTagListOpen(!isTagListOpen)}
                            className={`flex items-center gap-2 px-4 py-3 rounded-xl font-bold text-sm transition-all cursor-pointer ${selectedTags.length > 0 ? "bg-gradient-to-br from-sky-400 to-blue-500 text-white dark:from-zinc-200 dark:to-zinc-400 dark:text-zinc-700 dark:hover:bg-zinc-200" : "bg-gray-200 text-gray-600 hover:bg-gray-100 dark:bg-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"}`}
                          >
                            <Plus
                              className={`w-4 h-4 transition-transform duration-300 ${isTagListOpen ? "rotate-45" : ""}`}
                            />
                            <span>
                              タグを追加{" "}
                              {selectedTags.length > 0 &&
                                `(${selectedTags.length}/2)`}
                            </span>
                          </button>

                          {/* 태그 창이 닫혀있을 때도 선택된 태그들을 뱃지로 하단 노출 */}
                          {!isTagListOpen && selectedTags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2 mb-2">
                              {selectedTags.map((tag) => (
                                <span
                                  key={tag}
                                  className="bg-sky-50 dark:bg-zinc-900 text-sky-600 dark:text-zinc-400 text-xs font-bold px-2.5 py-1 rounded-lg"
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* 애니메이션과 함께 열리는 태그 리스트 */}
                        <AnimatePresence>
                          {isTagListOpen && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="overflow-hidden mt-1"
                            >
                              <div className="flex flex-wrap gap-2 p-3 bg-gray-50 dark:bg-zinc-900 rounded-2xl border-2 border-dashed border-gray-200 dark:border-zinc-700">
                                {TAG_LIST.map((tag) => {
                                  const isSelected = selectedTags.includes(tag);
                                  return (
                                    <button
                                      key={tag}
                                      type="button"
                                      onClick={() => toggleTag(tag)}
                                      className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                                        isSelected
                                          ? "bg-gradient-to-br from-sky-400 to-blue-500 text-white shadow-sm dark:from-zinc-400 dark:to-zinc-700"
                                          : "bg-white border text-gray-500 hover:bg-gray-100 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-700"
                                      }`}
                                    >
                                      #{tag}
                                    </button>
                                  );
                                })}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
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
                    className="w-full bg-gradient-to-r from-sky-400 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700 font-black py-4 rounded-2xl shadow-xl flex items-center justify-center gap-2 disabled:opacity-30 cursor-pointer"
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
