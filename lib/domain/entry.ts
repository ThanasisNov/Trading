import type { EntryPlan, MarketRegimeAnalysis, StockSuggestion } from "@/lib/domain/types";

export function buildEntryPlan(
  candidate: StockSuggestion,
  regime: MarketRegimeAnalysis
): EntryPlan {
  const { technicals, currentPriceUsd } = candidate;
  const extendedPenaltyApplied = technicals.rangeExtensionPct > 35;

  if (technicals.relativeStrength >= 80 && currentPriceUsd <= technicals.priorDayHigh) {
    return {
      style: "breakout-above-prior-day-high",
      triggerPriceUsd: Number((technicals.priorDayHigh + 0.05).toFixed(2)),
      triggerLabel: "Buy only on a break above the prior day high",
      rationale: "Relative strength and structure favor continuation through overhead resistance.",
      extendedPenaltyApplied
    };
  }

  if (currentPriceUsd <= technicals.vwap + technicals.atr14 * 0.2) {
    return {
      style: "vwap-reclaim",
      triggerPriceUsd: Number((technicals.vwap + 0.04).toFixed(2)),
      triggerLabel: "Buy on a reclaim back above VWAP",
      rationale: "Price is testing intraday value and can improve reward-to-risk on reclaim.",
      extendedPenaltyApplied
    };
  }

  if (regime.regime === "bullish" && currentPriceUsd <= technicals.recentSupport + technicals.atr14 * 0.45) {
    return {
      style: "pullback-to-support",
      triggerPriceUsd: Number((technicals.recentSupport + technicals.atr14 * 0.35).toFixed(2)),
      triggerLabel: "Buy near short-term support after a hold",
      rationale: "Bullish regime supports buying a controlled pullback into structure.",
      extendedPenaltyApplied
    };
  }

  if (currentPriceUsd <= technicals.openingRangeHigh) {
    return {
      style: "opening-range-breakout",
      triggerPriceUsd: Number((technicals.openingRangeHigh + 0.03).toFixed(2)),
      triggerLabel: "Buy only above the opening range high",
      rationale: "A clean break of the opening range can confirm fresh intraday participation.",
      extendedPenaltyApplied
    };
  }

  return {
    style: "confirmation-candle",
    triggerPriceUsd: Number((technicals.confirmationLevel + 0.02).toFixed(2)),
    triggerLabel: "Wait for a confirmation candle close before entry",
    rationale: "Price is slightly extended, so confirmation reduces chasing risk.",
    extendedPenaltyApplied
  };
}
