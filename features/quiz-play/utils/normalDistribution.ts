const NORMAL_BAR_COUNT = 21;

export const NORMAL_DISTRIBUTION_BARS = Array.from(
  { length: NORMAL_BAR_COUNT },
  (_, index) => {
    const z = -3 + (index / (NORMAL_BAR_COUNT - 1)) * 6;
    return Math.exp(-0.5 * z * z);
  },
);

export const getNormalDistributionUserBarIndex = (topPercent: number) => {
  const normalizedTopPercent = Math.min(100, Math.max(0, topPercent));
  const positionRatio = 1 - normalizedTopPercent / 100;

  return Math.round(positionRatio * (NORMAL_BAR_COUNT - 1));
};

export const getNormalDistributionMarkerPosition = (topPercent: number) => {
  const userBarIndex = getNormalDistributionUserBarIndex(topPercent);

  return ((userBarIndex + 0.5) / NORMAL_BAR_COUNT) * 100;
};
