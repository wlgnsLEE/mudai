import { Lightbulb } from "lucide-react";
import type { CreateQuestion, UpdateQuestion } from "../types";
import { QUIZ_INPUT_LIMITS } from "../constants";

type AnswerFieldsProps = {
  question: CreateQuestion;
  questionIndex: number;
  onUpdateQuestion: UpdateQuestion;
};

export const AnswerFields = ({
  question,
  questionIndex,
  onUpdateQuestion,
}: AnswerFieldsProps) => {
  return (
    <div className="grid md:grid-cols-3 gap-4 pt-4 border-t dark:border-zinc-700">
      {/* 정답: 모든 퀴즈 타입에서 필수로 사용하는 공통 필드 */}
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-2 dark:text-zinc-200">
          答え（正解）
        </label>
        <input
          type="text"
          value={question.answer}
          maxLength={QUIZ_INPUT_LIMITS.answer}
          onChange={(e) =>
            onUpdateQuestion(questionIndex, "answer", e.target.value)
          }
          placeholder="答えを入力"
          className="w-full outline-none bg-slate-50 border-slate-200 border focus:border-blue-400 rounded-md px-4 py-3 font-medium dark:bg-zinc-900 dark:border-zinc-900 dark:text-zinc-200 shadow-md dark:focus:border-b-zinc-400 ease-in-out duration-500 transition-all"
        />
      </div>

      {/* 별해: 쉼표 기준으로 나중에 정답 판정에서 분리된다. */}
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-2 dark:text-zinc-200">
          別解（カンマ区切り）
        </label>
        <input
          type="text"
          value={question.alt_answers}
          maxLength={QUIZ_INPUT_LIMITS.altAnswers}
          onChange={(e) =>
            onUpdateQuestion(questionIndex, "alt_answers", e.target.value)
          }
          placeholder="別解１、別解２、。。。"
          className="w-full outline-none bg-slate-50 border-slate-200 focus:border-blue-400 border rounded-md px-4 py-3 font-medium dark:bg-zinc-900 dark:border-zinc-900 dark:text-zinc-200 shadow-md dark:focus:border-b-zinc-400 ease-in-out duration-500 transition-all"
        />
      </div>

      {/* 힌트: 선택 입력값이라 비어 있어도 저장 가능하다. */}
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-2 flex items-center gap-1 dark:text-zinc-200">
          <Lightbulb className="w-3 h-3" />
          ヒント（任意）
        </label>
        <input
          type="text"
          value={question.hint}
          maxLength={QUIZ_INPUT_LIMITS.hint}
          onChange={(e) =>
            onUpdateQuestion(questionIndex, "hint", e.target.value)
          }
          placeholder="ヒントを入力"
          className="w-full outline-none bg-slate-50 border-slate-200 focus:border-blue-400 border rounded-md px-4 py-3 font-medium dark:bg-zinc-900 dark:border-zinc-900 dark:text-zinc-200 shadow-md dark:focus:border-b-zinc-400 ease-in-out duration-500 transition-all"
        />
      </div>
    </div>
  );
};
