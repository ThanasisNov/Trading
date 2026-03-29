import type { BudgetSettings, EntryPlan, StockSuggestion, TradePlan } from "@/lib/domain/types";

export function buildTradePlan(
  candidate: StockSuggestion,
  entryPlan: EntryPlan,
  settings: BudgetSettings
): TradePlan {
  const atrStop = entryPlan.triggerPriceUsd - candidate.technicals.atr14 * 0.9;
  const structureStop = candidate.technicals.recentSupport - candidate.technicals.atr14 * 0.2;
  const stopLossPriceUsd = Number(Math.max(0.01, Math.min(atrStop, structureStop)).toFixed(2));
  const stopDistanceUsd = Number((entryPlan.triggerPriceUsd - stopLossPriceUsd).toFixed(2));

  const projectedTarget = entryPlan.triggerPriceUsd + stopDistanceUsd * settings.minimumRewardRiskRatio;
  const resistanceTarget = candidate.technicals.recentResistance - candidate.technicals.atr14 * 0.1;
  const targetPriceUsd = Number(Math.max(projectedTarget, resistanceTarget).toFixed(2));
  const targetDistanceUsd = Number((targetPriceUsd - entryPlan.triggerPriceUsd).toFixed(2));
  const rewardRiskRatio = Number((targetDistanceUsd / Math.max(stopDistanceUsd, 0.01)).toFixed(2));
  const meetsMinimumRewardRisk = rewardRiskRatio >= settings.minimumRewardRiskRatio;

  return {
    stopLossPriceUsd,
    targetPriceUsd,
    stopDistanceUsd,
    targetDistanceUsd,
    rewardRiskRatio,
    meetsMinimumRewardRisk,
    explanation: meetsMinimumRewardRisk
      ? "Stop uses ATR and nearby structure; target is based on resistance and minimum reward-to-risk."
      : "Reward-to-risk does not meet the configured threshold."
  };
}
