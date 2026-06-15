"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import useSWRInfinite from "swr/infinite";
import { buildQuizListPath, getQuizListFromPath } from "@/lib/api/quizzes";
import { searchMusic } from "@/lib/api/search";
import type { Quiz, QuizListResponse } from "@/types/api";
import { ApiError } from "@/lib/api/client";
import { useRouter } from "next/navigation";
import { CustomAlert } from "@/components/custom_alert";

// 페이지 컴포넌트들
import { ListHeader } from "@/features/quiz-list/components/ListHeader";
import { QuizListFilters } from "@/features/quiz-list/components/QuizListFilters";
import { QuickStartButton } from "@/features/quiz-list/components/QuickStartButton";
import { QuickStartModal } from "@/features/quiz-list/components/QuickStartModal";
import { QuizGrid } from "@/features/quiz-list/components/QuizGrid";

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

  const [selectedCategory, setSelectedCategory] = useState("すべて");
  const [searchQuery, setSearchQuery] = useState("");
  const [isTagMenuOpen, setIsTagMenuOpen] = useState(false);
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [selectedFilterTags, setSelectedFilterTags] = useState<string[]>([]);

  const [isQuickStartOpen, setIsQuickStartOpen] = useState(false);
  const [qsArtist, setQsArtist] = useState("");
  const [qsCount, setQsCount] = useState<number>(10);
  const [qsType, setQsType] = useState<string>("intro");
  const [qsDuration, setQsDuration] = useState<number>(3);

  const [isFetching, setIsFetching] = useState(false);
  const [qsTracks, setQsTracks] = useState<any[]>([]);

  const [isMobile, setIsMobile] = useState(false);

  const filterMenuRef = useRef<HTMLDivElement | null>(null);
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

  const getQuizListKey = (
    pageIndex: number,
    previousPageData: QuizListResponse | null,
  ) => {
    if (previousPageData && !previousPageData.has_more) {
      return null;
    }

    const cursor = pageIndex === 0 ? null : previousPageData?.next_cursor;

    return buildQuizListPath({
      limit: PAGE_SIZE,
      cursor,
      type: selectedCategory,
      q: debouncedSearchQuery,
      tags: selectedFilterTags,
    });
  };

  const {
    data: quizPages,
    error: quizListError,
    size,
    setSize,
    isLoading,
    isValidating,
  } = useSWRInfinite<QuizListResponse>(
    getQuizListKey,
    (path) => getQuizListFromPath(path),
    {
      revalidateFirstPage: false,
      keepPreviousData: true,
    },
  );

  const quizzes = useMemo(() => {
    return quizPages?.flatMap((page) => page.data) ?? [];
  }, [quizPages]);

  const lastPage = quizPages?.[quizPages.length - 1];

  const hasMore = Boolean(lastPage?.has_more);
  const isLoadingMore = isValidating && Boolean(quizPages) && size > 0;

  useEffect(() => {
    if (!quizListError) return;

    showAlert("エラー", "サーバとの通信中にエラーが発生しました。", "error");
  }, [quizListError]);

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

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => {
        controller.abort();
      }, 30000);

      const data = await searchMusic({
        artist,
        limit: 80,
        signal: controller.signal,
      });

      window.clearTimeout(timeoutId);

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
      } else if (error instanceof ApiError && error.status === 504) {
        showAlert(
          "検索に時間がかかっています。",
          "少し時間を置いてからもう一度お試しください。",
          "error",
        );
      } else if (error instanceof ApiError && error.status === 502) {
        showAlert(
          "検索に失敗しました。",
          "YouTube Musicから曲情報を取得できませんでした。",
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

  return (
    <div className="min-h-screen bg-gradient-back relative overflow-hidden">
      <ListHeader />

      {/* Main Content */}
      <main className="relative z-10 px-2 sm:px-6 pb-20">
        <div className="max-w-7xl mx-auto">
          {/* Search & Filters */}
          <QuizListFilters
            filterMenuRef={filterMenuRef}
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            selectedFilterTags={selectedFilterTags}
            isCategoryMenuOpen={isCategoryMenuOpen}
            isTagMenuOpen={isTagMenuOpen}
            tagList={TAG_LIST}
            onSearchQueryChange={setSearchQuery}
            onSelectedCategoryChange={setSelectedCategory}
            onSelectedFilterTagsChange={setSelectedFilterTags}
            onCategoryMenuOpenChange={setIsCategoryMenuOpen}
            onTagMenuOpenChange={setIsTagMenuOpen}
          />

          {/* Quick Start Button */}
          <QuickStartButton onClick={() => setIsQuickStartOpen(true)} />

          {/* Quiz Grid */}
          <QuizGrid
            quizzes={quizzes}
            isLoading={isLoading}
            isMobile={isMobile}
            hasMore={hasMore}
            isLoadingMore={isLoadingMore}
            onLoadMore={() => setSize(size + 1)}
          />
        </div>
      </main>

      {/* Quick Start Modal */}
      <QuickStartModal
        isOpen={isQuickStartOpen}
        artist={qsArtist}
        count={qsCount}
        quizType={qsType}
        duration={qsDuration}
        tracks={qsTracks}
        isFetching={isFetching}
        onClose={() => setIsQuickStartOpen(false)}
        onArtistChange={setQsArtist}
        onCountChange={setQsCount}
        onQuizTypeChange={setQsType}
        onDurationChange={setQsDuration}
        onSearch={() => {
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
        onStart={handleStartQuickQuiz}
        onResetTracks={() => setQsTracks([])}
      />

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
