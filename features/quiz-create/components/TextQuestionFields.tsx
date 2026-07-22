import { PencilLine } from "lucide-react";
import type { CreateQuestion, UpdateQuestion } from "../types";
import { QUIZ_INPUT_LIMITS } from "../constants";

type TextQuestionFieldsProps = {
  question: CreateQuestion;
  questionIndex: number;
  onUpdateQuestion: UpdateQuestion;
};

export const TextQuestionFields = ({
  question,
  questionIndex,
  onUpdateQuestion,
}: TextQuestionFieldsProps) => {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-3 dark:text-zinc-200 flex items-center gap-2">
        <PencilLine className="w-4 h-4" />
        問題文を入力
      </label>

      <textarea
        value={question.image_text}
        maxLength={QUIZ_INPUT_LIMITS.textPrompt}
        onChange={(e) =>
          // 文字だけ 타입은 image_text 필드를 문제 문장 저장 용도로 사용한다.
          onUpdateQuestion(questionIndex, "image_text", e.target.value)
        }
        placeholder="ここに出題するテキストを入力してください"
        className="w-full min-h-36 md:min-h-48 bg-white border-2 rounded-md px-4 py-3 outline-none text-xl shadow-md font-medium text-center dark:bg-zinc-900 dark:border-zinc-900 dark:text-zinc-200 dark:focus:border-b-zinc-400 transition-all resize-y"
      />
    </div>
  );
};
