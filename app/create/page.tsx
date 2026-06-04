"use client";

import React, { useState, useEffect, Suspense, useRef } from "react";
import Link from "next/link";
import YouTube from "react-youtube";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { supabase } from "@/lib/supabase"; // DB 연동
import {
  Home,
  Plus,
  X,
  Upload,
  Image as ImageIcon,
  Video,
  Eye,
  Save,
  Tag as TagIcon,
  FileText,
  EyeOff,
  ArrowRight,
  Settings2,
  PencilLine,
} from "lucide-react";
import { CustomAlert } from "@/components/custom_alert";
import Loader from "@/components/dots_loader";
import { ApiError } from "@/lib/api/client";
import { createQuiz, getQuizForEdit, updateQuiz } from "@/lib/api/quizzes";
import { cleanupStorage } from "@/lib/api/storage";
import type { CleanupFile, QuizMutationPayload } from "@/types/api";
import { TimeDurationInput } from "@/features/quiz-create/components/TimeDurationInput";
import type { YoutubePreviewPlayer } from "@/features/quiz-create/types";
import { QuestionCardGrid } from "@/features/quiz-create/components/QuestionCardGrid";
import { QuestionEditModal } from "@/features/quiz-create/components/QuestionEditModal";
import { QUIZ_TAG_LIST } from "@/features/quiz-create/constants";
import {
  createEmptyQuestion,
  type CreateQuestion,
} from "@/features/quiz-create/types";
import {
  createStorageFileName,
  getYoutubeThumbnail,
  toSecondsNumber,
} from "@/features/quiz-create/utils";

function CreateQuizContent() {
  const router = useRouter();
  const TAG_LIST = QUIZ_TAG_LIST;

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [type, setType] = useState("画像");
  const [isPublic, setIsPublic] = useState(true);

  // 전체 문제 리스트 상태
  const [questions, setQuestions] = useState<CreateQuestion[]>([
    createEmptyQuestion(),
  ]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(true); // 기본정보 모달 오픈 여부
  const [isSettingsComplete, setIsSettingsComplete] = useState(false); // 기본정보 설정 완료 여부
  const [isTagListOpen, setIsTagListOpen] = useState(false); // 태그목록 토글 상태

  // 1. 현재 어떤 문제를 수정/추가 모달로 열어두고 있는지 제어할 인덱스 상태 (null 이면 모달 닫힘)
  const [editingQuestionIndex, setEditingQuestionIndex] = useState<
    number | null
  >(null);
  const [previewPlayer, setPreviewPlayer] =
    useState<YoutubePreviewPlayer | null>(null);
  const [videoDuration, setVideoDuration] = useState<number>(0);

  const pendingUploads = useRef<CleanupFile[]>([]);
  const accessTokenRef = useRef<string | null>(null);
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

  // 모달이 열리거나 다른 문제로 넘어갈 때 플레이어 상태 초기화
  useEffect(() => {
    setPreviewPlayer(null);
    setVideoDuration(0);
  }, [editingQuestionIndex]);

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
        accessTokenRef.current = session.access_token;
        setUserId(session.user.id);
        setIsCheckingAuth(false);
      }
    };
    checkAccess();
  }, [router]);

  // 수정 모드 데이터 불러오기 (기존 로직 완벽 보존)
  useEffect(() => {
    if (!editId) return;

    const fetchQuizData = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          showAlert(
            "ログインが必要",
            "クイズを編集するにはログインが必要です。",
            "info",
            () => {
              closeAlert();
              router.push("/login");
            },
          );
          return;
        }

        // 수정용 상세 API는 공개/비공개와 관계없이 작성자만 접근 가능하다.
        const result = await getQuizForEdit(editId, session.access_token);

        if (result.status === "success") {
          const { quiz, questions: qData } = result;

          if (quiz.user_id !== session.user.id) {
            showAlert(
              "アクセスできません",
              "このクイズを編集する権限がありません。",
              "error",
              () => {
                closeAlert();
                router.push("/my-quizzes");
              },
            );
            return;
          }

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
        }
      } catch (error) {
        console.error("データ読み込みエラー:", error);

        if (error instanceof ApiError && error.status === 403) {
          showAlert(
            "アクセスできません",
            "このクイズを編集する権限がありません。",
            "error",
            () => {
              closeAlert();
              router.push("/my-quizzes");
            },
          );
          return;
        }

        if (error instanceof ApiError && error.status === 404) {
          showAlert(
            "見つかりません",
            "クイズが見つかりませんでした。",
            "error",
            () => {
              closeAlert();
              router.push("/my-quizzes");
            },
          );
          return;
        }

        showAlert(
          "エラー",
          "クイズ情報の読み込みに失敗しました。",
          "error",
          () => {
            closeAlert();
            router.push("/my-quizzes");
          },
        );
      }
    };
    fetchQuizData();
  }, [editId]);

  // 문제 추가 버튼 클릭 시 -> 새 데이터 밀어넣고 해당 모달 즉시 열기
  const handleAddNewQuestion = () => {
    // 기본 문제 구조를 한 곳에서 생성해 필드 누락을 방지한다.
    const newQuestion = createEmptyQuestion();

    setQuestions([...questions, newQuestion]);
    setEditingQuestionIndex(questions.length); // 방금 생성된 카드의 인덱스로 모달을 연다.
  };

  const removeQuestion = (index: number, e: React.MouseEvent) => {
    e.stopPropagation(); // 카드 클릭 이벤트와 겹치지 않게 방지
    if (questions.length === 1) {
      showAlert("注意", "最低1つの問題が必要です！", "error");
      return;
    }
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestion = <K extends keyof CreateQuestion>(
    index: number,
    field: K,
    value: CreateQuestion[K],
  ) => {
    setQuestions((prevQuestions) => {
      const newQuestions = [...prevQuestions];

      // 존재하지 않는 인덱스 업데이트를 방지
      if (!newQuestions[index]) return prevQuestions;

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

    if (!userId) {
      showAlert(
        "ログインが必要",
        "画像をアップロードするにはログインが必要です。",
        "error",
      );
      return;
    }

    updateQuestion(index, "isUploading", true);
    try {
      const fileExt = file.name.split(".").pop() || "png";
      const fileName = createStorageFileName({
        userId,
        prefix: "question",
        fileExt,
      });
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
    if (!userId) {
      showAlert(
        "ログインが必要",
        "画像をアップロードするにはログインが必要です。",
        "error",
      );
      return;
    }
    updateQuestion(index, "isAnswerUploading", true);
    try {
      const fileExt = file.name.split(".").pop() || "png";
      const fileName = createStorageFileName({
        userId,
        prefix: "answer",
        fileExt,
      });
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
        // 유저가 썸네일파일을 직접 업로드한 경우
        if (!userId) {
          throw new Error("Missing userId");
        }

        const fileExt = thumbnailFile.name.split(".").pop() || "png";
        const fileName = createStorageFileName({
          userId,
          prefix: "thumb",
          fileExt,
        });
        const { error: uploadError } = await supabase.storage
          .from("quiz-thumbnails")
          .upload(fileName, thumbnailFile);

        if (uploadError) throw uploadError;

        // 저장 실패나 페이지 이탈 시 방금 올린 썸네일도 cleanup 대상에 포함한다.
        pendingUploads.current.push({
          bucket: "quiz-thumbnails",
          path: fileName,
        });

        finalThumbnailUrl = supabase.storage
          .from("quiz-thumbnails")
          .getPublicUrl(fileName).data.publicUrl;
      } else if (
        thumbnailPreview.startsWith("http") &&
        !thumbnailPreview?.includes("auto_thumb") &&
        !thumbnailPreview?.includes("placehold") &&
        !thumbnailPreview?.includes("img")
      ) {
        // 유저가 썸네일파일을 직접 업로드 하지 않은 상태에서,
        // 사진 문제일 경우에 첫 번째 문제의 사진이 변함이 없을 때만
        finalThumbnailUrl = thumbnailPreview;
      } else if (questions.length > 0) {
        // 썸네일이 없을 때, 문제 타입에 맞춰 첫 번째 문제로 자동 생성!
        const firstQ = questions[0];

        if (type === "動画" && firstQ.youtube_url) {
          // [유튜브 퀴즈] 첫 번째 문제의 유튜브 썸네일 추출 (이미 만들어둔 함수 재활용!)
          const ytThumb = getYoutubeThumbnail(firstQ.youtube_url);
          if (ytThumb) finalThumbnailUrl = ytThumb;
        } else if (type === "文字だけ" && firstQ.image_text) {
          // [텍스트 퀴즈] 첫 문제의 텍스트(최대 15자)가 적힌 깔끔한 썸네일 이미지 자동 생성 API 사용 (일본어 완벽 지원)
          const fallbackText = encodeURIComponent(
            firstQ.image_text.substring(0, 15) +
              (firstQ.image_text.length > 15 ? "..." : ""),
          );
          finalThumbnailUrl = `https://placehold.jp/40/38bdf8/ffffff/600x400.png?text=${fallbackText}`;
        } else if (firstQ.image_text.startsWith("http")) {
          // [사진 문제] 첫 번째 문제의 사진이 바뀌었을 때 새로 적용
          try {
            const response = await fetch(firstQ.image_text);
            const blob = await response.blob();
            const ext = blob.type.split("/")[1] || "png";
            if (!userId) {
              throw new Error("Missing userId");
            }

            const fileName = createStorageFileName({
              userId,
              prefix: "auto_thumb",
              fileExt: ext,
            });

            const { error: uploadError } = await supabase.storage
              .from("quiz-thumbnails")
              .upload(fileName, blob, { contentType: blob.type });

            if (uploadError) throw uploadError;

            // 첫 문제 이미지에서 자동 생성한 썸네일도 임시 파일로 추적한다.
            pendingUploads.current.push({
              bucket: "quiz-thumbnails",
              path: fileName,
            });

            finalThumbnailUrl = supabase.storage
              .from("quiz-thumbnails")
              .getPublicUrl(fileName).data.publicUrl;
          } catch (copyError) {
            console.error(copyError);
            finalThumbnailUrl = firstQ.image_text;
          }
        }
      }
      const quizPayload: QuizMutationPayload = {
        title,
        type,
        author,
        user_id: userId,
        tags: selectedTags,
        description,
        thumbnail_url: finalThumbnailUrl,
        is_public: isPublic,
        questions: questions.map((q) => ({
          // UI 상태를 제외하고 백엔드가 필요한 필드만 보낸다.
          image_text: q.image_text,
          answer: q.answer,
          alt_answers: q.alt_answers,
          hint: q.hint,
          answer_image:
            q.answer_image ||
            (q.image_text.startsWith("http") ? q.image_text : ""),
          youtube_url: q.youtube_url,
          start_time: toSecondsNumber(q.start_time),
          end_time: toSecondsNumber(q.end_time),
        })),
      };

      const {
        data: { session },
      } = await supabase.auth.getSession();

      const token = session?.access_token ?? accessTokenRef.current;

      if (!token) {
        showAlert(
          "ログインが必要",
          "もう一度ログインしてください。",
          "info",
          () => {
            closeAlert();
            router.push("/login");
          },
        );
        return;
      }

      // 최신 토큰을 cleanup에서도 재사용할 수 있게 보관한다.
      accessTokenRef.current = token;

      const result = editId
        ? await updateQuiz(editId, quizPayload, token)
        : await createQuiz(quizPayload, token);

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
      }
    } catch (error) {
      console.error("Quiz submit error:", error);

      if (error instanceof ApiError && error.status === 401) {
        showAlert(
          "ログインが必要",
          "もう一度ログインしてください。",
          "info",
          () => {
            closeAlert();
            router.push("/login");
          },
        );
        return;
      }

      if (error instanceof ApiError && error.status === 403) {
        showAlert(
          "アクセスできません",
          "このクイズを保存する権限がありません。",
          "error",
        );
        return;
      }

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
        const token = accessTokenRef.current;
        if (!token) {
          console.warn("cleanup skipped: missing access token");
          return;
        }

        try {
          await cleanupStorage({
            files: uploads,
            token,
            // 페이지 이동/언마운트 중에도 브라우저가 요청을 최대한 유지하도록 한다.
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
        <div className="max-w-7xl mx-auto flex items-center justify-between">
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
        <div className="max-w-7xl mx-auto space-y-8">
          <QuestionCardGrid
            questions={questions}
            quizType={type}
            onOpenQuestion={setEditingQuestionIndex}
            onRemoveQuestion={removeQuestion}
            onAddQuestion={handleAddNewQuestion}
          />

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
      {/* 개별 문제 편집 모달: 영상/이미지/텍스트 입력 UI는 별도 컴포넌트로 분리 */}
      <QuestionEditModal
        question={currentEditingQuestion}
        questionIndex={editingQuestionIndex}
        quizType={type}
        videoDuration={videoDuration}
        previewPlayer={previewPlayer}
        onClose={() => setEditingQuestionIndex(null)}
        onUpdateQuestion={updateQuestion}
        onImageUpload={handleImageUpload}
        onAnswerImageUpload={handleAnswerImageUpload}
        onPreviewPlayerReady={setPreviewPlayer}
        onVideoDurationChange={setVideoDuration}
      />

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
              className="relative w-full max-w-5xl lg:min-h-170 bg-white dark:bg-zinc-800 rounded-[1.5rem] shadow-2xl overflow-hidden border border-white/20"
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 pb-2 sm:p-6 sm:pb-3 border-b dark:border-zinc-700">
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

                <div className="space-y-4 px-4">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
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
                          className="w-full lg:h-50 bg-gray-50 border-2 border-gray-100 focus:border-b-sky-400 rounded-2xl px-5 py-4 outline-none transition-all resize-none font-medium text-sm sm:text-lg dark:bg-zinc-900 dark:border-zinc-900 dark:placeholder-zinc-400 dark:text-zinc-200 shadow-lg focus:-translate-y-1 focus:shadow-2xl dark:focus:border-b-zinc-400 ease-in-out duration-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2 dark:text-zinc-200">
                        サムネイル
                      </label>
                      <div className="w-full h-48 sm:h-56 lg:h-76 aspect-video rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-zinc-800 dark:to-zinc-950 border-gray-300 flex items-center justify-center relative group dark:hover:bg-zinc-950 hover:-translate-y-1 hover:shadow-2xl ease-in-out duration-500">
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
                            <div className="w-full h-48 sm:h-56 lg:h-76 rounded-2xl px-6 py-4 text-sky-600 hover:bg-sky-100 transition-all flex flex-col justify-center items-center gap-3 dark:text-zinc-400 dark:hover:bg-zinc-950 hover:-translate-y-1 hover:shadow-2xl ease-in-out duration-500">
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
                      <label className="block text-sm font-bold text-gray-700 dark:text-zinc-200 mb-2">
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
                        <label className="block text-sm font-bold text-gray-700 dark:text-zinc-200 mb-2">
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

                <div className="flex gap-3 px-4 py-3 sm:px-6 sm:py-3 border-t dark:border-zinc-700">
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
