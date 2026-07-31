import { describe, expect, it } from "vitest";
import { parseAltAnswers, serializeAltAnswers } from "./altAnswers";

describe("altAnswers", () => {
  it("parses legacy comma variants and ignores empty values", () => {
    expect(parseAltAnswers("別解1、 別解2，別解3, ,別解4")).toEqual([
      "別解1",
      "別解2",
      "別解3",
      "別解4",
    ]);
  });

  it("serializes answers in the backend-compatible comma format", () => {
    expect(serializeAltAnswers(["別解1", "別解2"])).toBe("別解1,別解2");
  });
});
