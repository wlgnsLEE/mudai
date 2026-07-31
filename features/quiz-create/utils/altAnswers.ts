const ALT_ANSWER_SEPARATOR = /\s*[、，,]\s*/;

export const parseAltAnswers = (value: string) =>
  value
    .split(ALT_ANSWER_SEPARATOR)
    .map((answer) => answer.trim())
    .filter(Boolean);

export const serializeAltAnswers = (answers: string[]) => answers.join(",");
