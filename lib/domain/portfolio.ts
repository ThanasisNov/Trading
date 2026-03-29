import { convertUsdToEur } from "@/lib/domain/position-sizing";
import type {
  BudgetSettings,
  EnrichedPosition,
  PortfolioConstraintAssessment,
  PortfolioSummary,
  RankedTradeIdea,
  StockSuggestion
} from "@/lib/domain/types";

function getSectorExposure(positions: Array<{ sector: string }>) {
  const counts = new Map<string, number>();
  for (const position of positions) {
    counts.set(position.sector, (counts.get(position.sector) ?? 0) + 1);
  }
  return [...counts.entries()].map(([sector, count]) => ({ sector, count }));
}

export function getPortfolioSummary(
  positions: EnrichedPosition[],
  settings: BudgetSettings
): PortfolioSummary {
  const warnings: string[] = [];
  const sectorExposure = getSectorExposure(positions);

  if (positions.length >= settings.maxSimultaneousPositions) {
    warnings.push("Maximum simultaneous positions already reached.");
  }

  for (const item of sectorExposure) {
    if (item.count >= settings.maxSameSectorExposure) {
      warnings.push(`Sector concentration is high in ${item.sector}.`);
    }
  }

  return {
    openPositionsCount: positions.length,
    maxAllowedPositions: settings.maxSimultaneousPositions,
    warnings,
    sectorExposure
  };
}

export function evaluatePortfolioConstraints(input: {
  candidate: StockSuggestion;
  idea: Pick<RankedTradeIdea, "sector" | "sizing">;
  settings: BudgetSettings;
  positions: EnrichedPosition[];
}): PortfolioConstraintAssessment {
  const warnings: string[] = [];
  const blockingReasons: string[] = [];
  const sameSectorOpenPositions = input.positions.filter(
    (position) => position.sector === input.candidate.sector
  ).length;
  const correlatedTickers = input.positions
    .filter(
      (position) =>
        (input.candidate.correlations[position.ticker] ?? 0) >= input.settings.maxCorrelationThreshold
    )
    .map((position) => position.ticker);

  if (input.positions.length >= input.settings.maxSimultaneousPositions) {
    blockingReasons.push("Too many open positions");
  }

  const projectedTradeEur = convertUsdToEur(input.idea.sizing.estimatedCapitalRequiredUsd);
  const maxTradeEur =
    (input.settings.currentBudgetEur * input.settings.maxCapitalAllocationPerTradePct) / 100;
  if (projectedTradeEur > maxTradeEur) {
    blockingReasons.push("Capital allocation per trade exceeds limit");
  }

  const projectedCashBufferEur = Number(
    (input.settings.currentBudgetEur - projectedTradeEur).toFixed(2)
  );
  if (projectedCashBufferEur < input.settings.minimumCashBufferEur) {
    blockingReasons.push("Insufficient remaining cash buffer");
  }

  if (sameSectorOpenPositions >= input.settings.maxSameSectorExposure) {
    blockingReasons.push("Too much sector concentration");
  }

  if (correlatedTickers.length > 0) {
    blockingReasons.push("High correlation with current positions");
  }

  if (sameSectorOpenPositions === input.settings.maxSameSectorExposure - 1) {
    warnings.push("This trade would push sector concentration near the limit.");
  }

  return {
    passed: blockingReasons.length === 0,
    explanation:
      blockingReasons.length === 0
        ? "No portfolio-level conflict detected."
        : `Blocked or downgraded by ${blockingReasons.join(", ").toLowerCase()}.`,
    warnings,
    blockingReasons,
    projectedCashBufferEur,
    correlatedTickers,
    sameSectorOpenPositions
  };
}
