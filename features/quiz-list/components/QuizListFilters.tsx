import type { RefObject } from "react";
import type { QuizListCategory } from "@/types/api";
import type { LucideIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronDown,
  CircleSmall,
  Eye,
  Filter,
  ImageIcon,
  PencilLine,
  Search,
  Tag,
  Video,
  Zap,
} from "lucide-react";

type QuizListFiltersProps = {
  filterMenuRef: RefObject<HTMLDivElement | null>;

  searchQuery: string;
  selectedCategory: QuizListCategory;
  selectedFilterTags: string[];

  isCategoryMenuOpen: boolean;
  isTagMenuOpen: boolean;

  tagList: readonly string[];

  onSearchQueryChange: (value: string) => void;
  onSelectedCategoryChange: (value: QuizListCategory) => void;
  onSelectedFilterTagsChange: (tags: string[]) => void;

  onCategoryMenuOpenChange: (value: boolean) => void;
  onTagMenuOpenChange: (value: boolean) => void;

  onQuickStartClick: () => void;
};

const CATEGORY_OPTIONS = [
  {
    label: "すべて",
    value: "すべて",
    icon: CircleSmall,
  },
  {
    label: "画像",
    value: "画像",
    icon: ImageIcon,
  },
  {
    label: "一部表示",
    value: "一部表示",
    icon: Eye,
  },
  {
    label: "文字だけ",
    value: "文字だけ",
    icon: PencilLine,
  },
  {
    label: "動画",
    value: "動画",
    icon: Video,
  },
] satisfies {
  label: string;
  value: QuizListCategory;
  icon: LucideIcon;
}[];

export const QuizListFilters = ({
  filterMenuRef,
  searchQuery,
  selectedCategory,
  selectedFilterTags,
  isCategoryMenuOpen,
  isTagMenuOpen,
  tagList,
  onSearchQueryChange,
  onSelectedCategoryChange,
  onSelectedFilterTagsChange,
  onCategoryMenuOpenChange,
  onTagMenuOpenChange,
  onQuickStartClick,
}: QuizListFiltersProps) => {
  const toggleTag = (tag: string) => {
    if (selectedFilterTags.includes(tag)) {
      onSelectedFilterTagsChange(
        selectedFilterTags.filter((selectedTag) => selectedTag !== tag),
      );
      return;
    }

    onSelectedFilterTagsChange([...selectedFilterTags, tag]);
  };

  return (
    <motion.div
      className="sticky top-[46px] sm:top-[66px] z-40 mb-8"
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.1 }}
    >
      <div className="h-[35px] sm:h-[50px] bg-white/95 dark:bg-zinc-700 backdrop-blur-xl border-b border-slate-200 dark:border-zinc-800/80">
        <div className="flex h-full" ref={filterMenuRef}>
          {/* 검색 입력*/}
          <div className="flex flex-1 gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400 ease-in-out" />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => onSearchQueryChange(event.target.value)}
                placeholder="タイトルで検索..."
                className="w-full h-full border border-[#D7DFE9] bg-[#D7DFE9] py-4 pl-14 pr-5 text-sm sm:text-base text-slate-800 outline-none transition-all duration-500 ease-in-out focus:border-b-blue-400 focus:pl-14 dark:border-1 dark:border-zinc-900 dark:bg-zinc-900 dark:text-zinc-300 dark:focus:border-b-zinc-400"
              />
            </div>
          </div>

          <div className="flex w-auto">
            {/* 타입 필터 */}
            <div className="relative flex-1 md:flex-none">
              <motion.button
                type="button"
                onClick={() => {
                  onCategoryMenuOpenChange(!isCategoryMenuOpen);
                  onTagMenuOpenChange(false);
                }}
                className={`flex h-full items-center justify-between w-full md:w-auto gap-2 px-4 sm:px-8 py-4 cursor-pointer font-medium transition-all backdrop-blur-xl whitespace-nowrap ${
                  selectedCategory !== "すべて"
                    ? "bg-sky-50 border border-sky-300 text-sky-700 dark:text-zinc-700 dark:border-zinc-200 dark:bg-zinc-200"
                    : "text-slate-600 hover:bg-slate-100 dark:text-zinc-400 dark:bg-zinc-900 dark:hover:bg-zinc-950"
                }`}
                whileHover={{ scale: 1.0 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-center gap-2">
                  <Filter className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline sm:text-sm">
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
                    className="absolute top-full mt-2 left-0 z-20 bg-white dark:bg-zinc-700 p-1.5 w-40 border border-slate-200 dark:border-zinc-600"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {CATEGORY_OPTIONS.map((category) => {
                      const Icon = category.icon;

                      return (
                        <motion.button
                          key={category.value}
                          type="button"
                          onClick={() => {
                            onSelectedCategoryChange(category.value);
                            onCategoryMenuOpenChange(false);
                          }}
                          className={`w-full flex items-center gap-3 px-4 py-3 text-xs sm:text-sm font-base transition-all cursor-pointer ${
                            selectedCategory === category.value
                              ? "bg-sky-500 text-white dark:bg-zinc-400"
                              : "text-slate-700 hover:bg-gray-200 dark:text-zinc-400 dark:hover:bg-zinc-900"
                          }`}
                        >
                          <Icon className="w-4 h-4 sm:w-5 sm:h-5 stroke-1" />
                          <span>{category.label}</span>
                        </motion.button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 태그 필터 */}
            {/* 일단은 비활성화 -> 추후에 고민 후 복구시키던지 함 */}
            {/* <div className="relative flex-1 md:flex-none">
              <motion.button
                type="button"
                onClick={() => {
                  onTagMenuOpenChange(!isTagMenuOpen);
                  onCategoryMenuOpenChange(false);
                }}
                className={`flex items-center justify-between h-full w-full md:w-auto gap-2 px-4 sm:px-6 py-4 cursor-pointer font-bold border transition-all whitespace-nowrap ${
                  selectedFilterTags.length > 0
                    ? "bg-sky-50 border-sky-300 text-sky-700 dark:text-zinc-700 dark:border-zinc-200 dark:bg-zinc-200"
                    : "border-slate-200 text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:border-zinc-900 dark:bg-zinc-900 dark:hover:bg-zinc-950"
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-center gap-2">
                  <Tag className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span className="text-xs sm:text-sm">タグ</span>

                  {selectedFilterTags.length > 0 && (
                    <span className="bg-sky-500 text-white text-xs px-2 py-0.5 rounded-lg font-bold dark:bg-zinc-800">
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
                    className="absolute top-full mt-2 right-0 z-20 bg-white dark:bg-zinc-700 p-2 w-72 border border-slate-200 dark:border-zinc-600"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex flex-wrap gap-2">
                      <motion.button
                        type="button"
                        onClick={() => onSelectedFilterTagsChange([])}
                        className={`px-4 py-2 text-sm border cursor-pointer ${
                          selectedFilterTags.length === 0
                            ? "bg-slate-800 border-slate-800 text-white dark:bg-zinc-500 dark:border-zinc-500 dark:text-zinc-100 "
                            : "bg-white border-slate-200 text-gray-700 hover:bg-slate-100 dark:bg-zinc-800 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-200 dark:hover:text-zinc-700 dark:hover:border-zinc-200"
                        }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        すべて
                      </motion.button>

                      {tagList.map((tag) => (
                        <motion.button
                          key={tag}
                          type="button"
                          onClick={() => toggleTag(tag)}
                          className={`px-4 py-2 text-sm border cursor-pointer ${
                            selectedFilterTags.includes(tag)
                              ? "bg-sky-500 border-sky-500 text-white dark:bg-zinc-300 dark:border-zinc-300 dark:text-zinc-700"
                              : "bg-white border-slate-200 text-gray-700 hover:bg-gray-100 dark:bg-zinc-800 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-200 dark:hover:text-zinc-700 dark:hover:border-zinc-200"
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
            </div> */}

            {/* 퀵스타트 버튼 */}
            <motion.button
              type="button"
              onClick={onQuickStartClick}
              className="flex shrink-0 items-center justify-center gap-2  px-13 sm:px-8 py-4 text-xs sm:text-sm font-medium text-white transition-all duration-200 bg-gradient-to-br from-sky-400 to-blue-700 sm:from-slate-900 sm:to-slate-900 hover:bg-gradient-to-br hover:from-sky-400 hover:to-blue-700 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 cursor-pointer"
              whileHover={{ scale: 1.0 }}
              whileTap={{ scale: 0.98 }}
            >
              <Zap className="h-4 w-4 sm:h-5 sm:w-5 fill-current stroke-1" />
              <span className="hidden sm:inline">クイックスタート</span>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
