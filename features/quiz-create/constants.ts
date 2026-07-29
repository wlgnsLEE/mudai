import type { QuizTag } from "@/types/api";

// 퀴즈 생성/목록 필터에서 공통으로 쓰는 태그 후보.
// 나중에 서버에서 태그를 내려주게 되면 이 파일만 교체하면 된다.
export const QUIZ_TAG_LIST = [
  "ゲーム",
  "放送",
  "漫画",
  "常識",
  "人物",
  "スポーツ",
  "ネタ",
] as const satisfies readonly QuizTag[];

export const QUIZ_INPUT_LIMITS = {
  title: 100,
  description: 1_000,
  minQuestions: 10,
  questions: 100,
  textPrompt: 1_000,
  url: 2_048,
  answer: 200,
  altAnswers: 1_000,
  hint: 300,
  videoTimeSeconds: 86_400,
} as const;

// 생성 화면에서 선택 가능한 퀴즈 타입.
// UI 표시와 payload type 값을 같은 기준으로 유지하기 위해 상수화한다.
export const QUIZ_TYPE_OPTIONS = [
  {
    value: "画像",
    label: "画像",
    color: "from-blue-500 to-cyan-500",
  },
  {
    value: "一部表示",
    label: "一部表示",
    color: "from-purple-500 to-pink-500",
  },
  {
    value: "文字だけ",
    label: "文字だけ",
    color: "from-green-500 to-emerald-500",
  },
  {
    value: "動画",
    label: "動画",
    color: "from-orange-500 to-red-500",
  },
] as const;
