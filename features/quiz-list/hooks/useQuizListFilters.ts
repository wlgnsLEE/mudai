import { useEffect, useRef, useState } from "react";
import type { QuizListCategory } from "@/types/api";

export const useQuizListFilters = () => {
  const filterMenuRef = useRef<HTMLDivElement | null>(null);

  const [selectedCategory, setSelectedCategory] =
    useState<QuizListCategory>("すべて");
  const [searchQuery, setSearchQuery] = useState("");
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [selectedFilterTags, setSelectedFilterTags] = useState<string[]>([]);

  // 필터 메뉴 바깥을 클릭하면 열린 드롭다운을 모두 닫는다.
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        filterMenuRef.current &&
        !filterMenuRef.current.contains(event.target as Node)
      ) {
        setIsCategoryMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return {
    filterMenuRef,

    selectedCategory,
    searchQuery,
    isCategoryMenuOpen,
    selectedFilterTags,

    setSelectedCategory,
    setSearchQuery,
    setIsCategoryMenuOpen,
    setSelectedFilterTags,
  };
};
