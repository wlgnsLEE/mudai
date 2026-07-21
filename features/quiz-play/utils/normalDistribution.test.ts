import { describe, expect, it } from "vitest";

import {
  getNormalDistributionMarkerPosition,
  getNormalDistributionUserBarIndex,
  NORMAL_DISTRIBUTION_BARS,
} from "./normalDistribution";

describe("normal distribution result chart", () => {
  it("creates an odd, symmetric bell-shaped set of bars", () => {
    expect(NORMAL_DISTRIBUTION_BARS).toHaveLength(21);
    expect(NORMAL_DISTRIBUTION_BARS[10]).toBe(1);

    NORMAL_DISTRIBUTION_BARS.forEach((height, index) => {
      expect(height).toBeCloseTo(
        NORMAL_DISTRIBUTION_BARS[NORMAL_DISTRIBUTION_BARS.length - 1 - index],
      );
    });
  });

  it("maps top percentages directly to the horizontal axis", () => {
    const topOne = getNormalDistributionUserBarIndex(1);
    const topTen = getNormalDistributionUserBarIndex(10);
    const topTwenty = getNormalDistributionUserBarIndex(20);
    const topFifty = getNormalDistributionUserBarIndex(50);
    const topHundred = getNormalDistributionUserBarIndex(100);

    expect(topOne).toBe(20);
    expect(topTen).toBe(18);
    expect(topTwenty).toBe(16);
    expect(topFifty).toBe(10);
    expect(topHundred).toBe(0);
  });

  it("places the user marker at the center of the selected bar", () => {
    expect(getNormalDistributionMarkerPosition(10)).toBeCloseTo(
      ((18 + 0.5) / 21) * 100,
    );
    expect(getNormalDistributionMarkerPosition(50)).toBe(50);
  });
});
