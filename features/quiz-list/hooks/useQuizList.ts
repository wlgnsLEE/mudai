import { useCallback, useEffect, useMemo, useState } from "react";
import useSWRInfinite from "swr/infinite";
import { buildQuizListPath, getQuizListFromPath } from "@/lib/api/quizzes";
import type { QuizListCategory, QuizListResponse } from "@/types/api";
import type { ShowQuizListAlert } from "../types";

type UseQuizListParams = {
  searchQuery: string;
  selectedCategory: QuizListCategory;
  selectedFilterTags: string[];
  showAlert: ShowQuizListAlert;
};

const PAGE_SIZE = 24;

export const useQuizList = ({
  searchQuery,
  selectedCategory,
  selectedFilterTags,
  showAlert,
}: UseQuizListParams) => {
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");

  // 검색어 입력마다 바로 요청하지 않고 300ms 뒤에 목록을 갱신한다.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearchQuery(searchQuery.trim());
    }, 300);

    return () => {
      window.clearTimeout(timer);
    };
  }, [searchQuery]);

  const getQuizListKey = useCallback(
    (pageIndex: number, previousPageData: QuizListResponse | null) => {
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
    },
    [debouncedSearchQuery, selectedCategory, selectedFilterTags],
  );

  const {
    data: quizPages,
    error: quizListError,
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
  const isLoadingMore = isValidating && Boolean(quizPages);

  const loadMore = useCallback(() => {
    if (!hasMore || isLoadingMore) return;

    // 현재 페이지 수 기준으로 다음 페이지를 요청한다.
    setSize((currentSize) => currentSize + 1);
  }, [hasMore, isLoadingMore, setSize]);

  useEffect(() => {
    if (!quizListError) return;

    showAlert("エラー", "サーバとの通信中にエラーが発生しました。", "error");
  }, [quizListError, showAlert]);

  return {
    quizzes,
    isLoading,
    hasMore,
    isLoadingMore,
    loadMore,
  };
};
