import { QUALITY_THRESHOLDS } from "@/lib/domain/scoring-config";
import type {
  ConfidenceAssessment,
  MarketRegimeAnalysis,
  RankedTradeIdea,
  StockSuggestion,
  TradabilityCheck,
  TradeScore
} from "@/lib/domain/types";

export function buildConfidenceAssessment(input: {
  candidate: StockSuggestion;
  tradability: TradabilityCheck;
  score: TradeScore;
  regime: MarketRegimeAnalysis;
  rewardRiskRatio: number;
  entryPenalty: boolean;
}): ConfidenceAssessment {
  const { candidate, tradability, score, regime, rewardRiskRatio, entryPenalty } = input;
  const clarity = entryPenalty ? 58 : 82;
  const regimeBonus = regime.regime === "bullish" ? 8 : regime.regime === "neutral" ? 0 : -10;
  const confidenceScore = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        score.totalScore * 0.5 +
          tradability.score * 0.18 +
          rewardRiskRatio * 12 +
          clarity * 0.12 +
          candidate.technicals.structureQuality * 0.1 +
          regimeBonus
      )
    )
  );

  const qualityTier =
    confidenceScore >= QUALITY_THRESHOLDS.A ? "A" : confidenceScore >= QUALITY_THRESHOLDS.B ? "B" : "C";

  const explanation =
    qualityTier === "A"
      ? "High confidence from strong score, clean tradability, and supportive regime."
      : qualityTier === "B"
        ? "Moderate confidence with a few manageable trade-offs."
        : "Lower confidence due to weaker alignment, wider friction, or a less clear entry.";

  return {
    confidenceScore,
    qualityTier,
    explanation
  };
}
