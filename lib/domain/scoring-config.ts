export const SCORING_WEIGHTS = {
  shortTermMomentum: 0.14,
  relativeStrength: 0.14,
  trendQuality: 0.13,
  volumeConfirmation: 0.11,
  volatilityQuality: 0.1,
  structureQuality: 0.12,
  rewardRiskQuality: 0.14,
  marketRegimeAlignment: 0.12
} as const;

export const QUALITY_THRESHOLDS = {
  A: 85,
  B: 70
} as const;
