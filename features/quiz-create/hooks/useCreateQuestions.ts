import { useCallback, useMemo, useState } from "react";
import type { YoutubePreviewPlayer } from "../types";
import { createEmptyQuestion, ShowAlert, type CreateQuestion } from "../types";
import { QUIZ_INPUT_LIMITS } from "../constants";

type UseCreateQuestionsParams = {
  showAlert: ShowAlert;
};

export const useCreateQuestions = ({ showAlert }: UseCreateQuestionsParams) => {
  // 문제 배열은 create/edit 양쪽에서 공통으로 사용한다.
  const [questions, setQuestions] = useState<CreateQuestion[]>([
    createEmptyQuestion(),
  ]);

  // null이면 문제 편집 모달이 닫힌 상태다.
  const [editingQuestionIndex, setEditingQuestionIndex] = useState<
    number | null
  >(null);

  // 動画 타입 문제 편집 중 YouTube player와 영상 길이를 임시 보관한다.
  const [previewPlayer, setPreviewPlayer] =
    useState<YoutubePreviewPlayer | null>(null);
  const [videoDuration, setVideoDuration] = useState(0);

  const resetVideoPreviewState = useCallback(() => {
    setPreviewPlayer(null);
    setVideoDuration(0);
  }, []);

  const openQuestionEditor = useCallback(
    (index: number) => {
      resetVideoPreviewState();
      setEditingQuestionIndex(index);
    },
    [resetVideoPreviewState],
  );

  const closeQuestionEditor = useCallback(() => {
    resetVideoPreviewState();
    setEditingQuestionIndex(null);
  }, [resetVideoPreviewState]);

  const handleAddNewQuestion = useCallback(() => {
    if (questions.length >= QUIZ_INPUT_LIMITS.questions) {
      showAlert(
        "問題数の上限",
        `問題は最大${QUIZ_INPUT_LIMITS.questions}問まで追加できます。`,
        "info",
      );
      return;
    }

    // 기본 문제 구조를 한 곳에서 생성해 필드 누락을 방지한다.
    const newQuestion = createEmptyQuestion();
    const newQuestionIndex = questions.length;

    resetVideoPreviewState();
    setQuestions((prevQuestions) => [...prevQuestions, newQuestion]);
    setEditingQuestionIndex(newQuestionIndex);
  }, [questions.length, resetVideoPreviewState, showAlert]);

  const removeQuestion = useCallback(
    (index: number, event: React.MouseEvent) => {
      // 카드 클릭 이벤트와 삭제 버튼 이벤트가 겹치지 않게 막는다.
      event.stopPropagation();

      setQuestions((prevQuestions) => {
        if (prevQuestions.length === 1) {
          showAlert("注意", "最低1つの問題が必要です！", "error");
          return prevQuestions;
        }

        return prevQuestions.filter(
          (_, questionIndex) => questionIndex !== index,
        );
      });
    },
    [showAlert],
  );

  const updateQuestion = useCallback(
    <K extends keyof CreateQuestion>(
      index: number,
      field: K,
      value: CreateQuestion[K],
    ) => {
      setQuestions((prevQuestions) => {
        const newQuestions = [...prevQuestions];

        // 존재하지 않는 인덱스 업데이트를 방지한다.
        if (!newQuestions[index]) return prevQuestions;

        newQuestions[index] = {
          ...newQuestions[index],
          [field]: value,
        };

        return newQuestions;
      });
    },
    [],
  );

  const currentEditingQuestion = useMemo(() => {
    if (editingQuestionIndex === null) return null;

    return questions[editingQuestionIndex] ?? null;
  }, [editingQuestionIndex, questions]);

  return {
    questions,
    setQuestions,

    editingQuestionIndex,
    openQuestionEditor,
    closeQuestionEditor,

    previewPlayer,
    setPreviewPlayer,
    videoDuration,
    setVideoDuration,

    handleAddNewQuestion,
    removeQuestion,
    updateQuestion,
    currentEditingQuestion,
  };
};
