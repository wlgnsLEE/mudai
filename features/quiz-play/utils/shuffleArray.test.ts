import { describe, expect, it, vi } from "vitest";
import { shuffleArray } from "./shuffleArray";

describe("shuffleArray", () => {
  it("uses Fisher-Yates swaps without changing the original array", () => {
    const original = [1, 2, 3, 4];
    const random = vi
      .fn<() => number>()
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(0.5)
      .mockReturnValueOnce(0.99);

    const shuffled = shuffleArray(original, random);

    expect(shuffled).toEqual([4, 3, 2, 1]);
    expect(original).toEqual([1, 2, 3, 4]);
    expect(random).toHaveBeenCalledTimes(original.length - 1);
  });

  it("returns a new array when there is nothing to shuffle", () => {
    const original = [1];
    const shuffled = shuffleArray(original);

    expect(shuffled).toEqual(original);
    expect(shuffled).not.toBe(original);
  });
});
