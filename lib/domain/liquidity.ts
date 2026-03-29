import type { BudgetSettings, StockSuggestion, TradabilityCheck } from "@/lib/domain/types";

export function evaluateTradability(
  candidate: StockSuggestion,
  settings: BudgetSettings
): TradabilityCheck {
  const passedRules: string[] = [];
  const failedRules: string[] = [];

  if (candidate.liquidity.averageDailyVolume >= settings.minimumAverageVolume) {
    passedRules.push("Average volume");
  } else {
    failedRules.push("Average volume below minimum");
  }

  if (candidate.liquidity.dollarVolume >= settings.minimumDollarVolume) {
    passedRules.push("Dollar volume");
  } else {
    failedRules.push("Dollar volume below minimum");
  }

  if (candidate.liquidity.spreadPct <= settings.maximumSpreadPct) {
    passedRules.push("Spread");
  } else {
    failedRules.push("Spread too wide");
  }

  if (candidate.liquidity.slippageEstimatePct <= settings.maximumSlippagePct) {
    passedRules.push("Slippage");
  } else {
    failedRules.push("Slippage estimate too high");
  }

  if (candidate.currentPriceUsd >= settings.minimumPriceThreshold) {
    passedRules.push("Price threshold");
  } else {
    failedRules.push("Price below minimum threshold");
  }

  if (settings.excludeErraticLowLiquidity && candidate.liquidity.isErraticLowLiquidity) {
    failedRules.push("Erratic low-liquidity profile");
  } else {
    passedRules.push("Erratic profile check");
  }

  const penalty = failedRules.length * 18;
  const score = Math.max(0, Math.min(100, 100 - penalty));

  return {
    passed: failedRules.length === 0,
    passedRules,
    failedRules,
    score,
    explanation:
      failedRules.length === 0
        ? "Candidate passed the small-account tradability checks."
        : `Excluded or downgraded due to ${failedRules.join(", ").toLowerCase()}.`
  };
}
