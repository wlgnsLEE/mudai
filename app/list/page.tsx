"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Filter,
  Tag,
  Home,
  X,
  Music,
  Play,
  Sparkles,
  Grid,
  Clock,
  Users,
  ChevronDown,
  Zap,
  Eye,
  RefreshCw,
  CirclePlay,
  Dices,
  ImageIcon,
  PencilLine,
  Video,
  CircleSmall,
} from "lucide-react";
import { CustomAlert } from "@/components/custom_alert";
import Loader from "@/components/dots_loader";
import ListLoader from "@/components/list_loader";

// 퀴즈 데이터 형태 정의
type Quiz = {
  id: number;
  title: string;
  type: string;
  author: string;
  user_id?: string;
  tags: string[];
  plays: number;
  description?: string;
  thumbnail_url?: string;
};

export default function QuizList() {
  const TAG_LIST = [
    "ゲーム",
    "放送",
    "漫画",
    "常識",
    "人物",
    "スポーツ",
    "ネタ",
  ];

  const PAGE_SIZE = 24;

  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [nextCursor, setNextCursor] = useState<number | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const listRequestIdRef = useRef(0);

  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("すべて");
  const [searchQuery, setSearchQuery] = useState("");
  const [isTagMenuOpen, setIsTagMenuOpen] = useState(false);
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [selectedFilterTags, setSelectedFilterTags] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isQuickStartOpen, setIsQuickStartOpen] = useState(false);
  const [qsArtist, setQsArtist] = useState("");
  const [qsCount, setQsCount] = useState<number>(10);
  const [qsType, setQsType] = useState<string>("intro");
  const [qsDuration, setQsDuration] = useState<number>(3);
  const [qsTimeLimit, setQsTimeLimit] = useState<number>(0);

  const [isFetching, setIsFetching] = useState(false);
  const [qsTracks, setQsTracks] = useState<any[]>([]);
  const [isReviewOpen, setIsReviewOpen] = useState(false);

  const [isMobile, setIsMobile] = useState(false);

  const filterMenuRef = useRef<HTMLDivElement>(null);
  const seenIdsRef = useRef<Set<string>>(new Set());
  const router = useRouter();

  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info" as "success" | "error" | "info",
  });

  const closeAlert = () => setAlertConfig({ ...alertConfig, isOpen: false });

  // 알림창을 쉽게 띄우기 위한 헬퍼 함수 (선택 사항)
  const showAlert = (
    title: string,
    message: string,
    type: "success" | "error" | "info" = "info",
  ) => {
    setAlertConfig({ isOpen: true, title, message, type });
  };

  // 필터 외부 클릭 감지
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        filterMenuRef.current &&
        !filterMenuRef.current.contains(event.target as Node)
      ) {
        setIsCategoryMenuOpen(false);
        setIsTagMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearchQuery(searchQuery.trim());
    }, 300);

    return () => {
      window.clearTimeout(timer);
    };
  }, [searchQuery]);

  // 1. 백엔드 서버와 통신하여 데이터 가져오기
  const buildQuizListUrl = (cursor?: number | null) => {
    const BACKEND_URL =
      process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

    const params = new URLSearchParams();

    params.set("limit", String(PAGE_SIZE));

    if (cursor) {
      params.set("cursor", String(cursor));
    }

    if (selectedCategory !== "すべて") {
      params.set("type", selectedCategory);
    }

    if (debouncedSearchQuery) {
      params.set("q", debouncedSearchQuery);
    }

    if (selectedFilterTags.length > 0) {
      params.set("tags", selectedFilterTags.join(","));
    }

    return `${BACKEND_URL}/api/quizzes?${params.toString()}`;
  };

  const fetchQuizzes = async ({
    cursor = null,
    append = false,
  }: {
    cursor?: number | null;
    append?: boolean;
  } = {}) => {
    const requestId = ++listRequestIdRef.current;

    if (append) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }

    try {
      const response = await fetch(buildQuizListUrl(cursor));

      if (!response.ok) {
        throw new Error(`Failed to fetch quizzes: ${response.status}`);
      }

      const result = await response.json();

      // 검색어/필터 변경 직후 늦게 도착한 이전 요청 무시
      if (requestId !== listRequestIdRef.current) {
        return;
      }

      if (result.status === "success") {
        setQuizzes((prev) => {
          if (!append) {
            return result.data;
          }

          const existingIds = new Set(prev.map((quiz) => quiz.id));
          const newItems = result.data.filter(
            (quiz: Quiz) => !existingIds.has(quiz.id),
          );

          return [...prev, ...newItems];
        });

        setNextCursor(result.next_cursor ?? null);
        setHasMore(Boolean(result.has_more));
      } else {
        throw new Error(result.message || "Failed to fetch quizzes");
      }
    } catch (error) {
      console.error("서버 통신 에러:", error);
      showAlert("エラー", "サーバとの通信中にエラーが発生しました。", "error");
    } finally {
      if (requestId === listRequestIdRef.current) {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    }
  };

  useEffect(() => {
    fetchQuizzes({
      cursor: null,
      append: false,
    });
  }, [selectedCategory, debouncedSearchQuery, selectedFilterTags]);

  useEffect(() => {
    const checkMobile = () => {
      // 1. 화면 너비 체크 (일반적인 태블릿/모바일 기준 1024px 혹은 768px)
      const isWidthMobile = window.innerWidth < 768;

      // 2. 기기 정보 체크 (애플, 안드로이드 키워드 확인)
      const isUserAgentMobile = /iPhone|iPad|iPod|Android/i.test(
        navigator.userAgent,
      );

      // 두 조건 중 하나라도 만족하면 모바일 환경으로 간주
      // (혹은 서비스 특성에 따라 AND 조건으로 더 엄격하게 관리)
      setIsMobile(isWidthMobile || isUserAgentMobile);
    };

    checkMobile(); // 초기 실행
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // 파이썬 백엔드에서 유튜브 곡 검색해오기
  const fetchYouTubeTracks = async (
    artist: string,
    targetCount: number,
    isRefill: boolean | string = false,
  ) => {
    setIsFetching(true);
    const isRefillMode = !!isRefill;

    try {
      if (!isRefillMode) {
        seenIdsRef.current.clear();
      }

      const BACKEND_URL =
        process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
      const url = `${BACKEND_URL}/api/search?artist=${encodeURIComponent(
        artist,
      )}&limit=80`;
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => {
        controller.abort();
      }, 30000);

      const response = await fetch(url, {
        signal: controller.signal,
      });

      window.clearTimeout(timeoutId);

      if (!response.ok) {
        if (response.status === 504) {
          showAlert(
            "検索に時間がかかっています。",
            "少し時間を置いてからもう一度お試しください。",
            "error",
          );
          return;
        }

        if (response.status === 502) {
          showAlert(
            "検索に失敗しました。",
            "YouTube Musicから曲情報を取得できませんでした。",
            "error",
          );
          return;
        }

        throw new Error(`Search failed: ${response.status}`);
      }

      const data = await response.json();

      if (data.status === "success" && data.tracks) {
        const newUniqueTracks = data.tracks.filter((track: any) => {
          const videoId = track.id?.videoId;

          if (!videoId) {
            return false;
          }

          if (seenIdsRef.current.has(videoId)) {
            return false;
          }

          seenIdsRef.current.add(videoId);
          return true;
        });

        const neededCount = isRefillMode
          ? targetCount + 20 - qsTracks.length
          : targetCount + 20;
        const finalTracks = newUniqueTracks.slice(0, neededCount);

        if (isRefillMode) {
          setQsTracks((prev) => [...prev, ...finalTracks]);
        } else {
          setQsTracks(finalTracks);
        }
      } else {
        showAlert(
          "検索結果が見つかりませんでした。",
          "該当するアーティストの曲が見つかりませんでした。",
          "error",
        );
      }
    } catch (error: any) {
      console.error("백엔드 검색 에러:", error);

      if (error?.name === "AbortError") {
        showAlert(
          "検索に時間がかかっています。",
          "通信がタイムアウトしました。もう一度お試しください。",
          "error",
        );
      } else {
        showAlert(
          "エラー",
          "サーバとの通信中にエラーが発生しました。",
          "error",
        );
      }
    } finally {
      setIsFetching(false);
    }
  };

  // 3. 퀵스타트 퀴즈 시작 (SessionStorage 저장 후 이동)
  const handleStartQuickQuiz = () => {
    setIsFetching(true);
    try {
      const quickQuizData = {
        title: `⚡ クイック: ${qsArtist}`,
        description: `自動生成 (${
          qsType === "intro" ? "イントロ" : "ランダム"
        }, ${qsDuration}秒)`,
        timeLimit: 0,
        questionCount: qsCount,
      };

      const quickQuestions = qsTracks.map((track, index) => {
        const startTime =
          qsType === "intro" ? 0 : Math.floor(Math.random() * 60) + 30;
        return {
          id: index,
          youtube_url: "https://www.youtube.com/watch?v=" + track.id.videoId,
          start_time: startTime,
          end_time: startTime + qsDuration,
          answer: track.snippet.title,
          alt_answers: track.alt_answers || "",
          image_text: "🎵 曲のタイトルを当ててください！",
          hint: null,
        };
      });

      sessionStorage.setItem("quickStartQuiz", JSON.stringify(quickQuizData));
      sessionStorage.setItem(
        "quickStartQuestions",
        JSON.stringify(quickQuestions),
      );

      router.push(`/quiz?mode=quickstart`);
    } catch (error) {
      console.error("퀴즈 생성 에러:", error);
      showAlert(
        "クイズ作成エラー",
        "クイズの作成中にエラーが発生しました。",
        "error",
      );
    } finally {
      setIsFetching(false);
    }
  };

  const typeIcons: Record<string, string> = {
    画像: "🖼️",
    一部表示: "🔍",
    文字だけ: "🎵",
    動画: "🎬",
  };

  const typeColors: Record<string, string> = {
    画像: "from-blue-500 to-cyan-500",
    一部表示: "from-cyan-500 to-sky-500",
    文字だけ: "from-teal-500 to-cyan-500",
    動画: "from-blue-400 to-indigo-500",
  };

  return (
    <div className="min-h-screen bg-gradient-back relative overflow-hidden">
      {/* Header */}
      <motion.header
        className="relative z-10 p-3 sm:p-6"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="text-slate-700 dark:text-zinc-300">
            <h1 className="text-2xl sm:text-4xl font-black mb-1">クイズ一覧</h1>
            <p className="text-xs sm:text-sm font-medium">
              お好きなクイズを選んでチャレンジ！
            </p>
          </div>
          <Link href="/">
            <motion.div
              className="group flex items-center gap-2 bg-white/95 px-5 py-3 rounded-full text-slate-700 dark:text-zinc-300 font-bold dark:hover:bg-zinc-400 dark:bg-zinc-700 hover:bg-white/30 dark:hover:text-zinc-700 shadow-lg transition-all overflow-hidden"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Home className="w-4 h-4 block origin-center transition-transform duration-500 ease-in-out sm:group-hover:translate-x-[3.5em] sm:group-hover:rotate-360 group-hover:scale-160 group-hover:fill-current" />

              <span className="hidden sm:inline ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-y-[5em]">
                ホームへ戻る
              </span>
            </motion.div>
          </Link>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="relative z-10 px-2 sm:px-6 pb-20">
        <div className="max-w-7xl mx-auto">
          {/* Search & Filters */}
          <motion.div
            className="mb-8 relative z-50"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <div className="bg-white/95 dark:bg-zinc-700 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50 dark:border-zinc-700">
              <div
                className="flex flex-col md:flex-row gap-4"
                ref={filterMenuRef}
              >
                {/* Search Bar */}
                <div className="flex-1 relative">
                  <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 ease-in-out" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="タイトル、作成者で検索..."
                    className="w-full pl-14 focus:pl-5 pr-5 py-4 bg-gray-50 dark:bg-zinc-900 border-2 dark:border-1 border-gray-100 dark:border-zinc-900 focus:border-b-sky-400 rounded-2xl outline-none font-medium text-gray-700 dark:text-zinc-300 transition-all shadow-lg focus:-translate-y-1 focus:shadow-2xl dark:focus:border-b-zinc-400 ease-in-out duration-500"
                  />
                </div>

                {/* 타입 버튼과 태그 버튼을 가로로 묶어주는 래퍼 추가 */}
                <div className="flex gap-3 sm:gap-4 w-full md:w-auto">
                  {/* Category Filter */}
                  <div className="relative flex-1 md:flex-none">
                    <motion.button
                      onClick={() => {
                        setIsCategoryMenuOpen(!isCategoryMenuOpen);
                        setIsTagMenuOpen(false);
                      }}
                      //  w-full과 justify-between을 추가해서 모바일에서 버튼이 꽉 차고 화살표가 우측에 붙게 만듦!
                      className={`flex items-center justify-between w-full md:w-auto gap-2 px-4 sm:px-6 py-4 cursor-pointer shadow-lg rounded-2xl font-bold border-2 transition-all whitespace-nowrap ${
                        selectedCategory !== "すべて"
                          ? "bg-sky-50 border-sky-300 text-sky-700 dark:text-zinc-300 dark:border-zinc-400 dark:bg-zinc-500"
                          : "bg-gray-50 border-gray-100 text-gray-600 hover:bg-gray-100 dark:text-zinc-400 dark:border-zinc-900 dark:bg-zinc-900 dark:hover:bg-zinc-950"
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-center gap-2">
                        <Filter className="w-4 h-4 sm:w-5 sm:h-5" />
                        <span className="text-sm sm:text-base">
                          {selectedCategory === "すべて"
                            ? "タイプ"
                            : selectedCategory}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          isCategoryMenuOpen ? "rotate-180" : ""
                        }`}
                      />
                    </motion.button>

                    <AnimatePresence>
                      {isCategoryMenuOpen && (
                        <motion.div
                          className="absolute top-full mt-2 left-0 z-20 bg-white dark:bg-zinc-700 rounded-2xl shadow-2xl p-2 w-56 border border-gray-100 dark:border-zinc-600"
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                        >
                          {[
                            {
                              label: "すべて",
                              value: "すべて",
                              icon: CircleSmall,
                            },
                            { label: "画像", value: "画像", icon: ImageIcon },
                            {
                              label: "一部表示",
                              value: "一部表示",
                              icon: Eye,
                            },
                            {
                              label: "文字だけ",
                              value: "文字だけ",
                              icon: PencilLine,
                            },
                            { label: "動画", value: "動画", icon: Video },
                          ].map((cat) => (
                            <motion.button
                              key={cat.value}
                              onClick={() => {
                                setSelectedCategory(cat.value);
                                setIsCategoryMenuOpen(false);
                              }}
                              className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-xl transition-all ${
                                selectedCategory === cat.value
                                  ? "bg-sky-500 text-white dark:bg-zinc-400"
                                  : "text-gray-700 hover:bg-gray-200 dark:text-zinc-400 dark:hover:bg-zinc-900"
                              }`}
                            >
                              <cat.icon className="text-lg" />
                              <span>{cat.label}</span>
                            </motion.button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Tag Filter */}
                  <div className="relative flex-1 md:flex-none">
                    <motion.button
                      onClick={() => {
                        setIsTagMenuOpen(!isTagMenuOpen);
                        setIsCategoryMenuOpen(false);
                      }}
                      //  여기도 똑같이 w-full과 justify-between 적용!
                      className={`flex items-center justify-between w-full md:w-auto gap-2 px-4 sm:px-6 py-4 cursor-pointer shadow-lg rounded-2xl font-bold border-2 transition-all whitespace-nowrap ${
                        selectedFilterTags.length > 0
                          ? "bg-sky-50 border-sky-300 text-sky-700 dark:text-zinc-300 dark:border-zinc-400 dark:bg-zinc-500"
                          : "bg-gray-50 border-gray-100 text-gray-600 hover:bg-gray-100 dark:text-zinc-400 dark:border-zinc-900 dark:bg-zinc-900 dark:hover:bg-zinc-950"
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 sm:w-5 sm:h-5" />
                        <span className="text-sm sm:text-base">タグ</span>
                        {selectedFilterTags.length > 0 && (
                          <span className="bg-sky-500 text-white text-xs px-2 py-0.5 rounded-full font-bold dark:bg-zinc-800">
                            {selectedFilterTags.length}
                          </span>
                        )}
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          isTagMenuOpen ? "rotate-180" : ""
                        }`}
                      />
                    </motion.button>

                    <AnimatePresence>
                      {isTagMenuOpen && (
                        <motion.div
                          // 아까 수정했던 반응형 드롭다운 위치 유지!
                          className="absolute top-full mt-2 right-0 z-20 bg-white dark:bg-zinc-700 rounded-2xl shadow-2xl p-4 w-80 border border-gray-100 dark:border-zinc-600"
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="flex flex-wrap gap-2">
                            <motion.button
                              onClick={() => setSelectedFilterTags([])}
                              className={`px-4 py-2 rounded-2xl text-sm font-bold border-2 ${
                                selectedFilterTags.length === 0
                                  ? "bg-gray-800 border-gray-800 text-white dark:bg-zinc-500 dark:border-zinc-500 dark:text-zinc-100 "
                                  : "shadow-lg bg-white border-gray-100 text-gray-600 hover:bg-gray-50 dark:bg-zinc-800 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-200 dark:hover:text-zinc-700 dark:hover:border-zinc-200"
                              }`}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              すべて
                            </motion.button>
                            {TAG_LIST.map((tag) => (
                              <motion.button
                                key={tag}
                                onClick={() => {
                                  if (selectedFilterTags.includes(tag)) {
                                    setSelectedFilterTags(
                                      selectedFilterTags.filter(
                                        (t) => t !== tag,
                                      ),
                                    );
                                  } else {
                                    setSelectedFilterTags([
                                      ...selectedFilterTags,
                                      tag,
                                    ]);
                                  }
                                }}
                                className={`px-4 py-2 rounded-2xl text-sm font-bold border-2 ${
                                  selectedFilterTags.includes(tag)
                                    ? "bg-sky-500 border-sky-500 text-white dark:bg-zinc-300 dark:border-zinc-300 dark:text-zinc-700"
                                    : "shadow-lg bg-white border-gray-100 text-gray-600 hover:bg-gray-50 dark:bg-zinc-800 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-200 dark:hover:text-zinc-700 dark:hover:border-zinc-200"
                                }`}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                              >
                                #{tag}
                              </motion.button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Quick Start Button */}
          <motion.div
            className="mb-8 flex justify-center"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <motion.button
              onClick={() => setIsQuickStartOpen(true)}
              className="group bg-gradient-to-r from-white/95 via-white/95 to-white/95 hover:from-cyan-400 hover:via-blue-500 hover:to-indigo-500 dark:from-zinc-600 dark:via-zinc-600 dark:to-zinc-600 font-black text-base sm:text-xl px-10 py-5 rounded-full shadow-2xl flex items-center gap-3 relative 
              overflow-hidden cursor-pointer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="absolute inset-0 bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-900" />
              <Zap className="w-7 h-7 relative z-10 animate-pulse fill-current text-yellow-400 dark:text-zinc-300 group-hover:text-white" />
              <span className="relative z-10 animate-pulse bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent dark:from-zinc-300 dark:via-zinc-300 dark:to-zinc-300 group-hover:text-white">
                クイックスタート！
              </span>
            </motion.button>
          </motion.div>

          {/* Quiz Grid */}
          {isLoading ? (
            // <div className="text-center py-20">
            //   <motion.div
            //     className="inline-block w-16 h-16 border-4 border-slate-200 border-t-white rounded-full"
            //     animate={{ rotate: 360 }}
            //     transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            //   />
            //   <p className="text-slate-700 font-bold text-lg mt-4">
            //     データを読み込んでいます...
            //   </p>
            // </div>

            //<Loader type="loading" message_main="データを読み込んでいます..." />
            <ListLoader />
          ) : (
            <motion.div
              className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-6"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <AnimatePresence mode="popLayout">
                {quizzes.map((quiz, index) => (
                  <motion.div
                    key={quiz.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ delay: 0.05 }}
                    whileHover={isMobile ? {} : { y: -8, scale: 1.04 }}
                  >
                    {/* Next.js Link 태그로 감싸서 페이지 전환 시 애니메이션 끊김 방지 */}
                    <Link
                      href={`/quiz?id=${quiz.id}`}
                      className="group block bg-white dark:bg-zinc-800 rounded-3xl shadow-xl hover:shadow-2xl dark:hover:shadow-[0_0_24px_4px_rgba(113,113,122,1.0)] transition-shadow duration-300 overflow-hidden h-full"
                    >
                      {/* Thumbnail */}
                      <div className="relative h-44 overflow-hidden">
                        <div
                          className={`absolute inset-0 bg-gradient-to-br ${
                            typeColors[quiz.type] || "from-gray-400 to-gray-500"
                          }`}
                        />
                        {quiz.thumbnail_url ? (
                          <img
                            src={quiz.thumbnail_url}
                            alt="thumbnail"
                            className="w-full h-full object-cover relative z-10"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center z-10">
                            <span className="text-7xl opacity-30 group-hover:scale-110 transition-transform">
                              {typeIcons[quiz.type] || "🎮"}
                            </span>
                          </div>
                        )}

                        {/* Type Badge */}
                        <div className="absolute top-2 left-2 bg-white/95 dark:bg-zinc-700 backdrop-blur-sm px-4 py-1.5 rounded-full flex items-center gap-2 shadow-lg z-15">
                          <span className="text-sm">
                            {typeIcons[quiz.type]}
                          </span>
                          <span className="text-xs font-bold text-gray-700 dark:text-zinc-100">
                            {quiz.type}
                          </span>
                        </div>

                        {/* Plays Badge */}
                        <div className="absolute top-2 right-2 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-1.5 z-15">
                          <Play className="w-3 h-3 text-white fill-current" />
                          <span className="text-xs font-bold text-white">
                            {quiz.plays}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="px-2 py-1 flex flex-col h-22 sm:h-24">
                        <h3 className="text-sm sm:text-base font-black text-gray-800 dark:text-zinc-200 mb-2.5 group-hover:text-cyan-600 dark:group-hover:text-zinc-100 transition-colors line-clamp-1">
                          {quiz.title}
                        </h3>

                        {quiz.description && (
                          <p className="text-xs sm:text-sm text-gray-600 dark:text-zinc-300 sm:mb-4 line-clamp-2 leading-relaxed">
                            {quiz.description}
                          </p>
                        )}

                        {/* Tags */}
                        {/* {quiz.tags && quiz.tags.length > 0 && (
                          <div className="hidden sm:block flex flex-wrap gap-1.5">
                            {quiz.tags.map((tag: string) => (
                              <span
                                key={tag}
                                className="text-xs font-bold bg-gradient-to-r from-cyan-100 to-sky-100 dark:from-zinc-600 dark:to-zinc-600 text-cyan-700 dark:text-zinc-100 px-3 py-1 rounded-full"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )} */}

                        {/* Author */}
                        {/* <div className="flex items-center justify-between text-xs text-gray-500 dark:text-zinc-200 font-medium pt-3 border-t border-gray-100 dark:border-zinc-400 mt-auto">
                          <div className="flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5" />
                            <span>{quiz.author}</span>
                          </div>
                          <div className="bg-cyan-50 dark:bg-zinc-600 text-cyan-600 dark:text-zinc-200 px-2.5 py-1 rounded-lg font-bold">
                            挑戦する →
                          </div>
                        </div> */}
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {hasMore && !isLoading && quizzes.length > 0 && (
            <motion.div
              className="mt-10 flex justify-center"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <motion.button
                type="button"
                onClick={() =>
                  fetchQuizzes({
                    cursor: nextCursor,
                    append: true,
                  })
                }
                disabled={isLoadingMore || !nextCursor}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white/95 dark:bg-zinc-700 text-slate-700 dark:text-zinc-200 font-black shadow-xl border border-white/50 dark:border-zinc-600 hover:bg-sky-50 dark:hover:bg-zinc-600 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                whileHover={isLoadingMore ? {} : { scale: 1.04 }}
                whileTap={isLoadingMore ? {} : { scale: 0.96 }}
              >
                <RefreshCw
                  className={`w-5 h-5 ${isLoadingMore ? "animate-spin" : ""}`}
                />
                <span>{isLoadingMore ? "読み込み中..." : "もっと見る"}</span>
              </motion.button>
            </motion.div>
          )}

          {quizzes.length === 0 && !isLoading && (
            // <motion.div
            //   className="text-center py-20"
            //   initial={{ opacity: 0 }}
            //   animate={{ opacity: 1 }}
            // >
            //   <div className="text-6xl mb-4">🔍</div>
            //   <p className="text-slate-700 text-xl font-bold">
            //     クイズが見つかりませんでした
            //   </p>
            //   <p className="text-slate-700/70 mt-2">
            //     検索条件を変更してみてください
            //   </p>
            // </motion.div>

            <Loader
              type="error"
              message_main="データが見つかりませんでした"
              message_sub="検索条件を変更してみてください"
            />
          )}
        </div>
      </main>

      {/* Quick Start Modal */}
      <AnimatePresence>
        {isQuickStartOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsQuickStartOpen(false)}
          >
            <motion.div
              className="bg-white dark:bg-zinc-700 rounded-3xl p-8 max-w-md w-full shadow-2xl relative max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setIsQuickStartOpen(false)}
                className="absolute top-3 right-3 text-gray-400 dark:text-zinc-300 hover:text-gray-600 dark:hover:text-zinc-100 hover:bg-gray-100 dark:hover:bg-zinc-900 p-2 rounded-full transition-all"
              >
                <X className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>

              <div className="flex items-center gap-3 mb-6">
                <div className="bg-white/95 dark:bg-zinc-800 p-3 shadow-lg rounded-2xl">
                  <Zap className="w-6 h-6 text-yellow-400 dark:text-zinc-300 fill-current" />
                </div>
                <h2 className="text-lg sm:text-2xl font-black text-gray-800 dark:text-zinc-200">
                  クイックスタート設定
                </h2>
              </div>

              {qsTracks.length === 0 ? (
                <div className="space-y-6">
                  {/* Artist Input */}
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-gray-700 dark:text-zinc-200 mb-2 flex items-center gap-2">
                      <Music className="w-4 h-4" />
                      アーティスト名
                    </label>
                    <input
                      type="text"
                      value={qsArtist}
                      onChange={(e) => setQsArtist(e.target.value)}
                      placeholder="例: 米津玄師, Vaundy..."
                      className="w-full text-base dark:text-zinc-300 bg-gray-50 dark:bg-zinc-900 border-2 border-gray-100 dark:border-zinc-900 focus:border-b-sky-400 dark:focus:border-b-zinc-400 rounded-xl px-4 py-3 outline-none font-medium transition-all shadow-lg focus:shadow-2xl focus:-translate-y-1 ease-in-out duration-500"
                    />
                  </div>

                  {/* Question Count */}
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-gray-700 dark:text-zinc-200 mb-3 flex items-center gap-2">
                      <Grid className="w-4 h-4" />
                      問題数
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {[10, 20, 30].map((num) => (
                        <motion.button
                          key={num}
                          onClick={() => setQsCount(num)}
                          className={`py-3 text-sm sm:text-base rounded-xl font-bold border-2 transition-all cursor-pointer ${
                            qsCount === num
                              ? "bg-gradient-to-br border-none from-cyan-400 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700 shadow-xl"
                              : "bg-white dark:bg-zinc-800 border-white dark:border-zinc-800 text-gray-600 dark:text-zinc-200 shadow-xl hover:border-sky-400 dark:hover:border-zinc-400"
                          }`}
                          whileHover={{ scale: 1.08 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {num}問
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {/* Quiz Type */}
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-gray-700 dark:text-zinc-200 mb-3 flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      クイズタイプ
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <motion.button
                        onClick={() => setQsType("intro")}
                        className={`text-sm sm:text-base py-4 rounded-xl font-bold border-2 transition-all flex justify-center items-center cursor-pointer ${
                          qsType === "intro"
                            ? "bg-gradient-to-br  from-cyan-400 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700 shadow-xl border-none"
                            : "bg-white dark:bg-zinc-800 border-white dark:border-zinc-800 shadow-xl text-gray-600 dark:text-zinc-200 hover:border-sky-400 dark:hover:border-zinc-400"
                        }`}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <CirclePlay className="w-6 h-6" />
                        <span className="px-2">イントロ</span>
                      </motion.button>
                      <motion.button
                        onClick={() => setQsType("random")}
                        className={`text-sm sm:text-base py-4 rounded-xl font-bold border-2 transition-all flex justify-center items-center cursor-pointer ${
                          qsType === "random"
                            ? "bg-gradient-to-br from-cyan-400 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700 shadow-xl border-none"
                            : "bg-white dark:bg-zinc-800 border-white dark:border-zinc-800 shadow-xl text-gray-600 dark:text-zinc-200 hover:border-sky-400 dark:hover:border-zinc-400"
                        }`}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Dices className="w-6 h-6" />
                        <span className="px-2">ランダム</span>
                      </motion.button>
                    </div>
                  </div>

                  {/* Duration */}
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-gray-700 dark:text-zinc-200 mb-3 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      再生時間
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[1, 3, 5, 10].map((sec) => (
                        <motion.button
                          key={sec}
                          onClick={() => setQsDuration(sec)}
                          className={`py-3 rounded-xl font-bold border-2 transition-all text-sm sm:text-base cursor-pointer ${
                            qsDuration === sec
                              ? "bg-gradient-to-br from-cyan-400 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 text-white dark:text-zinc-700 shadow-xl border-none"
                              : "bg-white dark:bg-zinc-800 border-white dark:border-zinc-800 text-gray-600 dark:text-zinc-200 shadow-xl hover:border-sky-400 dark:hover:border-zinc-400"
                          }`}
                          whileHover={{ scale: 1.08 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {sec}秒
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {/* Search Button */}
                  <motion.button
                    onClick={() => {
                      if (!qsArtist.trim()) {
                        showAlert(
                          "入力エラー",
                          "アーティスト名を入力してください！",
                          "error",
                        );
                        return;
                      }
                      fetchYouTubeTracks(qsArtist, qsCount);
                    }}
                    disabled={isFetching}
                    className="w-full bg-gradient-to-r from-cyan-400 to-blue-500 dark:from-zinc-100 dark:to-zinc-400 hover:from-cyan-600 hover:to-blue-700 dark:hover:from-zinc-50 dark:hover:to-zinc-100 text-white dark:text-zinc-700 font-black text-base sm:text-lg py-4 rounded-xl transition-all shadow-xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    whileHover={{ scale: isFetching ? 1 : 1.02 }}
                    whileTap={{ scale: isFetching ? 1 : 0.98 }}
                  >
                    {isFetching ? (
                      <span className="flex items-center justify-center gap-2">
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        検索中...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <Search className="stroke-3" />
                        曲を探す
                      </span>
                    )}
                  </motion.button>
                </div>
              ) : (
                <div className="space-y-6 text-center py-6">
                  <div className="text-5xl sm:text-6xl mb-4">🎉</div>
                  <h3 className="text-lg sm:text-xl font-black text-gray-800 dark:text-zinc-200 mb-2">
                    「{qsArtist}」の曲を{" "}
                    <span className="text-emerald-500">{qsCount}曲</span>{" "}
                    見つけました！
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-zinc-400 font-medium">
                    すぐに始めますか？それとも問題を確認しますか？
                  </p>

                  <motion.button
                    onClick={handleStartQuickQuiz}
                    className="group w-full flex items-center justify-center bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-black text-base sm:text-lg py-4 rounded-xl gap-2 transition-all shadow-lg overflow-hidden cursor-pointer"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    // from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700
                  >
                    <Play className="w-5 h-5 block origin-center transition-transform duration-500 ease-in-out group-hover:translate-x-[4.5em] group-hover:rotate-120 group-hover:scale-140 group-hover:fill-current" />
                    <span className="block ml-[0.3em] transition-all duration-300 ease-in-out group-hover:translate-x-[20em]">
                      すぐにクイズ開始！
                    </span>
                  </motion.button>

                  {/* <motion.button
                    onClick={() => setIsReviewOpen(true)}
                    className="w-full bg-gray-100 dark:bg-zinc-500 hover:bg-gray-200 dark:hover:bg-zinc-300 text-gray-700 dark:text-zinc-200 dark:hover:text-zinc-800 font-bold text-base sm:text-lg py-4 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Eye className="w-5 h-5" />
                    問題を確認・編集する
                  </motion.button> */}

                  <motion.button
                    onClick={() => setQsTracks([])}
                    // className="text-sm font-bold text-gray-500 dark:text-zinc-300 hover:text-gray-700 dark:hover:text-zinc-400 underline cursor-pointer"
                    className="w-full bg-gray-100 dark:bg-zinc-500 hover:bg-gray-200 dark:hover:bg-zinc-300 text-gray-700 dark:text-zinc-200 dark:hover:text-zinc-800 shadow-lg font-bold text-base sm:text-lg py-4 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    ← 条件を変えてやり直す
                  </motion.button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Review Modal */}
      <AnimatePresence>
        {isReviewOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsReviewOpen(false)}
          >
            <motion.div
              className="bg-white dark:bg-zinc-700 rounded-3xl p-6 max-w-lg w-full shadow-2xl relative flex flex-col max-h-[80vh]"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setIsReviewOpen(false)}
                className="absolute top-3 right-3 text-gray-400 dark:text-zinc-300 hover:text-gray-600 dark:hover:text-zinc-100 hover:bg-gray-100 dark:hover:bg-zinc-900 p-2 rounded-full transition-all"
              >
                <X className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>

              <h2 className="text-lg sm:text-xl font-black text-gray-800 dark:text-zinc-200 mb-2 mt-3">
                「{qsArtist}」のリスト ({qsTracks.length} / {qsCount}問)
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-zinc-200 mb-4 font-medium">
                除外したい曲は「✕」を押してください。
              </p>

              <div className="flex-1 overflow-y-auto space-y-2 mb-4 pr-2 modal-scroll">
                {qsTracks.map((track) => (
                  <motion.div
                    key={track.id.videoId}
                    className="flex items-center gap-3 bg-gray-50 dark:bg-zinc-800 p-3 rounded-xl border border-gray-100 dark:border-zinc-600"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                  >
                    <img
                      src={track.snippet.thumbnails.default.url}
                      alt="thumb"
                      className="w-16 h-12 object-cover rounded-lg"
                    />
                    <div className="flex-1 overflow-hidden">
                      <p className="text-sm font-bold text-gray-700 dark:text-zinc-200 truncate">
                        {track.snippet.title}
                      </p>
                    </div>
                    <motion.button
                      onClick={() => {
                        setQsTracks(
                          qsTracks.filter(
                            (t) => t.id.videoId !== track.id.videoId,
                          ),
                        );
                      }}
                      className="p-2 text-red-500 hover:text-red-700 hover:bg-red-200 rounded-lg transition-all cursor-pointer"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <X className="w-5 h-5" />
                    </motion.button>
                  </motion.div>
                ))}
              </div>

              {qsTracks.length < qsCount && (
                <motion.button
                  onClick={() => fetchYouTubeTracks(qsArtist, qsCount, true)}
                  disabled={isFetching}
                  className="w-full bg-gradient-to-r from-cyan-400 to-blue-500 dark:from-zinc-800 dark:to-zinc-900 hover:from-cyan-600 hover:to-blue-700 dark:hover:from-zinc-500 dark:hover:to-zinc-500 text-white font-bold py-3 rounded-xl transition-all mb-3 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {isFetching ? (
                    <span className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      "検索中..."
                    </span>
                  ) : (
                    `追加する (${qsCount - qsTracks.length}曲不足)`
                  )}
                </motion.button>
              )}

              <motion.button
                onClick={handleStartQuickQuiz}
                disabled={qsTracks.length < qsCount || isFetching}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-black py-4 rounded-xl transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                この内容でクイズ開始！
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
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
