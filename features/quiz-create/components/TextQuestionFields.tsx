import { PencilLine } from "lucide-react";
import type { CreateQuestion, UpdateQuestion } from "../types";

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
      <label className="block text-sm font-bold text-gray-700 mb-3 dark:text-zinc-200 flex items-center gap-2">
        <PencilLine className="w-4 h-4" />
        問題文を入力
      </label>

      <textarea
        value={question.image_text}
        onChange={(e) =>
          // 文字だけ 타입은 image_text 필드를 문제 문장 저장 용도로 사용한다.
          onUpdateQuestion(questionIndex, "image_text", e.target.value)
        }
        placeholder="ここに出題するテキストを入力してください"
        className="w-full min-h-36 md:min-h-48 bg-white border-2 rounded-2xl px-4 py-3 outline-none text-xl shadow-lg font-bold text-center dark:bg-zinc-900 dark:border-zinc-900 dark:text-zinc-200 focus:-translate-y-1 focus:shadow-2xl dark:focus:border-b-zinc-400 ease-in-out duration-500 transition-all resize-y"
      />
    </div>
  );
};
