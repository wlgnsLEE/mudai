import { useCallback, useMemo } from "react";
import useSWRInfinite from "swr/infinite";

import {
  buildCommentListPath,
  createQuizComment,
  deleteQuizComment,
  getCommentListFromPath,
  reportQuizComment,
} from "@/lib/api/comments";
import type {
  CommentListResponse,
  CommentReportReason,
} from "@/types/api";

export const useQuizComments = (quizId: number) => {
  const getKey = (
    pageIndex: number,
    previousPageData: CommentListResponse | null,
  ) => {
    if (quizId <= 0) return null;
    if (previousPageData && !previousPageData.has_more) return null;

    const cursor = pageIndex === 0 ? null : previousPageData?.next_cursor;

    return buildCommentListPath({ quizId, cursor });
  };

  const { data, error, isLoading, isValidating, size, setSize, mutate } =
    useSWRInfinite(getKey, getCommentListFromPath, {
      revalidateOnFocus: false,
    });

  const comments = useMemo(
    () => data?.flatMap((page) => page.data) ?? [],
    [data],
  );
  const hasMore = data?.[data.length - 1]?.has_more ?? false;

  const loadMore = useCallback(() => {
    if (!hasMore || isValidating) return;
    void setSize(size + 1);
  }, [hasMore, isValidating, setSize, size]);

  const createComment = useCallback(
    async (payload: {
      nickname: string;
      password: string;
      body: string;
    }) => {
      await createQuizComment(quizId, payload);
      await setSize(1);
      await mutate();
    },
    [mutate, quizId, setSize],
  );

  const deleteComment = useCallback(
    async (commentId: number, password: string) => {
      await deleteQuizComment(commentId, password);
      await mutate();
    },
    [mutate],
  );

  const reportComment = useCallback(
    async (
      commentId: number,
      payload: {
        reason: CommentReportReason;
        message: string;
      },
    ) => {
      await reportQuizComment(commentId, payload);
    },
    [],
  );

  return {
    comments,
    hasMore,
    isLoading,
    isValidating,
    error,
    loadMore,
    createComment,
    deleteComment,
    reportComment,
  };
};
