import { useCallback, useState } from "react";
import { QUIZ_TAG_LIST } from "../constants";

type AlertType = "success" | "error" | "info";

type ShowAlert = (
  title: string,
  message: string,
  type: AlertType,
  onConfirm?: () => void,
) => void;

type UseQuizTagsParams = {
  showAlert: ShowAlert;
  maxTags?: number;
};

export const useQuizTags = ({ showAlert, maxTags = 2 }: UseQuizTagsParams) => {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isTagListOpen, setIsTagListOpen] = useState(false);

  const toggleTag = useCallback(
    (tag: string) => {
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
