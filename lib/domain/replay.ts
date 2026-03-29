import { getReplayScenarios, saveReplaySummary } from "@/lib/data/replay-service";
import { buildRankedIdeas } from "@/lib/domain/intelligence";
import type { BudgetSettings, ReplaySummary, ReplayTradeResult } from "@/lib/domain/types";

export async function runReplay(settings: BudgetSettings): Promise<ReplaySummary> {
  const scenarios = await getReplayScenarios();
  const results: ReplayTradeResult[] = [];
  let equity = 0;
  let peak = 0;
  let drawdown = 0;

  for (const scenario of scenarios) {
    const { suggestions, filteredOutCandidates } = buildRankedIdeas({
      candidates: scenario.candidates,
      benchmarkSnapshot: scenario.benchmark,
      settings,
      earningsEvents: [],
      macroEvents: scenario.macroEvents,
      positions: [],
      now: new Date(`${scenario.date}T14:30:00.000Z`)
    });

    if (suggestions.length === 0) {
      results.push({
        ticker: filteredOutCandidates[0]?.ticker ?? "N/A",
        resultPct: 0,
        rewardRisk: 0,
        exitReason: "Skipped",
        skipped: true,
        skipReason: filteredOutCandidates[0]?.rejectionReasons[0] ?? "No trade passed filters"
      });
      continue;
    }

    const top = suggestions[0];
    const eventPenalty = top.eventRisk.category === "caution" ? 0.8 : top.eventRisk.category === "blocked" ? 1.8 : 0;
    const resultPct = Number((((top.confidence.confidenceScore - 65) / 10) - eventPenalty).toFixed(2));
    const rewardRisk = Number((resultPct / 2.2).toFixed(2));
    const exitReason = resultPct >= 0 ? "Sell" : "Exit Due to Thesis Break";

    results.push({
      ticker: top.ticker,
      resultPct,
      rewardRisk,
      exitReason,
      skipped: false
    });

    equity += resultPct;
    peak = Math.max(peak, equity);
    drawdown = Math.min(drawdown, equity - peak);
  }

  const executed = results.filter((result) => !result.skipped);
  const summary: ReplaySummary = {
    ranAt: new Date().toISOString(),
    tradesTaken: executed.length,
    tradesSkipped: results.length - executed.length,
    winRate:
      executed.length === 0
        ? 0
        : Number(((executed.filter((result) => result.resultPct > 0).length / executed.length) * 100).toFixed(1)),
    expectancy:
      executed.length === 0
        ? 0
        : Number((executed.reduce((sum, result) => sum + result.resultPct, 0) / executed.length).toFixed(2)),
    averageRewardRisk:
      executed.length === 0
        ? 0
        : Number((executed.reduce((sum, result) => sum + result.rewardRisk, 0) / executed.length).toFixed(2)),
    maxDrawdown: Number(Math.abs(drawdown).toFixed(2)),
    totalPnLUsd: Number(executed.reduce((sum, result) => sum + result.resultPct, 0).toFixed(2)),
    results
  };

  await saveReplaySummary(summary);
  return summary;
}
