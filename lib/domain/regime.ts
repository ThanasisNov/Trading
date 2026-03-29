import type { BenchmarkSnapshot, BenchmarkSymbol, MarketRegime, MarketRegimeAnalysis } from "@/lib/domain/types";

function normalizeVolatility(volatility: number) {
  return Math.max(0, 100 - volatility);
}

export function analyzeMarketRegime(snapshot: BenchmarkSnapshot): MarketRegimeAnalysis {
  const signals = [
    {
      label: "Trend",
      value: snapshot.trendDirection,
      explanation:
        snapshot.trendDirection >= 65
          ? "Short-term trend is rising."
          : snapshot.trendDirection <= 40
            ? "Short-term trend is weakening."
            : "Trend direction is mixed."
    },
    {
      label: "Volatility",
      value: normalizeVolatility(snapshot.recentVolatility),
      explanation:
        snapshot.recentVolatility <= 45
          ? "Recent volatility is contained."
          : "Recent volatility is elevated and less stable."
    },
    {
      label: "Gap behavior",
      value: snapshot.gapBehavior,
      explanation:
        snapshot.gapBehavior >= 60
          ? "Gap behavior has been constructive."
          : "Recent gaps have been less supportive."
    },
    {
      label: "Momentum alignment",
      value: snapshot.momentumAlignment,
      explanation:
        snapshot.momentumAlignment >= 65
          ? "Momentum is aligned with the benchmark."
          : "Momentum alignment is only partial."
    }
  ];

  const score = Math.round(
    snapshot.trendDirection * 0.34 +
      normalizeVolatility(snapshot.recentVolatility) * 0.18 +
      snapshot.gapBehavior * 0.2 +
      snapshot.momentumAlignment * 0.28
  );

  let regime: MarketRegime = "neutral";
  if (score >= 67) regime = "bullish";
  if (score <= 45) regime = "bearish";

  const explanation =
    regime === "bullish"
      ? `${snapshot.symbol} is trending constructively with controlled volatility and aligned momentum.`
      : regime === "bearish"
        ? `${snapshot.symbol} is unstable enough to suppress weaker long setups.`
        : `${snapshot.symbol} is mixed, so only clearer long setups should pass.`;

  return {
    benchmark: snapshot.symbol,
    regime,
    score,
    explanation,
    signals
  };
}

export function getRegimeAlignmentLabel(regime: MarketRegime, candidateRelativeStrength: number) {
  if (regime === "bullish" && candidateRelativeStrength >= 60) return "aligned";
  if (regime === "bearish" && candidateRelativeStrength < 55) return "misaligned";
  return "mixed";
}

export function getBenchmarkSymbol(preferredBenchmark: BenchmarkSymbol): BenchmarkSymbol {
  return preferredBenchmark;
}
