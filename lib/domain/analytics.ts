import type {
  AnalyticsData,
  AnalyticsBreakdownItem,
  AnalyticsKpi,
  EventRiskCategory,
  JournalEntry
} from "@/lib/domain/types";

function percent(numerator: number, denominator: number) {
  if (denominator === 0) return 0;
  return Number(((numerator / denominator) * 100).toFixed(1));
}

function average(values: number[]) {
  if (values.length === 0) return 0;
  return Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(2));
}

function makeBreakdown(items: Map<string, number>, suffix = "%"): AnalyticsBreakdownItem[] {
  return [...items.entries()]
    .map(([label, value]) => ({ label, value, secondaryLabel: `${value}${suffix}` }))
    .sort((left, right) => right.value - left.value);
}

export function buildAnalyticsData(input: {
  journalEntries: JournalEntry[];
  filteredReasonCounts?: Record<string, number>;
}): AnalyticsData {
  const closed = input.journalEntries.filter((entry) => entry.tradeStatus === "closed");
  const wins = closed.filter((entry) => (entry.realizedPnLUsd ?? 0) > 0);
  const losses = closed.filter((entry) => (entry.realizedPnLUsd ?? 0) <= 0);
  const totalPnL = Number(closed.reduce((sum, entry) => sum + (entry.realizedPnLUsd ?? 0), 0).toFixed(2));
  const avgGain = average(wins.map((entry) => entry.realizedPnLUsd ?? 0));
  const avgLoss = average(losses.map((entry) => Math.abs(entry.realizedPnLUsd ?? 0)));
  const expectancy = Number(
    (((percent(wins.length, closed.length) / 100) * avgGain) -
      ((percent(losses.length, closed.length) / 100) * avgLoss)).toFixed(2)
  );
  const avgRR = average(closed.map((entry) => entry.realizedRewardRisk ?? 0));
  const avgHold = average(closed.map((entry) => entry.holdDurationHours ?? 0));
  const avgSlippage = average(closed.map((entry) => entry.estimatedSlippagePct ?? 0));
  const mfe = average(closed.map((entry) => entry.mfePct ?? 0));
  const mae = average(closed.map((entry) => entry.maePct ?? 0));

  let running = 0;
  let peak = 0;
  let maxDrawdown = 0;
  for (const entry of closed) {
    running += entry.realizedPnLUsd ?? 0;
    peak = Math.max(peak, running);
    maxDrawdown = Math.min(maxDrawdown, running - peak);
  }

  const kpis: AnalyticsKpi[] = [
    { label: "Total trades", value: String(closed.length) },
    {
      label: "Win rate",
      value: `${percent(wins.length, closed.length)}%`,
      tone: wins.length >= losses.length ? "positive" : "negative"
    },
    { label: "Average gain", value: `$${avgGain.toFixed(2)}`, tone: "positive" },
    { label: "Average loss", value: `$${avgLoss.toFixed(2)}`, tone: "negative" },
    { label: "Expectancy", value: `$${expectancy.toFixed(2)}`, tone: expectancy >= 0 ? "positive" : "negative" },
    { label: "Average reward / risk", value: `${avgRR.toFixed(2)}x` },
    { label: "Average hold", value: `${avgHold.toFixed(1)}h` },
    { label: "Total simulated P/L", value: `$${totalPnL.toFixed(2)}`, tone: totalPnL >= 0 ? "positive" : "negative" },
    { label: "Max drawdown", value: `$${Math.abs(maxDrawdown).toFixed(2)}`, tone: "negative" },
    { label: "Average slippage", value: `${avgSlippage.toFixed(2)}%` },
    { label: "Average MFE", value: `${mfe.toFixed(2)}%`, tone: "positive" },
    { label: "Average MAE", value: `${mae.toFixed(2)}%`, tone: "negative" }
  ];

  const bySetup = new Map<string, { wins: number; total: number }>();
  const byRegime = new Map<string, { wins: number; total: number }>();
  const byEntryStyle = new Map<string, { wins: number; total: number }>();
  const byEventRisk = new Map<EventRiskCategory, { wins: number; total: number }>();

  for (const entry of closed) {
    const won = (entry.realizedPnLUsd ?? 0) > 0;
    const setup = bySetup.get(entry.setupType) ?? { wins: 0, total: 0 };
    setup.total += 1;
    setup.wins += won ? 1 : 0;
    bySetup.set(entry.setupType, setup);

    const regime = byRegime.get(entry.marketRegimeAtEntry) ?? { wins: 0, total: 0 };
    regime.total += 1;
    regime.wins += won ? 1 : 0;
    byRegime.set(entry.marketRegimeAtEntry, regime);

    const entryStyle = byEntryStyle.get(entry.entryStyle) ?? { wins: 0, total: 0 };
    entryStyle.total += 1;
    entryStyle.wins += won ? 1 : 0;
    byEntryStyle.set(entry.entryStyle, entryStyle);

    const eventKey = byEventRisk.get(entry.eventRiskCategory) ?? { wins: 0, total: 0 };
    eventKey.total += 1;
    eventKey.wins += won ? 1 : 0;
    byEventRisk.set(entry.eventRiskCategory, eventKey);
  }

  const setupWinRates = [...bySetup.entries()].map(([label, stat]) => ({
    label,
    value: percent(stat.wins, stat.total)
  }));

  const filteredReasonCounts = makeBreakdown(new Map(Object.entries(input.filteredReasonCounts ?? {})), "");

  return {
    kpis,
    bestSetupTypes: [...setupWinRates].sort((a, b) => b.value - a.value).slice(0, 5),
    worstSetupTypes: [...setupWinRates].sort((a, b) => a.value - b.value).slice(0, 5),
    winRateByRegime: [...byRegime.entries()].map(([label, stat]) => ({
      label,
      value: percent(stat.wins, stat.total),
      secondaryLabel: `${stat.total} trades`
    })),
    winRateByEntryStyle: [...byEntryStyle.entries()].map(([label, stat]) => ({
      label,
      value: percent(stat.wins, stat.total),
      secondaryLabel: `${stat.total} trades`
    })),
    filteredReasonCounts,
    eventRiskPerformance: [...byEventRisk.entries()].map(([label, stat]) => ({
      label,
      value: percent(stat.wins, stat.total),
      secondaryLabel: `${stat.total} trades`
    }))
  };
}
