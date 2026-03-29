import { SCORING_WEIGHTS } from "@/lib/domain/scoring-config";
import type {
  EntryPlan,
  MarketRegimeAnalysis,
  ScoreFactorBreakdown,
  StockSuggestion,
  TradePlan,
  TradeScore,
  TradabilityCheck
} from "@/lib/domain/types";

function clamp(value: number) {
  return Math.max(0, Math.min(100, value));
}

export function scoreTradeIdea(
  candidate: StockSuggestion,
  regime: MarketRegimeAnalysis,
  tradability: TradabilityCheck,
  entryPlan: EntryPlan,
  tradePlan: TradePlan
): TradeScore {
  const rewardRiskQuality = clamp(tradePlan.rewardRiskRatio * 35);
  const regimeAlignment =
    regime.regime === "bullish"
      ? candidate.technicals.relativeStrength
      : regime.regime === "neutral"
        ? candidate.technicals.relativeStrength - 8
        : candidate.technicals.relativeStrength - 18;

  const factors: ScoreFactorBreakdown[] = [
    {
      name: "Momentum",
      weight: SCORING_WEIGHTS.shortTermMomentum,
      rawScore: candidate.technicals.shortTermMomentum,
      weightedScore: 0,
      explanation: "Short-term directional strength."
    },
    {
      name: "Relative strength",
      weight: SCORING_WEIGHTS.relativeStrength,
      rawScore: candidate.technicals.relativeStrength,
      weightedScore: 0,
      explanation: `Performance strength versus ${regime.benchmark}.`
    },
    {
      name: "Trend quality",
      weight: SCORING_WEIGHTS.trendQuality,
      rawScore: candidate.technicals.trendQuality,
      weightedScore: 0,
      explanation: "Cleanliness of trend and pullback behavior."
    },
    {
      name: "Volume confirmation",
      weight: SCORING_WEIGHTS.volumeConfirmation,
      rawScore: candidate.technicals.volumeConfirmation,
      weightedScore: 0,
      explanation: "Participation confirmation from volume."
    },
    {
      name: "Volatility quality",
      weight: SCORING_WEIGHTS.volatilityQuality,
      rawScore: candidate.technicals.volatilityQuality,
      weightedScore: 0,
      explanation: "Whether volatility is tradable rather than chaotic."
    },
    {
      name: "Structure",
      weight: SCORING_WEIGHTS.structureQuality,
      rawScore: candidate.technicals.structureQuality - (entryPlan.extendedPenaltyApplied ? 10 : 0),
      weightedScore: 0,
      explanation: "Support, resistance, and extension from recent range."
    },
    {
      name: "Reward / risk",
      weight: SCORING_WEIGHTS.rewardRiskQuality,
      rawScore: rewardRiskQuality,
      weightedScore: 0,
      explanation: "Target potential relative to stop distance."
    },
    {
      name: "Regime alignment",
      weight: SCORING_WEIGHTS.marketRegimeAlignment,
      rawScore: clamp((regimeAlignment + tradability.score) / 2),
      weightedScore: 0,
      explanation: "How well the setup fits the broader market backdrop."
    }
  ];

  for (const factor of factors) {
    factor.weightedScore = Number((factor.rawScore * factor.weight).toFixed(2));
  }

  const totalScore = Math.round(factors.reduce((sum, factor) => sum + factor.weightedScore, 0));

  return {
    totalScore,
    factorBreakdown: factors,
    explanation:
      totalScore >= 80
        ? "Strong multi-factor alignment for a small-account momentum trade."
        : totalScore >= 65
          ? "Workable setup with some trade-offs."
          : "Score is weaker because the setup is less efficient or less aligned."
  };
}
