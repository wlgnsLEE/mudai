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
      className="mb-8 relative z-50"
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.1 }}
    >
      <div className="bg-white/95 dark:bg-zinc-700 backdrop-blur-xl rounded-3xl p-2 border border-white/50 dark:border-zinc-700">
        <div className="flex flex-col md:flex-row gap-4" ref={filterMenuRef}>
          {/* 검색 입력 + 퀵스타트 */}
          <div className="flex flex-1 gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400 ease-in-out" />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => onSearchQueryChange(event.target.value)}
                placeholder="タイトル、作成者で検索..."
                className="w-full rounded-2xl border-2 border-gray-100 bg-gray-50 py-4 pl-14 pr-5 font-medium text-gray-700 shadow-lg outline-none transition-all duration-500 ease-in-out focus:-translate-y-1 focus:border-b-sky-400 focus:pl-5 focus:shadow-2xl dark:border-1 dark:border-zinc-900 dark:bg-zinc-900 dark:text-zinc-300 dark:focus:border-b-zinc-400"
              />
            </div>
          </div>

          <div className="flex gap-3 sm:gap-4 w-full md:w-auto">
            {/* 타입 필터 */}
            <div className="relative flex-1 md:flex-none">
              <motion.button
                type="button"
                onClick={() => {
                  onCategoryMenuOpenChange(!isCategoryMenuOpen);
                  onTagMenuOpenChange(false);
                }}
                className={`flex items-center justify-between w-full md:w-auto gap-2 px-4 sm:px-6 py-4 cursor-pointer shadow-lg rounded-2xl font-bold border-2 transition-all whitespace-nowrap ${
                  selectedCategory !== "すべて"
                    ? "bg-sky-50 border-sky-300 text-sky-700 dark:text-zinc-700 dark:border-zinc-200 dark:bg-zinc-200"
                    : "bg-gray-50 border-gray-100 text-gray-600 hover:bg-gray-100 dark:text-zinc-400 dark:border-zinc-900 dark:bg-zinc-900 dark:hover:bg-zinc-950"
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="text-sm sm:text-base">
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
                    className="absolute top-full mt-2 left-0 z-20 bg-white dark:bg-zinc-700 rounded-2xl shadow-2xl p-2 w-56 border border-gray-100 dark:border-zinc-600"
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
                          className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-xl transition-all ${
                            selectedCategory === category.value
                              ? "bg-sky-500 text-white dark:bg-zinc-400"
                              : "text-gray-700 hover:bg-gray-200 dark:text-zinc-400 dark:hover:bg-zinc-900"
                          }`}
                        >
                          <Icon className="text-lg" />
                          <span>{category.label}</span>
                        </motion.button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 태그 필터 */}
            <div className="relative flex-1 md:flex-none">
              <motion.button
                type="button"
                onClick={() => {
                  onTagMenuOpenChange(!isTagMenuOpen);
                  onCategoryMenuOpenChange(false);
                }}
                className={`flex items-center justify-between w-full md:w-auto gap-2 px-4 sm:px-6 py-4 cursor-pointer shadow-lg rounded-2xl font-bold border-2 transition-all whitespace-nowrap ${
                  selectedFilterTags.length > 0
                    ? "bg-sky-50 border-sky-300 text-sky-700 dark:text-zinc-700 dark:border-zinc-200 dark:bg-zinc-200"
                    : "bg-gray-50 border-gray-100 text-gray-600 hover:bg-gray-100 dark:text-zinc-400 dark:border-zinc-900 dark:bg-zinc-900 dark:hover:bg-zinc-950"
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="text-sm sm:text-base">タグ</span>

                  {selectedFilterTags.length > 0 && (
                    <span className="bg-sky-500 text-white text-xs px-2 py-0.5 rounded-full font-bold dark:bg-zinc-800">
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
                    className="absolute top-full mt-2 right-0 z-20 bg-white dark:bg-zinc-700 rounded-2xl shadow-2xl p-4 w-80 border border-gray-100 dark:border-zinc-600"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex flex-wrap gap-2">
                      <motion.button
                        type="button"
                        onClick={() => onSelectedFilterTagsChange([])}
                        className={`px-4 py-2 rounded-2xl text-sm font-bold border-2 ${
                          selectedFilterTags.length === 0
                            ? "bg-gray-800 border-gray-800 text-white dark:bg-zinc-500 dark:border-zinc-500 dark:text-zinc-100 "
                            : "shadow-lg bg-white border-gray-100 text-gray-600 hover:bg-gray-50 dark:bg-zinc-800 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-200 dark:hover:text-zinc-700 dark:hover:border-zinc-200"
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
                          className={`px-4 py-2 rounded-2xl text-sm font-bold border-2 ${
                            selectedFilterTags.includes(tag)
                              ? "bg-sky-500 border-sky-500 text-white dark:bg-zinc-300 dark:border-zinc-300 dark:text-zinc-700"
                              : "shadow-lg bg-white border-gray-100 text-gray-600 hover:bg-gray-50 dark:bg-zinc-800 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-200 dark:hover:text-zinc-700 dark:hover:border-zinc-200"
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
            </div>
            {/* 퀵스타트 버튼 */}
            <motion.button
              type="button"
              onClick={onQuickStartClick}
              className="flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-4 text-sm font-bold text-white shadow-lg transition-all duration-200 hover:-translate-y-1 hover:bg-slate-800 hover:shadow-2xl dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 cursor-pointer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Zap className="h-5 w-5 fill-current" />
              <span className="inline">クイックスタート</span>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
