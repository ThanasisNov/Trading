import type {
  BenchmarkSnapshot,
  MacroEvent,
  PaperPosition,
  PaperTradingState,
  ProviderHealthStatus,
  StockSuggestion,
  UpcomingEarningsEvent
} from "@/lib/domain/types";

export interface MarketDataProvider {
  getProviderStatus(): Promise<ProviderHealthStatus>;
  getMarketCandidates(refreshSeed?: number): Promise<StockSuggestion[]>;
  getTickerSnapshot(ticker: string): Promise<unknown>;
  getAggregateBars(ticker: string, timespan: "minute" | "day", limit?: number): Promise<unknown[]>;
  getBenchmarkData(symbol: "SPY" | "QQQ", refreshSeed?: number): Promise<BenchmarkSnapshot>;
  getTopMovers(): Promise<string[]>;
}

export interface EventDataProvider {
  getProviderStatus(): Promise<ProviderHealthStatus>;
  getUpcomingEarnings(tickers?: string[]): Promise<UpcomingEarningsEvent[]>;
  getEconomicCalendar(): Promise<MacroEvent[]>;
  getEventRiskForTicker(ticker: string): Promise<{
    earnings?: UpcomingEarningsEvent;
    macroEvents: MacroEvent[];
  }>;
}

export interface TradingProvider {
  getProviderStatus(): Promise<ProviderHealthStatus>;
  getPaperState(): Promise<PaperTradingState>;
  placePaperOrder(input: {
    symbol: string;
    quantity: number;
    notionalUsd?: number;
    side: "buy" | "sell";
  }): Promise<{ id: string; status: string }>;
  closePaperPosition(symbol: string): Promise<void>;
  cancelOrder(orderId: string): Promise<void>;
  supportsFractionalShares(): boolean;
}
