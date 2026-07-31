import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Lightbulb, List, Plus, X } from "lucide-react";
import type { CreateQuestion, UpdateQuestion } from "../types";
import { QUIZ_INPUT_LIMITS } from "../constants";
import { parseAltAnswers, serializeAltAnswers } from "../utils/altAnswers";

type AnswerFieldsProps = {
  question: CreateQuestion;
  questionIndex: number;
  onUpdateQuestion: UpdateQuestion;
};

type AltAnswerPopoverPosition = {
  bottom: number;
  left: number;
  listMaxHeight: number;
  width: number;
};

export const AnswerFields = ({
  question,
  questionIndex,
  onUpdateQuestion,
}: AnswerFieldsProps) => {
  const [altAnswerInput, setAltAnswerInput] = useState("");
  const [isAltAnswerListOpen, setIsAltAnswerListOpen] = useState(false);
  const [altAnswerError, setAltAnswerError] = useState("");
  const [altAnswerPopoverPosition, setAltAnswerPopoverPosition] =
    useState<AltAnswerPopoverPosition | null>(null);
  const altAnswerListButtonRef = useRef<HTMLButtonElement>(null);
  const altAnswerListPopoverRef = useRef<HTMLDivElement>(null);

  const altAnswers = useMemo(
    () => parseAltAnswers(question.alt_answers),
    [question.alt_answers],
  );

  const addAltAnswer = () => {
    const candidates = parseAltAnswers(altAnswerInput);

    if (candidates.length === 0) return;

    const existingAnswers = new Set(
      altAnswers.map((answer) => answer.toLocaleLowerCase()),
    );
    const nextAnswers = [...altAnswers];

    candidates.forEach((candidate) => {
      const normalizedCandidate = candidate.toLocaleLowerCase();

      if (!existingAnswers.has(normalizedCandidate)) {
        existingAnswers.add(normalizedCandidate);
        nextAnswers.push(candidate);
      }
    });

    const serializedAnswers = serializeAltAnswers(nextAnswers);

    if (serializedAnswers.length > QUIZ_INPUT_LIMITS.altAnswers) {
      setAltAnswerError(
        `別解は合計${QUIZ_INPUT_LIMITS.altAnswers}文字以内で入力してください。`,
      );
      return;
    }

    if (nextAnswers.length === altAnswers.length) {
      setAltAnswerError("同じ別解がすでに登録されています。");
      return;
    }

    onUpdateQuestion(questionIndex, "alt_answers", serializedAnswers);
    setAltAnswerInput("");
    setAltAnswerError("");
  };

  const removeAltAnswer = (indexToRemove: number) => {
    const nextAnswers = altAnswers.filter(
      (_, index) => index !== indexToRemove,
    );

    onUpdateQuestion(
      questionIndex,
      "alt_answers",
      serializeAltAnswers(nextAnswers),
    );
    setAltAnswerError("");
  };

  const getAltAnswerPopoverPosition = useCallback(() => {
    const button = altAnswerListButtonRef.current;

    if (!button) return null;

    const buttonRect = button.getBoundingClientRect();
    const viewportPadding = 16;
    const popoverGap = 8;
    const width = Math.min(320, window.innerWidth - viewportPadding * 2);
    const left = Math.min(
      Math.max(viewportPadding, buttonRect.right - width),
      window.innerWidth - width - viewportPadding,
    );
    const availableListHeight =
      buttonRect.top - viewportPadding - popoverGap - 64;

    return {
      bottom: window.innerHeight - buttonRect.top + popoverGap,
      left,
      listMaxHeight: Math.max(72, Math.min(176, availableListHeight)),
      width,
    };
  }, []);

  const toggleAltAnswerList = () => {
    if (isAltAnswerListOpen) {
      setIsAltAnswerListOpen(false);
      return;
    }

    const position = getAltAnswerPopoverPosition();

    if (!position) return;

    setAltAnswerPopoverPosition(position);
    setIsAltAnswerListOpen(true);
  };

  useEffect(() => {
    if (!isAltAnswerListOpen) return;

    const updatePosition = () => {
      const position = getAltAnswerPopoverPosition();

      if (position) {
        setAltAnswerPopoverPosition(position);
      }
    };
    const closeOnOutsideClick = (event: PointerEvent) => {
      const target = event.target;

      if (
        !(target instanceof Node) ||
        altAnswerListButtonRef.current?.contains(target) ||
        altAnswerListPopoverRef.current?.contains(target)
      ) {
        return;
      }

      setIsAltAnswerListOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsAltAnswerListOpen(false);
      }
    };

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [getAltAnswerPopoverPosition, isAltAnswerListOpen]);

  return (
    <div className="grid gap-4 border-t pt-4 md:grid-cols-3 dark:border-zinc-700">
      {/* 정답: 모든 퀴즈 타입에서 필수로 사용하는 공통 필드 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-700 dark:text-zinc-200">
          答え（正解）
        </label>
        <input
          type="text"
          value={question.answer}
          maxLength={QUIZ_INPUT_LIMITS.answer}
          onChange={(event) =>
            onUpdateQuestion(questionIndex, "answer", event.target.value)
          }
          placeholder="答えを入力"
          className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 font-medium shadow-md outline-none transition-all duration-500 ease-in-out focus:border-blue-400 dark:border-zinc-900 dark:bg-zinc-900 dark:text-zinc-200 dark:focus:border-b-zinc-400"
        />
      </div>

      <div>
        <label
          htmlFor={`alt-answer-${questionIndex}`}
          className="mb-2 block text-xs font-medium text-slate-700 dark:text-zinc-200"
        >
          別解（任意）
        </label>

        <div className="flex items-center gap-2">
          <input
            id={`alt-answer-${questionIndex}`}
            type="text"
            value={altAnswerInput}
            maxLength={QUIZ_INPUT_LIMITS.altAnswers}
            onChange={(event) => {
              setAltAnswerInput(event.target.value);
              setAltAnswerError("");
            }}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.nativeEvent.isComposing) {
                return;
              }

              event.preventDefault();
              addAltAnswer();
            }}
            placeholder="別解を入力"
            className="h-12 min-w-0 flex-1 rounded-md border border-slate-200 bg-slate-50 px-3 font-medium shadow-md outline-none transition-colors focus:border-blue-400 dark:border-zinc-900 dark:bg-zinc-900 dark:text-zinc-200 dark:focus:border-zinc-400"
          />

          <button
            type="button"
            onClick={addAltAnswer}
            disabled={!altAnswerInput.trim()}
            className="flex h-12 w-13 shrink-0 cursor-pointer items-center justify-center rounded-md bg-blue-500 text-white shadow-md transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 dark:bg-zinc-200 dark:text-zinc-800 dark:hover:bg-white dark:disabled:bg-zinc-600"
            aria-label="別解を追加"
            title="別解を追加"
          >
            <Plus className="h-5 w-5" aria-hidden />
          </button>

          <button
            ref={altAnswerListButtonRef}
            type="button"
            onClick={toggleAltAnswerList}
            aria-expanded={isAltAnswerListOpen}
            aria-controls={`alt-answer-list-${questionIndex}`}
            aria-label={`登録した別解を確認、${altAnswers.length}件`}
            className={`relative flex h-12 w-13 shrink-0 cursor-pointer items-center justify-center rounded-md border text-xs font-bold shadow-sm transition-colors ${
              isAltAnswerListOpen
                ? "border-sky-300 bg-sky-50 text-sky-700"
                : "border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
            } dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-600`}
            title="登録した別解を確認"
          >
            <List className="h-5 w-5" aria-hidden />
            {altAnswers.length > 0 && (
              <span
                aria-hidden
                className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] font-black leading-none text-white shadow-sm ring-2 ring-white dark:ring-zinc-800"
              >
                {altAnswers.length > 99 ? "99+" : altAnswers.length}
              </span>
            )}
          </button>
        </div>

        {altAnswerError && (
          <p className="mt-2 text-xs font-medium text-rose-600">
            {altAnswerError}
          </p>
        )}
      </div>

      {/* 힌트: 선택 입력값이라 비어 있어도 저장 가능하다. */}
      <div>
        <label className="mb-2 flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-zinc-200">
          <Lightbulb className="h-3 w-3" />
          ヒント（任意）
        </label>
        <input
          type="text"
          value={question.hint}
          maxLength={QUIZ_INPUT_LIMITS.hint}
          onChange={(event) =>
            onUpdateQuestion(questionIndex, "hint", event.target.value)
          }
          placeholder="ヒントを入力"
          className="w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 font-medium shadow-md outline-none transition-all duration-500 ease-in-out focus:border-blue-400 dark:border-zinc-900 dark:bg-zinc-900 dark:text-zinc-200 dark:focus:border-b-zinc-400"
        />
      </div>

      {isAltAnswerListOpen &&
        altAnswerPopoverPosition &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={altAnswerListPopoverRef}
            id={`alt-answer-list-${questionIndex}`}
            role="region"
            aria-label="登録済みの別解"
            className="fixed z-[999] rounded-md border border-slate-200 bg-slate-50 p-3 shadow-xl dark:border-zinc-600 dark:bg-zinc-900"
            style={{
              bottom: altAnswerPopoverPosition.bottom,
              left: altAnswerPopoverPosition.left,
              width: altAnswerPopoverPosition.width,
            }}
          >
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className="text-xs font-bold text-slate-700 dark:text-zinc-200">
                登録済みの別解
              </p>
              <span className="text-[11px] font-medium text-slate-400">
                {altAnswers.length}件
              </span>
            </div>

            {altAnswers.length === 0 ? (
              <p className="py-3 text-center text-xs text-slate-400">
                登録された別解はありません
              </p>
            ) : (
              <ul
                className="space-y-1.5 overflow-y-auto pr-1"
                style={{
                  maxHeight: altAnswerPopoverPosition.listMaxHeight,
                }}
              >
                {altAnswers.map((answer, index) => (
                  <li
                    key={`${answer}-${index}`}
                    className="flex min-h-9 items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
                  >
                    <span className="min-w-0 break-words text-xs font-medium text-slate-700 dark:text-zinc-200">
                      {answer}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeAltAnswer(index)}
                      className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-zinc-700 dark:hover:text-rose-400"
                      aria-label={`${answer}を削除`}
                      title="削除"
                    >
                      <X className="h-4 w-4" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
};
