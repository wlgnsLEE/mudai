import { useCallback, useState } from "react";
import type { QuizTag } from "@/types/api";
import { QUIZ_TAG_LIST } from "../constants";
import { ShowAlert } from "../types";

type UseQuizTagsParams = {
  showAlert: ShowAlert;
  maxTags?: number;
};

export const useQuizTags = ({ showAlert, maxTags = 2 }: UseQuizTagsParams) => {
  const [selectedTags, setSelectedTags] = useState<QuizTag[]>([]);
  const [isTagListOpen, setIsTagListOpen] = useState(false);

  const toggleTag = useCallback(
    (tag: QuizTag) => {
      if (selectedTags.includes(tag)) {
        // 이미 선택된 태그는 다시 누르면 제거한다.
        setSelectedTags(
          selectedTags.filter((selectedTag) => selectedTag !== tag),
        );
        return;
      }

      if (selectedTags.length >= maxTags) {
        // 태그 개수 제한은 UI 훅 안에서 관리해 BasicInfoModal을 단순하게 유지한다.
        showAlert("制限", `タグは最大${maxTags}つまで選択できます！`, "info");
        return;
      }

      setSelectedTags([...selectedTags, tag]);
    },
    [maxTags, selectedTags, showAlert],
  );

  return {
    tagList: QUIZ_TAG_LIST,
    selectedTags,
    setSelectedTags,
    isTagListOpen,
    setIsTagListOpen,
    toggleTag,
  };
};
