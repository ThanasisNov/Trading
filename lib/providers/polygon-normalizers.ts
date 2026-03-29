import type {
  CandidateLiquidityMetrics,
  CandidateTechnicalMetrics,
  StockSuggestion
} from "../domain/types";

const TICKER_METADATA: Record<
  string,
  Pick<StockSuggestion, "companyName" | "sector" | "holdingDuration" | "setupExplanation" | "tradeCategory" | "correlations">
> = {
  NVDA: {
    companyName: "NVIDIA Corporation",
    sector: "Semiconductors",
    holdingDuration: "24h",
    setupExplanation: "Polygon-derived momentum continuation candidate.",
    tradeCategory: "standard-technical",
    correlations: { AMD: 0.82, QQQ: 0.88 }
  },
  AMD: {
    companyName: "Advanced Micro Devices",
    sector: "Semiconductors",
    holdingDuration: "48h",
    setupExplanation: "Polygon-derived pullback candidate in a high-liquidity semiconductor name.",
    tradeCategory: "standard-technical",
    correlations: { NVDA: 0.82, QQQ: 0.86 }
  },
  PLTR: {
    companyName: "Palantir Technologies",
    sector: "Software",
    holdingDuration: "24h",
    setupExplanation: "Polygon-derived breakout retest candidate.",
    tradeCategory: "standard-technical",
    correlations: { QQQ: 0.58 }
  }
};

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

export function normalizePolygonCandidate(input: {
  ticker: string;
  currentPriceUsd: number;
  previousClose: number;
  todayVolume: number;
  avgVolume: number;
  high: number;
  low: number;
  priorDayHigh: number;
  priorDayLow: number;
  benchmarkFiveDayReturnPct: number;
}): StockSuggestion {
  const metadata = TICKER_METADATA[input.ticker];
  const dailyRange = Math.max(0.01, input.high - input.low);
  const atr = Math.max(0.05, dailyRange * 0.8);
  const oneDayReturnPct = ((input.currentPriceUsd - input.previousClose) / Math.max(0.01, input.previousClose)) * 100;
  const volumeRatio = input.avgVolume > 0 ? input.todayVolume / input.avgVolume : 1;

  const liquidity: CandidateLiquidityMetrics = {
    averageDailyVolume: Math.round(input.avgVolume),
    dollarVolume: Math.round(input.avgVolume * input.currentPriceUsd),
    spreadPct: Number(((dailyRange / input.currentPriceUsd) * 0.12).toFixed(2)),
    slippageEstimatePct: Number(((dailyRange / input.currentPriceUsd) * 0.08).toFixed(2)),
    isErraticLowLiquidity: input.avgVolume < 2_000_000 || input.currentPriceUsd < 5
  };

  const technicals: CandidateTechnicalMetrics = {
    shortTermMomentum: clamp(55 + oneDayReturnPct * 7),
    relativeStrength: clamp(55 + (oneDayReturnPct - input.benchmarkFiveDayReturnPct) * 8),
    trendQuality: clamp(60 + ((input.currentPriceUsd - input.priorDayLow) / Math.max(0.01, dailyRange)) * 25),
    volumeConfirmation: clamp(50 + volumeRatio * 18),
    volatilityQuality: clamp(78 - (dailyRange / input.currentPriceUsd) * 100),
    structureQuality: clamp(68 + ((input.currentPriceUsd - input.priorDayLow) / Math.max(0.01, input.priorDayHigh - input.priorDayLow)) * 18),
    atr14: Number(atr.toFixed(2)),
    recentSupport: Number((input.currentPriceUsd - atr * 0.8).toFixed(2)),
    recentResistance: Number((input.currentPriceUsd + atr * 1.5).toFixed(2)),
    priorDayHigh: Number(input.priorDayHigh.toFixed(2)),
    openingRangeHigh: Number((input.priorDayHigh * 0.998).toFixed(2)),
    vwap: Number(((input.high + input.low + input.currentPriceUsd) / 3).toFixed(2)),
    confirmationLevel: Number((input.currentPriceUsd + atr * 0.2).toFixed(2)),
    rangeExtensionPct: clamp(((input.currentPriceUsd - input.low) / Math.max(0.01, dailyRange)) * 100)
  };

  return {
    id: `poly-${input.ticker.toLowerCase()}`,
    ticker: input.ticker,
    companyName: metadata?.companyName ?? input.ticker,
    sector: metadata?.sector ?? "General",
    currentPriceUsd: Number(input.currentPriceUsd.toFixed(2)),
    holdingDuration: metadata?.holdingDuration ?? "24h",
    setupExplanation:
      metadata?.setupExplanation ??
      "Polygon-derived momentum candidate built from real snapshot and aggregate inputs.",
    tradeCategory: metadata?.tradeCategory ?? "standard-technical",
    liquidity,
    technicals,
    correlations: metadata?.correlations ?? {}
  };
}
