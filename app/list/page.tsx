"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CustomAlert } from "@/components/custom_alert";
import { AppNavbar } from "@/components/app_navbar";

import type { QuizListAlertType } from "@/features/quiz-list/types";

// 각종 hook들
import { useIsMobile } from "@/features/quiz-list/hooks/useIsMobile";
import { useQuickStartQuiz } from "@/features/quiz-list/hooks/useQuickStartQuiz";
import { useQuizList } from "@/features/quiz-list/hooks/useQuizList";
import { useQuizListFilters } from "@/features/quiz-list/hooks/useQuizListFilters";

// 페이지 컴포넌트들
import { QuizListFilters } from "@/features/quiz-list/components/QuizListFilters";
import { QuickStartModal } from "@/features/quiz-list/components/QuickStartModal";
import { QuizGrid } from "@/features/quiz-list/components/QuizGrid";
import { ScrollToTopButton } from "@/features/quiz-list/components/ScrollToTopButton";

function QuizListContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const isMobile = useIsMobile();

  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info" as QuizListAlertType,
  });

  const closeAlert = useCallback(() => {
    setAlertConfig((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const showAlert = useCallback(
    (title: string, message: string, type: QuizListAlertType = "info") => {
      setAlertConfig({ isOpen: true, title, message, type });
    },
    [],
  );

  const {
    filterMenuRef,
    selectedCategory,
    searchQuery,
    isCategoryMenuOpen,
    selectedFilterTags,
    setSelectedCategory,
    setSearchQuery,
    setIsCategoryMenuOpen,
    setSelectedFilterTags,
  } = useQuizListFilters();

  const {
    isQuickStartOpen,
    qsArtist,
    qsCount,
    qsType,
    qsDuration,
    qsTracks,
    isFetching,
    qsArtistOfficialName,
    qsArtistThumbnailUrl,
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

  useEffect(() => {
    if (searchParams.get("quickstart") !== "1") return;

    openQuickStart();
    router.replace("/list");
  }, [openQuickStart, router, searchParams]);

  useEffect(() => {
    if (searchParams.get("resetFilters") !== "1") return;

    setSearchQuery("");
    setSelectedCategory("すべて");
    setSelectedFilterTags([]);
    setIsCategoryMenuOpen(false);

    router.replace("/list", { scroll: false });
  }, [
    router,
    searchParams,
    setSearchQuery,
    setSelectedCategory,
    setSelectedFilterTags,
    setIsCategoryMenuOpen,
  ]);

  const { quizzes, isLoading, hasMore, isLoadingMore, loadMore } = useQuizList({
    searchQuery,
    selectedCategory,
    selectedFilterTags,
    showAlert,
  });

  return (
    <div className="min-h-screen bg-back relative">
      <AppNavbar />

      {/* Search & Filters */}
      <QuizListFilters
        filterMenuRef={filterMenuRef}
        searchQuery={searchQuery}
        selectedCategory={selectedCategory}
        isCategoryMenuOpen={isCategoryMenuOpen}
        onSearchQueryChange={setSearchQuery}
        onSelectedCategoryChange={setSelectedCategory}
        onCategoryMenuOpenChange={setIsCategoryMenuOpen}
        onQuickStartClick={openQuickStart}
      />

      {/* Main Content */}
      <main className="relative z-10 pb-20 px-2 sm:px-6 xl:px-12">
        <div className="max-w-8xl mx-auto">
          {/* Quiz Grid */}
          <QuizGrid
            quizzes={quizzes}
            isLoading={isLoading}
            isMobile={isMobile}
            hasMore={hasMore}
            isLoadingMore={isLoadingMore}
            onLoadMore={loadMore}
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
        artistOfficialName={qsArtistOfficialName}
        artistThumbnailUrl={qsArtistThumbnailUrl}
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

      <ScrollToTopButton />
    </div>
  );
}

export default function QuizListPage() {
  return (
    <Suspense>
      <QuizListContent />
    </Suspense>
  );
}
