import type {
  BenchmarkSnapshot,
  BudgetHistoryRecord,
  BudgetSettings,
  CompletedTrade,
  JournalEntry,
  MacroEvent,
  PaperTradingState,
  Position,
  ReplayScenario,
  StockSuggestion,
  SuggestionHistoryRecord,
  UpcomingEarningsEvent
} from "@/lib/domain/types";

export const DEFAULT_BUDGET_SETTINGS: BudgetSettings = {
  currentBudgetEur: 100,
  fractionalSharesEnabled: false,
  riskPerTradePct: 1,
  minimumRewardRiskRatio: 2,
  minimumAverageVolume: 2_000_000,
  minimumDollarVolume: 50_000_000,
  maximumSpreadPct: 0.6,
  maximumSlippagePct: 0.35,
  minimumCandidateScore: 60,
  minimumPriceThreshold: 5,
  excludeErraticLowLiquidity: true,
  showWeakSetups: false,
  preferredBenchmark: "SPY",
  allowOvernightHolding: false,
  allowEventDrivenSetups: false,
  allowEarningsExposure: false,
  earningsBlackoutHours: 48,
  macroEventBlackoutHours: 24,
  maxSimultaneousPositions: 3,
  maxCapitalAllocationPerTradePct: 40,
  minimumCashBufferEur: 15,
  maxSameSectorExposure: 2,
  maxCorrelationThreshold: 0.8,
  enableSimulationMode: true,
  enableReplayMode: true,
  showFilteredCandidates: true,
  lastUpdatedAt: "2026-03-29T08:45:00.000Z"
};

export const SEEDED_BENCHMARKS: Record<"SPY" | "QQQ", BenchmarkSnapshot> = {
  SPY: {
    symbol: "SPY",
    currentPriceUsd: 518.42,
    trendDirection: 71,
    recentVolatility: 46,
    gapBehavior: 62,
    momentumAlignment: 68,
    intradayChangePct: 0.84
  },
  QQQ: {
    symbol: "QQQ",
    currentPriceUsd: 444.35,
    trendDirection: 74,
    recentVolatility: 43,
    gapBehavior: 65,
    momentumAlignment: 72,
    intradayChangePct: 1.04
  }
};

export const SEEDED_MACRO_EVENTS: MacroEvent[] = [
  {
    id: "macro-cpi",
    title: "US CPI Release",
    type: "CPI",
    scheduledAt: "2026-03-31T12:30:00.000Z",
    severity: "high"
  },
  {
    id: "macro-fomc",
    title: "FOMC Minutes",
    type: "FOMC",
    scheduledAt: "2026-04-01T18:00:00.000Z",
    severity: "high"
  },
  {
    id: "macro-nfp",
    title: "Nonfarm Payrolls",
    type: "NFP",
    scheduledAt: "2026-04-03T12:30:00.000Z",
    severity: "high"
  }
];

export const SEEDED_EARNINGS_EVENTS: UpcomingEarningsEvent[] = [
  {
    ticker: "AMD",
    scheduledAt: "2026-03-31T20:05:00.000Z",
    timing: "after-close"
  },
  {
    ticker: "PLTR",
    scheduledAt: "2026-04-02T11:00:00.000Z",
    timing: "before-open"
  },
  {
    ticker: "IONQ",
    scheduledAt: "2026-03-30T20:05:00.000Z",
    timing: "after-close"
  }
];

export const SEEDED_SUGGESTIONS: StockSuggestion[] = [
  {
    id: "sug-nvda",
    ticker: "NVDA",
    companyName: "NVIDIA Corporation",
    sector: "Semiconductors",
    currentPriceUsd: 121.4,
    holdingDuration: "24h",
    setupExplanation: "Tight flag after trend continuation with active buyers holding above VWAP.",
    tradeCategory: "standard-technical",
    correlations: { AMD: 0.82, QQQ: 0.88 },
    liquidity: {
      averageDailyVolume: 44_000_000,
      dollarVolume: 5_341_600_000,
      spreadPct: 0.08,
      slippageEstimatePct: 0.05,
      isErraticLowLiquidity: false
    },
    technicals: {
      shortTermMomentum: 87,
      relativeStrength: 85,
      trendQuality: 82,
      volumeConfirmation: 78,
      volatilityQuality: 74,
      structureQuality: 81,
      atr14: 3.2,
      recentSupport: 118.4,
      recentResistance: 127.8,
      priorDayHigh: 121.9,
      openingRangeHigh: 121.65,
      vwap: 120.95,
      confirmationLevel: 121.55,
      rangeExtensionPct: 22
    }
  },
  {
    id: "sug-amd",
    ticker: "AMD",
    companyName: "Advanced Micro Devices",
    sector: "Semiconductors",
    currentPriceUsd: 167.1,
    holdingDuration: "48h",
    setupExplanation: "Relative-strength leader pulling back into short-term support after reclaiming the trend line.",
    tradeCategory: "standard-technical",
    correlations: { NVDA: 0.82, QQQ: 0.86 },
    liquidity: {
      averageDailyVolume: 39_000_000,
      dollarVolume: 6_516_900_000,
      spreadPct: 0.11,
      slippageEstimatePct: 0.08,
      isErraticLowLiquidity: false
    },
    technicals: {
      shortTermMomentum: 81,
      relativeStrength: 88,
      trendQuality: 79,
      volumeConfirmation: 74,
      volatilityQuality: 69,
      structureQuality: 77,
      atr14: 4.4,
      recentSupport: 164.7,
      recentResistance: 174.9,
      priorDayHigh: 168.1,
      openingRangeHigh: 167.75,
      vwap: 166.8,
      confirmationLevel: 167.45,
      rangeExtensionPct: 18
    }
  },
  {
    id: "sug-pltr",
    ticker: "PLTR",
    companyName: "Palantir Technologies",
    sector: "Software",
    currentPriceUsd: 28.7,
    holdingDuration: "24h",
    setupExplanation: "Breakout retest above prior resistance with manageable range extension for a small account.",
    tradeCategory: "standard-technical",
    correlations: { HOOD: 0.54, QQQ: 0.58 },
    liquidity: {
      averageDailyVolume: 58_000_000,
      dollarVolume: 1_664_600_000,
      spreadPct: 0.13,
      slippageEstimatePct: 0.09,
      isErraticLowLiquidity: false
    },
    technicals: {
      shortTermMomentum: 75,
      relativeStrength: 73,
      trendQuality: 71,
      volumeConfirmation: 80,
      volatilityQuality: 70,
      structureQuality: 76,
      atr14: 1.08,
      recentSupport: 27.9,
      recentResistance: 30.2,
      priorDayHigh: 28.82,
      openingRangeHigh: 28.76,
      vwap: 28.52,
      confirmationLevel: 28.88,
      rangeExtensionPct: 27
    }
  },
  {
    id: "sug-sofi",
    ticker: "SOFI",
    companyName: "SoFi Technologies",
    sector: "Financials",
    currentPriceUsd: 8.92,
    holdingDuration: "48h",
    setupExplanation: "Constructive bounce from support with improving volume, but lower quality than the leaders.",
    tradeCategory: "standard-technical",
    correlations: { HOOD: 0.68, SPY: 0.47 },
    liquidity: {
      averageDailyVolume: 31_000_000,
      dollarVolume: 276_520_000,
      spreadPct: 0.21,
      slippageEstimatePct: 0.16,
      isErraticLowLiquidity: false
    },
    technicals: {
      shortTermMomentum: 63,
      relativeStrength: 58,
      trendQuality: 59,
      volumeConfirmation: 66,
      volatilityQuality: 62,
      structureQuality: 61,
      atr14: 0.34,
      recentSupport: 8.66,
      recentResistance: 9.36,
      priorDayHigh: 8.96,
      openingRangeHigh: 8.93,
      vwap: 8.84,
      confirmationLevel: 8.98,
      rangeExtensionPct: 31
    }
  },
  {
    id: "sug-rklb",
    ticker: "RKLB",
    companyName: "Rocket Lab USA",
    sector: "Aerospace",
    currentPriceUsd: 4.88,
    holdingDuration: "48h",
    setupExplanation: "Speculative bounce candidate, but below ideal price and tradability thresholds for this account.",
    tradeCategory: "event-driven",
    correlations: { IONQ: 0.55, SPY: 0.28 },
    liquidity: {
      averageDailyVolume: 8_400_000,
      dollarVolume: 40_992_000,
      spreadPct: 0.71,
      slippageEstimatePct: 0.42,
      isErraticLowLiquidity: true
    },
    technicals: {
      shortTermMomentum: 68,
      relativeStrength: 61,
      trendQuality: 55,
      volumeConfirmation: 57,
      volatilityQuality: 45,
      structureQuality: 52,
      atr14: 0.29,
      recentSupport: 4.61,
      recentResistance: 5.22,
      priorDayHigh: 4.94,
      openingRangeHigh: 4.9,
      vwap: 4.84,
      confirmationLevel: 4.97,
      rangeExtensionPct: 42
    }
  },
  {
    id: "sug-ionq",
    ticker: "IONQ",
    companyName: "IonQ",
    sector: "Quantum",
    currentPriceUsd: 10.7,
    holdingDuration: "24h",
    setupExplanation: "Fast-moving name with decent momentum, but wider spread and choppier structure.",
    tradeCategory: "event-driven",
    correlations: { RKLB: 0.55, QQQ: 0.49 },
    liquidity: {
      averageDailyVolume: 12_000_000,
      dollarVolume: 128_400_000,
      spreadPct: 0.64,
      slippageEstimatePct: 0.38,
      isErraticLowLiquidity: true
    },
    technicals: {
      shortTermMomentum: 71,
      relativeStrength: 67,
      trendQuality: 60,
      volumeConfirmation: 68,
      volatilityQuality: 49,
      structureQuality: 57,
      atr14: 0.74,
      recentSupport: 10.12,
      recentResistance: 11.48,
      priorDayHigh: 10.83,
      openingRangeHigh: 10.79,
      vwap: 10.62,
      confirmationLevel: 10.88,
      rangeExtensionPct: 39
    }
  }
];

export const SEEDED_POSITIONS: Position[] = [
  {
    id: "pos-pltr",
    ticker: "PLTR",
    companyName: "Palantir Technologies",
    sector: "Software",
    entryPriceUsd: 27.95,
    currentPriceUsd: 29.12,
    quantity: 2,
    openedAt: "2026-03-28T13:35:00.000Z",
    targetPriceUsd: 29.4,
    stopLossPriceUsd: 27.1
  },
  {
    id: "pos-hood",
    ticker: "HOOD",
    companyName: "Robinhood Markets",
    sector: "Financials",
    entryPriceUsd: 19.8,
    currentPriceUsd: 19.22,
    quantity: 1,
    openedAt: "2026-03-27T18:10:00.000Z",
    targetPriceUsd: 20.7,
    stopLossPriceUsd: 18.9
  }
];

export const SEEDED_SUGGESTION_HISTORY: SuggestionHistoryRecord[] = [
  {
    id: "hist-sug-1",
    recordedAt: "2026-03-28T11:00:00.000Z",
    ticker: "AAPL",
    companyName: "Apple",
    outcome: "watchlist",
    note: "Stayed below entry trigger during the session."
  },
  {
    id: "hist-sug-2",
    recordedAt: "2026-03-27T11:00:00.000Z",
    ticker: "TSM",
    companyName: "Taiwan Semiconductor Manufacturing",
    outcome: "entered",
    note: "Entry triggered on opening dip and stabilized intraday."
  },
  {
    id: "hist-sug-3",
    recordedAt: "2026-03-26T11:00:00.000Z",
    ticker: "AFRM",
    companyName: "Affirm Holdings",
    outcome: "expired",
    note: "Setup lost structure before the afternoon session."
  }
];

export const SEEDED_COMPLETED_TRADES: CompletedTrade[] = [
  {
    id: "trade-1",
    ticker: "SOFI",
    companyName: "SoFi Technologies",
    openedAt: "2026-03-24T14:10:00.000Z",
    closedAt: "2026-03-25T15:25:00.000Z",
    entryPriceUsd: 8.42,
    exitPriceUsd: 8.86,
    quantity: 5,
    resultPct: 5.23
  },
  {
    id: "trade-2",
    ticker: "AMD",
    companyName: "Advanced Micro Devices",
    openedAt: "2026-03-22T15:40:00.000Z",
    closedAt: "2026-03-24T14:55:00.000Z",
    entryPriceUsd: 162.6,
    exitPriceUsd: 159.4,
    quantity: 1,
    resultPct: -1.97
  }
];

export const SEEDED_BUDGET_CHANGES: BudgetHistoryRecord[] = [
  {
    id: "budget-1",
    changedAt: "2026-03-22T09:00:00.000Z",
    previousBudgetEur: 80,
    newBudgetEur: 100,
    reason: "Added cash to test two-position rotation."
  }
];

export const SEEDED_JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: "journal-1",
    source: "suggested",
    tradeStatus: "closed",
    ticker: "SOFI",
    companyName: "SoFi Technologies",
    sector: "Financials",
    dateIdentified: "2026-03-24T13:50:00.000Z",
    setupType: "standard-technical",
    entryStyle: "pullback-to-support",
    marketRegimeAtEntry: "bullish",
    confidenceScore: 76,
    qualityTier: "B",
    thesisAtEntry: "Bounce from short-term support with improving volume.",
    entryTrigger: "Buy near short-term support after a hold",
    entryPriceUsd: 8.42,
    stopLossUsd: 8.18,
    targetUsd: 8.9,
    positionSize: 5,
    estimatedAccountRiskEur: 1.11,
    eventRiskCategory: "safe",
    actualExitPriceUsd: 8.86,
    exitDateTime: "2026-03-25T15:25:00.000Z",
    exitReason: "Partial Take Profit",
    realizedPnLUsd: 2.2,
    realizedRewardRisk: 1.83,
    holdDurationHours: 25,
    mfePct: 5.5,
    maePct: -1.8,
    estimatedSlippagePct: 0.08,
    reviewNotes: "Worked best after waiting for the support hold."
  },
  {
    id: "journal-2",
    source: "paper",
    tradeStatus: "closed",
    ticker: "AMD",
    companyName: "Advanced Micro Devices",
    sector: "Semiconductors",
    dateIdentified: "2026-03-22T15:10:00.000Z",
    setupType: "standard-technical",
    entryStyle: "pullback-to-support",
    marketRegimeAtEntry: "bullish",
    confidenceScore: 81,
    qualityTier: "A",
    thesisAtEntry: "Relative-strength pullback into support during a bullish tape.",
    entryTrigger: "Buy near short-term support after a hold",
    entryPriceUsd: 162.6,
    stopLossUsd: 159.8,
    targetUsd: 168.2,
    positionSize: 1,
    estimatedAccountRiskEur: 2.59,
    eventRiskCategory: "caution",
    actualExitPriceUsd: 159.4,
    exitDateTime: "2026-03-24T14:55:00.000Z",
    exitReason: "Exit Due to Thesis Break",
    realizedPnLUsd: -3.2,
    realizedRewardRisk: -1.14,
    holdDurationHours: 47,
    mfePct: 1.7,
    maePct: -2.1,
    estimatedSlippagePct: 0.11,
    reviewNotes: "Lost trend quality before the target could develop."
  }
];

export const DEFAULT_PAPER_TRADING_STATE: PaperTradingState = {
  mode: "mock",
  providerLabel: "Local mock paper engine",
  startingBalanceEur: 100,
  cashBalanceEur: 100,
  equityUsd: 108,
  buyingPowerUsd: 108,
  fractionalSupported: true,
  openPositions: [],
  orders: [],
  closedTradeIds: [],
  lastAdvancedAt: "2026-03-29T08:45:00.000Z"
};

export const SEEDED_REPLAY_SCENARIOS: ReplayScenario[] = [
  {
    id: "replay-1",
    date: "2026-03-20",
    benchmark: SEEDED_BENCHMARKS.SPY,
    macroEvents: [],
    candidates: SEEDED_SUGGESTIONS.slice(0, 4)
  },
  {
    id: "replay-2",
    date: "2026-03-24",
    benchmark: { ...SEEDED_BENCHMARKS.SPY, trendDirection: 64, momentumAlignment: 61 },
    macroEvents: [SEEDED_MACRO_EVENTS[0]],
    candidates: SEEDED_SUGGESTIONS.slice(1, 5)
  },
  {
    id: "replay-3",
    date: "2026-03-27",
    benchmark: { ...SEEDED_BENCHMARKS.QQQ, trendDirection: 58, recentVolatility: 55 },
    macroEvents: [SEEDED_MACRO_EVENTS[1]],
    candidates: SEEDED_SUGGESTIONS.slice(2, 6)
  }
];
