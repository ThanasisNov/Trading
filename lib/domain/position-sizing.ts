import type { BudgetSettings, RiskPositionSizing } from "@/lib/domain/types";

const EUR_TO_USD = 1.08;
const USD_TO_EUR = 1 / EUR_TO_USD;

export function convertBudgetToUsd(budgetEur: number): number {
  return Number((budgetEur * EUR_TO_USD).toFixed(2));
}

export function convertUsdToEur(amountUsd: number): number {
  return Number((amountUsd * USD_TO_EUR).toFixed(2));
}

function normalizeShares(rawShares: number, fractionalEnabled: boolean) {
  if (fractionalEnabled) {
    return Number(Math.max(0, rawShares).toFixed(3));
  }
  return Math.max(0, Math.floor(rawShares));
}

export function calculateRiskPositionSizing(
  entryPriceUsd: number,
  stopDistanceUsd: number,
  settings: BudgetSettings
): RiskPositionSizing {
  const budgetUsd = convertBudgetToUsd(settings.currentBudgetEur);
  const maxRiskEur = Number(((settings.currentBudgetEur * settings.riskPerTradePct) / 100).toFixed(2));
  const maxRiskUsd = Number((maxRiskEur * EUR_TO_USD).toFixed(2));
  const riskBasedRaw = stopDistanceUsd > 0 ? maxRiskUsd / stopDistanceUsd : 0;
  const cashCappedRaw = entryPriceUsd > 0 ? budgetUsd / entryPriceUsd : 0;
  const riskBasedSize = normalizeShares(riskBasedRaw, settings.fractionalSharesEnabled);
  const cashCappedSize = normalizeShares(cashCappedRaw, settings.fractionalSharesEnabled);
  const finalAllowedSize = normalizeShares(
    Math.min(riskBasedSize, cashCappedSize),
    settings.fractionalSharesEnabled
  );
  const estimatedCapitalRequiredUsd = Number((finalAllowedSize * entryPriceUsd).toFixed(2));
  const estimatedUnusedCashUsd = Number((budgetUsd - estimatedCapitalRequiredUsd).toFixed(2));
  const estimatedRiskUsd = Number((finalAllowedSize * stopDistanceUsd).toFixed(2));

  return {
    riskBasedSize,
    cashCappedSize,
    finalAllowedSize,
    estimatedCapitalRequiredUsd,
    estimatedUnusedCashUsd,
    maxRiskEur,
    maxRiskUsd,
    estimatedRiskUsd
  };
}
