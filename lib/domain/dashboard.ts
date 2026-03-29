import { getUpcomingEarningsEvents, getUpcomingMacroEvents } from "@/lib/data/event-service";
import { getHistory } from "@/lib/data/history-service";
import { getPaperTradingState } from "@/lib/data/paper-service";
import { getOpenPositions } from "@/lib/data/position-service";
import { getRefreshSeed, getSettings } from "@/lib/data/settings-service";
import { getBenchmarkSnapshot, getDailySuggestions } from "@/lib/data/suggestion-service";
import { getExitRecommendation } from "@/lib/domain/exit";
import { buildRankedIdeas } from "@/lib/domain/intelligence";
import { getMarketStatusInfo } from "@/lib/domain/market";
import { getHoldingDurationLabel, getUnrealizedGainLossPct } from "@/lib/domain/trading";
import { getProviderStatusSummary } from "@/lib/providers/factory";
import type { DashboardData } from "@/lib/domain/types";

export async function getDashboardData(now: Date = new Date()): Promise<DashboardData> {
  const [settings, refreshSeed, positions, history, macroEvents, earningsEvents, paperState] =
    await Promise.all([
      getSettings(),
      getRefreshSeed(),
      getOpenPositions(),
      getHistory(),
      getUpcomingMacroEvents(),
      getUpcomingEarningsEvents(),
      getPaperTradingState()
    ]);
  const providerStatus = await getProviderStatusSummary();

  const [candidates, benchmarkSnapshot] = await Promise.all([
    getDailySuggestions(refreshSeed),
    getBenchmarkSnapshot(settings.preferredBenchmark, refreshSeed)
  ]);

  const enrichedPositions = positions.map((position) => ({
    ...position,
    unrealizedGainLossPct: getUnrealizedGainLossPct(position),
    holdingDurationLabel: getHoldingDurationLabel(position.openedAt, now)
  }));

  const { regime, suggestions, filteredOutCandidates, portfolioSummary } = buildRankedIdeas({
    candidates,
    benchmarkSnapshot,
    settings,
    earningsEvents,
    macroEvents,
    positions: enrichedPositions,
    now
  });

  return {
    budgetSettings: settings,
    providerStatus,
    marketStatus: getMarketStatusInfo(now),
    marketRegime: regime,
    portfolioSummary,
    suggestions,
    filteredOutCandidates: settings.showFilteredCandidates ? filteredOutCandidates : [],
    positions: enrichedPositions,
    exitRecommendations: positions.map((position) => getExitRecommendation(position, now)),
    history,
    paperTrading: {
      enabled: settings.enableSimulationMode,
      mode: paperState.mode,
      providerLabel: paperState.providerLabel,
      cashBalanceEur: paperState.cashBalanceEur,
      equityUsd: paperState.equityUsd,
      buyingPowerUsd: paperState.buyingPowerUsd,
      openPositionsCount: paperState.openPositions.length
    },
    disclaimer:
      "Educational decision-support only. This dashboard uses simulated data, does not execute trades, and is not financial advice."
  };
}
