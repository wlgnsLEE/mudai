import { describe, expect, it } from "vitest";
import { parseQuickStartSession } from "./quickStartStorage";

const validQuiz = {
  id: 0,
  title: "Quick Start",
  type: "動画",
  user_id: null,
  tags: [],
  plays: 0,
  description: null,
  thumbnail_url: null,
  is_public: false,
  questionCount: 10,
  timeLimit: 0,
};

const validQuestions = [
  {
    id: 0,
    quiz_id: null,
    answer: "Song",
    image_text: "曲のタイトルを当ててください！",
    hint: null,
    alt_answers: null,
    youtube_url: "https://www.youtube.com/watch?v=video-id",
    start_time: 0,
    end_time: 3,
    answer_image: null,
  },
];

describe("parseQuickStartSession", () => {
  it("returns validated Quick Start data", () => {
    expect(
      parseQuickStartSession(
        JSON.stringify(validQuiz),
        JSON.stringify(validQuestions),
      ),
    ).toEqual({ quiz: validQuiz, questions: validQuestions });
  });

  it("returns null for malformed JSON", () => {
    expect(parseQuickStartSession("{broken", "[]")).toBeNull();
  });

  it("returns null when the stored quiz shape is invalid", () => {
    expect(
      parseQuickStartSession(
        JSON.stringify({ ...validQuiz, questionCount: "10" }),
        JSON.stringify(validQuestions),
      ),
    ).toBeNull();
  });

  it("returns null when a stored question is invalid", () => {
    expect(
      parseQuickStartSession(
        JSON.stringify(validQuiz),
        JSON.stringify([{ ...validQuestions[0], youtube_url: null }]),
      ),
    ).toBeNull();
  });
});
