"use client";

import { useCallback, useEffect, useState, useRef, useMemo } from "react";
import useSWRInfinite from "swr/infinite";
import { buildQuizListPath, getQuizListFromPath } from "@/lib/api/quizzes";
import type { Quiz, QuizListResponse } from "@/types/api";
import { CustomAlert } from "@/components/custom_alert";

// 각종 hook들
import { useQuickStartQuiz } from "@/features/quiz-list/hooks/useQuickStartQuiz";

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

  const [isMobile, setIsMobile] = useState(false);

  const filterMenuRef = useRef<HTMLDivElement | null>(null);

  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info" as "success" | "error" | "info",
  });

  type AlertType = "success" | "error" | "info";

  const closeAlert = useCallback(() => {
    setAlertConfig((prev) => ({ ...prev, isOpen: false }));
  }, []);

  // 알림창을 쉽게 띄우기 위한 헬퍼 함수
  const showAlert = useCallback(
    (title: string, message: string, type: AlertType = "info") => {
      setAlertConfig({ isOpen: true, title, message, type });
    },
    [],
  );

  const {
    isQuickStartOpen,
    qsArtist,
    qsCount,
    qsType,
    qsDuration,
    qsTracks,
    isFetching,
    openQuickStart,
    closeQuickStart,
    setQsArtist,
    setQsCount,
    setQsType,
    setQsDuration,
    searchQuickStartTracks,
    handleStartQuickQuiz,
    resetQuickStartTracks,
  } = useQuickStartQuiz({
    showAlert,
  });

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
          <QuickStartButton onClick={openQuickStart} />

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
        onClose={closeQuickStart}
        onArtistChange={setQsArtist}
        onCountChange={setQsCount}
        onQuizTypeChange={setQsType}
        onDurationChange={setQsDuration}
        onSearch={searchQuickStartTracks}
        onStart={handleStartQuickQuiz}
        onResetTracks={resetQuickStartTracks}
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
