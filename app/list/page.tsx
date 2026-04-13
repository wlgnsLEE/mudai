"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase"; // 🚀 진짜 DB 연동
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
} from "lucide-react";
import { CustomAlert } from "../../components/custom_alert";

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
  const TAG_LIST = ["게임", "방송", "만화", "상식", "인물", "스포츠", "병맛"];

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

  // 🚀 1. 진짜 Supabase에서 데이터 가져오기
  useEffect(() => {
    const fetchQuizzes = async () => {
      const { data, error } = await supabase
        .from("quizzes")
        .select("*")
        .order("id", { ascending: false });

      if (error) {
        console.error("데이터 로딩 에러:", error);
      } else if (data) {
        setQuizzes(data);
      }
      setIsLoading(false);
    };

    fetchQuizzes();
  }, []);

  // 🚀 2. 진짜 파이썬 백엔드에서 유튜브 곡 검색해오기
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
      )}&limit=150`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === "success" && data.tracks && data.tracks.length > 0) {
        const officialArtist = data.tracks[0].artist.split(",")[0].trim();

        const artistFilteredTracks = data.tracks.filter((track: any) => {
          return track.artist.includes(officialArtist);
        });

        const excludeKeywords = [
          "cover",
          "カバー",
          "歌ってみた",
          "karaoke",
          "カラオケ",
          "노래방",
          "inst",
          "instrumental",
          "remix",
          "리믹스",
        ];
        const pureTracks = artistFilteredTracks.filter((track: any) => {
          const titleLower = track.title.toLowerCase();
          return !excludeKeywords.some((kw) => titleLower.includes(kw));
        });

        const shuffledTracks = pureTracks.sort(() => 0.5 - Math.random());

        const newUniqueTracks = shuffledTracks.filter((track: any) => {
          if (seenIdsRef.current.has(track.videoId)) {
            return false;
          }
          return true;
        });

        const neededCount = isRefillMode
          ? targetCount - qsTracks.length
          : targetCount;
        const finalTracks = newUniqueTracks
          .slice(0, neededCount)
          .map((track: any) => {
            seenIdsRef.current.add(track.videoId);

            return {
              id: { videoId: track.videoId },
              snippet: {
                title: track.title,
                channelTitle: track.artist,
                thumbnails: { default: { url: track.thumbnail } },
              },
              alt_answers: track.alt_answers,
              _duration_seconds: track.duration_seconds,
            };
          });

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
    } catch (error) {
      console.error("백엔드 검색 에러:", error);
      showAlert("エラー", "サーバとの通信中にエラーが発生しました。", "error");
    } finally {
      setIsFetching(false);
    }
  };

  // 🚀 3. 진짜 퀵스타트 퀴즈 시작 (SessionStorage 저장 후 이동)
  const handleStartQuickQuiz = () => {
    setIsFetching(true);
    try {
      const quickQuizData = {
        title: `⚡ クイック: ${qsArtist}`,
        description: `自動生成 (${
          qsType === "intro" ? "イントロ" : "ランダム"
        }, ${qsDuration}秒)`,
        timeLimit: 0,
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
          hint: qsArtist,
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

  // 프론트엔드 필터링 로직
  const filteredQuizzes = quizzes.filter((quiz) => {
    const categoryMatch =
      selectedCategory === "すべて" || quiz.type === selectedCategory;

    const keyword = searchQuery.toLowerCase();
    const textMatch =
      !searchQuery ||
      quiz.title?.toLowerCase().includes(keyword) ||
      quiz.author?.toLowerCase().includes(keyword);

    const tagMatch =
      selectedFilterTags.length === 0 ||
      selectedFilterTags.every((tag) => quiz.tags && quiz.tags.includes(tag));

    return categoryMatch && textMatch && tagMatch;
  });

  const typeIcons: Record<string, string> = {
    画像: "🖼️",
    一部表示: "🔍",
    音楽: "🎵",
    動画: "🎬",
  };

  const typeColors: Record<string, string> = {
    画像: "from-blue-500 to-cyan-500",
    一部表示: "from-purple-500 to-pink-500",
    音楽: "from-green-500 to-emerald-500",
    動画: "from-orange-500 to-red-500",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 relative overflow-hidden font-sans">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-40 right-20 w-96 h-96 bg-white/10 rounded-full blur-3xl"
          animate={{
            x: [0, -100, 0],
            y: [0, 100, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-40 left-20 w-80 h-80 bg-yellow-300/10 rounded-full blur-3xl"
          animate={{
            x: [0, 80, 0],
            y: [0, -80, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      {/* Header */}
      <motion.header
        className="relative z-10 p-6"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-black text-white mb-1">クイズ一覧</h1>
            <p className="text-white/80 text-sm font-medium">
              お好きなクイズを選んでチャレンジ！
            </p>
          </div>
          <Link href="/">
            <motion.div
              className="flex items-center gap-2 bg-white/20 backdrop-blur-lg px-5 py-3 rounded-full border border-white/30 text-white font-bold hover:bg-white/30 transition-all cursor-pointer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Home className="w-4 h-4" />
              <span>ホームへ戻る</span>
            </motion.div>
          </Link>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="relative z-10 px-6 pb-20">
        <div className="max-w-7xl mx-auto">
          {/* Search & Filters */}
          <motion.div
            className="mb-8 relative z-50"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-white/50">
              <div
                className="flex flex-col lg:flex-row gap-4"
                ref={filterMenuRef}
              >
                {/* Search Bar */}
                <div className="flex-1 relative">
                  <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="タイトル、作成者で検索..."
                    className="w-full pl-14 pr-5 py-4 bg-gray-50 border-2 border-gray-100 focus:border-purple-400 rounded-2xl outline-none font-medium text-gray-700 transition-all"
                  />
                </div>

                {/* 🚀 타입 버튼과 태그 버튼을 가로로 묶어주는 래퍼 추가 */}
                <div className="flex gap-3 sm:gap-4 w-full lg:w-auto">
                  {/* Category Filter */}
                  <div className="relative flex-1 lg:flex-none">
                    <motion.button
                      onClick={() => {
                        setIsCategoryMenuOpen(!isCategoryMenuOpen);
                        setIsTagMenuOpen(false);
                      }}
                      // 🚀 w-full과 justify-between을 추가해서 모바일에서 버튼이 꽉 차고 화살표가 우측에 붙게 만듦!
                      className={`flex items-center justify-between w-full lg:w-auto gap-2 px-4 sm:px-6 py-4 rounded-2xl font-bold border-2 transition-all whitespace-nowrap ${
                        selectedCategory !== "すべて"
                          ? "bg-purple-50 border-purple-300 text-purple-700"
                          : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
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
                          className="absolute top-full mt-2 left-0 z-20 bg-white rounded-2xl shadow-2xl p-2 w-56 border border-gray-100"
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                        >
                          {[
                            { label: "すべて", value: "すべて", icon: "📋" },
                            { label: "画像", value: "画像", icon: "🖼️" },
                            {
                              label: "一部表示",
                              value: "一部表示",
                              icon: "🔍",
                            },
                            { label: "音楽", value: "音楽", icon: "🎵" },
                            { label: "動画", value: "動画", icon: "🎬" },
                          ].map((cat) => (
                            <motion.button
                              key={cat.value}
                              onClick={() => {
                                setSelectedCategory(cat.value);
                                setIsCategoryMenuOpen(false);
                              }}
                              className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-xl transition-all ${
                                selectedCategory === cat.value
                                  ? "bg-purple-500 text-white"
                                  : "text-gray-700 hover:bg-gray-50"
                              }`}
                              whileHover={{ x: 4 }}
                            >
                              <span className="text-lg">{cat.icon}</span>
                              <span>{cat.label}</span>
                            </motion.button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Tag Filter */}
                  <div className="relative flex-1 lg:flex-none">
                    <motion.button
                      onClick={() => {
                        setIsTagMenuOpen(!isTagMenuOpen);
                        setIsCategoryMenuOpen(false);
                      }}
                      // 🚀 여기도 똑같이 w-full과 justify-between 적용!
                      className={`flex items-center justify-between w-full lg:w-auto gap-2 px-4 sm:px-6 py-4 rounded-2xl font-bold border-2 transition-all whitespace-nowrap ${
                        selectedFilterTags.length > 0
                          ? "bg-pink-50 border-pink-300 text-pink-700"
                          : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 sm:w-5 sm:h-5" />
                        <span className="text-sm sm:text-base">タグ</span>
                        {selectedFilterTags.length > 0 && (
                          <span className="bg-pink-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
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
                          className="absolute top-full mt-2 right-0 z-20 bg-white rounded-2xl shadow-2xl p-4 w-80 border border-gray-100"
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="flex flex-wrap gap-2">
                            <motion.button
                              onClick={() => setSelectedFilterTags([])}
                              className={`px-4 py-2 rounded-full text-sm font-bold border-2 ${
                                selectedFilterTags.length === 0
                                  ? "bg-gray-800 border-gray-800 text-white"
                                  : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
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
                                className={`px-4 py-2 rounded-full text-sm font-bold border-2 ${
                                  selectedFilterTags.includes(tag)
                                    ? "bg-pink-500 border-pink-500 text-white"
                                    : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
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
              className="group bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-500 text-white font-black text-xl px-10 py-5 rounded-full shadow-2xl flex items-center gap-3 relative overflow-hidden"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="absolute inset-0 bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              <Zap className="w-6 h-6 relative z-10" />
              <span className="relative z-10">クイックスタート！</span>
              <Sparkles className="w-6 h-6 relative z-10 animate-pulse" />
            </motion.button>
          </motion.div>

          {/* Quiz Grid */}
          {isLoading ? (
            <div className="text-center py-20">
              <motion.div
                className="inline-block w-16 h-16 border-4 border-white/30 border-t-white rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              />
              <p className="text-white font-bold text-lg mt-4">
                データを読み込んでいます...
              </p>
            </div>
          ) : (
            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <AnimatePresence mode="popLayout">
                {filteredQuizzes.map((quiz, index) => (
                  <motion.div
                    key={quiz.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ y: -8 }}
                  >
                    {/* Next.js Link 태그로 감싸서 페이지 전환 시 애니메이션 끊김 방지 */}
                    <Link
                      href={`/quiz?id=${quiz.id}`}
                      className="group block bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-shadow duration-300 overflow-hidden h-full"
                    >
                      {/* Thumbnail */}
                      <div className="relative h-40 bg-gradient-to-br overflow-hidden">
                        <div
                          className={`absolute inset-0 bg-gradient-to-br ${
                            typeColors[quiz.type] || "from-gray-400 to-gray-500"
                          }`}
                        />
                        {quiz.thumbnail_url ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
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
                        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-4 py-1.5 rounded-full flex items-center gap-2 shadow-lg">
                          <span className="text-sm">
                            {typeIcons[quiz.type]}
                          </span>
                          <span className="text-xs font-bold text-gray-700">
                            {quiz.type}
                          </span>
                        </div>

                        {/* Plays Badge */}
                        <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-1.5">
                          <Play className="w-3 h-3 text-white" />
                          <span className="text-xs font-bold text-white">
                            {quiz.plays}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-5 flex flex-col h-[calc(100%-10rem)]">
                        <h3 className="text-lg font-black text-gray-800 mb-2 group-hover:text-purple-600 transition-colors line-clamp-2">
                          {quiz.title}
                        </h3>

                        {quiz.description && (
                          <p className="text-sm text-gray-600 mb-4 line-clamp-2 leading-relaxed">
                            {quiz.description}
                          </p>
                        )}

                        {/* Tags */}
                        {quiz.tags && quiz.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-4">
                            {quiz.tags.map((tag: string) => (
                              <span
                                key={tag}
                                className="text-xs font-bold bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 px-3 py-1 rounded-full"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Author */}
                        <div className="flex items-center justify-between text-xs text-gray-500 font-medium pt-3 border-t border-gray-100 mt-auto">
                          <div className="flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5" />
                            <span>{quiz.author}</span>
                          </div>
                          <div className="bg-purple-50 text-purple-600 px-2.5 py-1 rounded-lg font-bold">
                            挑戦する →
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {filteredQuizzes.length === 0 && !isLoading && (
            <motion.div
              className="text-center py-20"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-white text-xl font-bold">
                クイズが見つかりませんでした
              </p>
              <p className="text-white/70 mt-2">
                検索条件を変更してみてください
              </p>
            </motion.div>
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
              className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setIsQuickStartOpen(false)}
                className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-all"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-6">
                <div className="bg-gradient-to-br from-yellow-400 to-orange-500 p-3 rounded-2xl">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-black text-gray-800">
                  クイックスタート設定
                </h2>
              </div>

              {qsTracks.length === 0 ? (
                <div className="space-y-6">
                  {/* Artist Input */}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                      <Music className="w-4 h-4" />
                      アーティスト名
                    </label>
                    <input
                      type="text"
                      value={qsArtist}
                      onChange={(e) => setQsArtist(e.target.value)}
                      placeholder="例: 米津玄師, YOASOBI..."
                      className="w-full bg-gray-50 border-2 border-gray-200 focus:border-purple-400 rounded-xl px-4 py-3 outline-none font-medium transition-all"
                    />
                  </div>

                  {/* Question Count */}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                      <Grid className="w-4 h-4" />
                      問題数
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {[10, 20, 30].map((num) => (
                        <motion.button
                          key={num}
                          onClick={() => setQsCount(num)}
                          className={`py-3 rounded-xl font-bold border-2 transition-all ${
                            qsCount === num
                              ? "bg-purple-500 border-purple-500 text-white shadow-lg"
                              : "bg-white border-gray-200 text-gray-600 hover:border-purple-300"
                          }`}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {num}問
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {/* Quiz Type */}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      クイズタイプ
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <motion.button
                        onClick={() => setQsType("intro")}
                        className={`py-4 rounded-xl font-bold border-2 transition-all ${
                          qsType === "intro"
                            ? "bg-purple-500 border-purple-500 text-white shadow-lg"
                            : "bg-white border-gray-200 text-gray-600 hover:border-purple-300"
                        }`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        🎵 イントロ
                      </motion.button>
                      <motion.button
                        onClick={() => setQsType("random")}
                        className={`py-4 rounded-xl font-bold border-2 transition-all ${
                          qsType === "random"
                            ? "bg-purple-500 border-purple-500 text-white shadow-lg"
                            : "bg-white border-gray-200 text-gray-600 hover:border-purple-300"
                        }`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        🎲 ランダム
                      </motion.button>
                    </div>
                  </div>

                  {/* Duration */}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      再生時間
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[1, 3, 5, 10].map((sec) => (
                        <motion.button
                          key={sec}
                          onClick={() => setQsDuration(sec)}
                          className={`py-3 rounded-xl font-bold border-2 transition-all ${
                            qsDuration === sec
                              ? "bg-purple-500 border-purple-500 text-white shadow-lg"
                              : "bg-white border-gray-200 text-gray-600 hover:border-purple-300"
                          }`}
                          whileHover={{ scale: 1.05 }}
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
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-black text-lg py-4 rounded-xl transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    whileHover={{ scale: isFetching ? 1 : 1.02 }}
                    whileTap={{ scale: isFetching ? 1 : 0.98 }}
                  >
                    {isFetching ? (
                      <span className="flex items-center justify-center gap-2">
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        検索中...
                      </span>
                    ) : (
                      "曲を探す 🔍"
                    )}
                  </motion.button>
                </div>
              ) : (
                <div className="space-y-6 text-center py-6">
                  <div className="text-6xl mb-4">🎉</div>
                  <h3 className="text-xl font-black text-gray-800 mb-2">
                    「{qsArtist}」の曲を{" "}
                    <span className="text-purple-600">{qsTracks.length}曲</span>{" "}
                    見つけました！
                  </h3>
                  <p className="text-sm text-gray-600 font-medium">
                    すぐに始めますか？それとも問題を確認しますか？
                  </p>

                  <motion.button
                    onClick={handleStartQuickQuiz}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-black text-lg py-4 rounded-xl transition-all shadow-lg"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    🎯 すぐにクイズ開始！
                  </motion.button>

                  <motion.button
                    onClick={() => setIsReviewOpen(true)}
                    className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-lg py-4 rounded-xl transition-all flex items-center justify-center gap-2"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Eye className="w-5 h-5" />
                    問題を確認・編集する
                  </motion.button>

                  <button
                    onClick={() => setQsTracks([])}
                    className="text-sm font-bold text-gray-500 hover:text-gray-700 underline"
                  >
                    ← 条件を変えてやり直す
                  </button>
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
              className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl relative flex flex-col max-h-[80vh]"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setIsReviewOpen(false)}
                className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-all"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-xl font-black text-gray-800 mb-2">
                「{qsArtist}」のリスト ({qsTracks.length} / {qsCount}問)
              </h2>
              <p className="text-sm text-gray-600 mb-4 font-medium">
                除外したい曲は「✕」を押してください。
              </p>

              <div className="flex-1 overflow-y-auto space-y-2 mb-4 pr-2">
                {qsTracks.map((track) => (
                  <motion.div
                    key={track.id.videoId}
                    className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={track.snippet.thumbnails.default.url}
                      alt="thumb"
                      className="w-16 h-12 object-cover rounded-lg"
                    />
                    <div className="flex-1 overflow-hidden">
                      <p
                        className="text-sm font-bold text-gray-700 truncate"
                        dangerouslySetInnerHTML={{
                          __html: track.snippet.title,
                        }}
                      ></p>
                    </div>
                    <motion.button
                      onClick={() => {
                        setQsTracks(
                          qsTracks.filter(
                            (t) => t.id.videoId !== track.id.videoId,
                          ),
                        );
                      }}
                      className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all"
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
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 rounded-xl transition-all mb-3 disabled:opacity-50"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {isFetching
                    ? "検索中..."
                    : `追加する (${qsCount - qsTracks.length}曲不足)`}
                </motion.button>
              )}

              <motion.button
                onClick={handleStartQuickQuiz}
                disabled={qsTracks.length < qsCount || isFetching}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-black py-4 rounded-xl transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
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
