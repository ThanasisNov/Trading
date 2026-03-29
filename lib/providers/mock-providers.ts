import {
  DEFAULT_PAPER_TRADING_STATE,
  SEEDED_BENCHMARKS,
  SEEDED_EARNINGS_EVENTS,
  SEEDED_MACRO_EVENTS,
  SEEDED_SUGGESTIONS
} from "@/lib/data/mock-data";
import { readStore, writeStore } from "@/lib/persistence/store";
import type {
  BenchmarkSnapshot,
  PaperTradingState,
  ProviderHealthStatus,
  StockSuggestion
} from "@/lib/domain/types";
import type { EventDataProvider, MarketDataProvider, TradingProvider } from "@/lib/providers/types";

function mockStatus(provider: string, mode: ProviderHealthStatus["mode"], message: string): ProviderHealthStatus {
  return {
    provider,
    mode,
    healthy: true,
    fallbackActive: true,
    message,
    lastRefreshedAt: new Date().toISOString()
  };
}

export class MockMarketDataProvider implements MarketDataProvider {
  async getProviderStatus() {
    return mockStatus("Mock market data", "mock", "Using seeded market data fallback.");
  }

  async getMarketCandidates(refreshSeed = 0) {
    return SEEDED_SUGGESTIONS.map((suggestion, index) => ({
      ...suggestion,
      currentPriceUsd: Number((suggestion.currentPriceUsd + ((refreshSeed + index) % 4) * 0.09).toFixed(2))
    }));
  }

  async getTickerSnapshot(ticker: string) {
    return SEEDED_SUGGESTIONS.find((suggestion) => suggestion.ticker === ticker) ?? null;
  }

  async getAggregateBars() {
    return [];
  }

  async getBenchmarkData(symbol: "SPY" | "QQQ", refreshSeed = 0): Promise<BenchmarkSnapshot> {
    const snapshot = SEEDED_BENCHMARKS[symbol];
    const drift = (refreshSeed % 3) * 2;
    return {
      ...snapshot,
      trendDirection: Math.max(0, Math.min(100, snapshot.trendDirection + drift - 1)),
      momentumAlignment: Math.max(0, Math.min(100, snapshot.momentumAlignment + drift)),
      gapBehavior: Math.max(0, Math.min(100, snapshot.gapBehavior + drift - 1))
    };
  }

  async getTopMovers() {
    return SEEDED_SUGGESTIONS.slice(0, 5).map((suggestion) => suggestion.ticker);
  }
}

export class MockEventDataProvider implements EventDataProvider {
  async getProviderStatus() {
    return mockStatus("Mock event data", "mock", "Using seeded earnings and macro calendar fallback.");
  }

  async getUpcomingEarnings(tickers?: string[]) {
    return tickers?.length
      ? SEEDED_EARNINGS_EVENTS.filter((event) => tickers.includes(event.ticker))
      : SEEDED_EARNINGS_EVENTS;
  }

  async getEconomicCalendar() {
    return SEEDED_MACRO_EVENTS;
  }

  async getEventRiskForTicker(ticker: string) {
    return {
      earnings: SEEDED_EARNINGS_EVENTS.find((event) => event.ticker === ticker),
      macroEvents: SEEDED_MACRO_EVENTS
    };
  }
}

export class MockTradingProvider implements TradingProvider {
  async getProviderStatus() {
    return mockStatus("Mock paper engine", "mock", "Using local paper trading fallback.");
  }

  async getPaperState(): Promise<PaperTradingState> {
    const state = await readStore();
    return state.paperTrading;
  }

  async placePaperOrder(input: {
    symbol: string;
    quantity: number;
    notionalUsd?: number;
    side: "buy" | "sell";
  }) {
    const state = await readStore();
    state.paperTrading.orders = [
      {
        id: `mock-order-${Date.now()}`,
        symbol: input.symbol,
        status: "accepted",
        side: input.side,
        qty: input.quantity,
        submittedAt: new Date().toISOString(),
        source: "mock"
      },
      ...state.paperTrading.orders
    ];
    await writeStore(state);
    return { id: state.paperTrading.orders[0].id, status: state.paperTrading.orders[0].status };
  }

  async closePaperPosition(symbol: string) {
    const state = await readStore();
    state.paperTrading.openPositions = state.paperTrading.openPositions.filter((position) => position.ticker !== symbol);
    await writeStore(state);
  }

  async cancelOrder(orderId: string) {
    const state = await readStore();
    state.paperTrading.orders = state.paperTrading.orders.filter((order) => order.id !== orderId);
    await writeStore(state);
  }

  supportsFractionalShares() {
    return true;
  }
}
