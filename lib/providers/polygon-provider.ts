import { SEEDED_SUGGESTIONS } from "@/lib/data/mock-data";
import type {
  BenchmarkSnapshot,
  ProviderHealthStatus,
  StockSuggestion
} from "@/lib/domain/types";
import { fetchJsonWithCache } from "@/lib/providers/http";
import { normalizePolygonCandidate } from "@/lib/providers/polygon-normalizers";
import type { MarketDataProvider } from "@/lib/providers/types";

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function getSuggestionMetadata(ticker: string) {
  return SEEDED_SUGGESTIONS.find((suggestion) => suggestion.ticker === ticker);
}

interface PolygonSnapshotTicker {
  ticker: {
    ticker: string;
    todaysChangePerc?: number;
    day?: {
      c?: number;
      h?: number;
      l?: number;
      o?: number;
      v?: number;
    };
    prevDay?: {
      c?: number;
      h?: number;
      l?: number;
      v?: number;
    };
  };
}

interface PolygonAggResponse {
  results?: Array<{
    c: number;
    h: number;
    l: number;
    o: number;
    v: number;
  }>;
}

export class PolygonMarketDataProvider implements MarketDataProvider {
  constructor(private readonly apiKey: string) {}

  async getProviderStatus(): Promise<ProviderHealthStatus> {
    return {
      provider: "Polygon",
      mode: "real",
      healthy: true,
      fallbackActive: false,
      message: "Using Polygon for market data.",
      lastRefreshedAt: new Date().toISOString()
    };
  }

  async getTopMovers(): Promise<string[]> {
    const gainers = await fetchJsonWithCache<{ tickers?: Array<{ ticker: string }> }>({
      url: `https://api.polygon.io/v2/snapshot/locale/us/markets/stocks/gainers?apiKey=${this.apiKey}`,
      cacheKey: "polygon-top-movers",
      ttlMs: 60_000
    });

    return gainers.tickers?.slice(0, 8).map((item) => item.ticker) ?? SEEDED_SUGGESTIONS.slice(0, 6).map((item) => item.ticker);
  }

  async getTickerSnapshot(ticker: string) {
    return fetchJsonWithCache({
      url: `https://api.polygon.io/v2/snapshot/locale/us/markets/stocks/tickers/${ticker}?apiKey=${this.apiKey}`,
      cacheKey: `polygon-snapshot-${ticker}`,
      ttlMs: 30_000
    });
  }

  async getAggregateBars(ticker: string, timespan: "minute" | "day", limit = 10) {
    const to = new Date();
    const from = new Date(to);
    from.setDate(to.getDate() - (timespan === "day" ? limit * 2 : 5));
    const fromDate = from.toISOString().slice(0, 10);
    const toDate = to.toISOString().slice(0, 10);
    const data = await fetchJsonWithCache<PolygonAggResponse>({
      url: `https://api.polygon.io/v2/aggs/ticker/${ticker}/range/1/${timespan}/${fromDate}/${toDate}?adjusted=true&sort=desc&limit=${limit}&apiKey=${this.apiKey}`,
      cacheKey: `polygon-aggs-${ticker}-${timespan}-${limit}`,
      ttlMs: 60_000
    });
    return data.results ?? [];
  }

  async getBenchmarkData(symbol: "SPY" | "QQQ"): Promise<BenchmarkSnapshot> {
    const bars = await this.getAggregateBars(symbol, "day", 6);
    const latest = bars[0];
    const prior = bars[bars.length - 1] ?? latest;
    const returnPct = latest && prior ? ((latest.c - prior.c) / prior.c) * 100 : 0;
    const dailyRangePct = latest ? ((latest.h - latest.l) / latest.c) * 100 : 0;

    return {
      symbol,
      currentPriceUsd: latest?.c ?? 0,
      trendDirection: clamp(55 + returnPct * 6),
      recentVolatility: clamp(25 + dailyRangePct * 8),
      gapBehavior: clamp(60 + (((latest?.o ?? 0) - (prior?.c ?? 0)) / Math.max(0.01, prior?.c ?? 1)) * 180),
      momentumAlignment: clamp(55 + returnPct * 5),
      intradayChangePct: Number((((latest?.c ?? 0) - (latest?.o ?? 0)) / Math.max(0.01, latest?.o ?? 1) * 100).toFixed(2))
    };
  }

  async getMarketCandidates(): Promise<StockSuggestion[]> {
    const tickers = await this.getTopMovers();
    const benchmarkBars = await this.getAggregateBars("SPY", "day", 6);
    const benchmarkReturnPct =
      benchmarkBars.length > 1
        ? ((benchmarkBars[0].c - benchmarkBars[benchmarkBars.length - 1].c) / benchmarkBars[benchmarkBars.length - 1].c) * 100
        : 0;

    const snapshots = await Promise.all(
      tickers.map(async (ticker) => {
        const [snapshot, bars] = await Promise.all([
          this.getTickerSnapshot(ticker) as Promise<PolygonSnapshotTicker>,
          this.getAggregateBars(ticker, "day", 10)
        ]);

        const latest = bars[0];
        const avgVolume =
          bars.length === 0 ? snapshot.ticker.prevDay?.v ?? 0 : bars.reduce((sum, bar) => sum + bar.v, 0) / bars.length;

        const currentPrice = snapshot.ticker.day?.c ?? latest?.c ?? 0;
        const high = snapshot.ticker.day?.h ?? latest?.h ?? currentPrice;
        const low = snapshot.ticker.day?.l ?? latest?.l ?? currentPrice;
        const priorDayHigh = bars[1]?.h ?? snapshot.ticker.prevDay?.h ?? high;
        const priorDayLow = bars[1]?.l ?? snapshot.ticker.prevDay?.l ?? low;
        const previousClose = snapshot.ticker.prevDay?.c ?? bars[1]?.c ?? currentPrice;
        const todayVolume = snapshot.ticker.day?.v ?? latest?.v ?? avgVolume;

        return normalizePolygonCandidate({
          ticker,
          currentPriceUsd: currentPrice,
          previousClose,
          todayVolume,
          avgVolume,
          high,
          low,
          priorDayHigh,
          priorDayLow,
          benchmarkFiveDayReturnPct: benchmarkReturnPct
        });
      })
    );

    return snapshots.filter((candidate) => candidate.currentPriceUsd > 0);
  }
}
