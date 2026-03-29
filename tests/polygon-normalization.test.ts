import test from "node:test";
import assert from "node:assert/strict";

import { normalizePolygonCandidate } from "../lib/providers/polygon-normalizers.ts";

test("normalizePolygonCandidate returns a usable internal candidate", () => {
  const candidate = normalizePolygonCandidate({
    ticker: "NVDA",
    currentPriceUsd: 120,
    previousClose: 116,
    todayVolume: 50_000_000,
    avgVolume: 40_000_000,
    high: 121,
    low: 117,
    priorDayHigh: 118,
    priorDayLow: 114,
    benchmarkFiveDayReturnPct: 1.2
  });

  assert.equal(candidate.ticker, "NVDA");
  assert.ok(candidate.liquidity.averageDailyVolume > 0);
  assert.ok(candidate.technicals.atr14 > 0);
  assert.ok(candidate.technicals.shortTermMomentum >= 0);
});
