import type { ProviderStatusSummary } from "@/lib/domain/types";
import { detectProviderAvailability, getProviderEnvConfig } from "@/lib/providers/config";
import { AlpacaTradingProvider } from "@/lib/providers/alpaca-provider";
import { FinnhubEventDataProvider } from "@/lib/providers/finnhub-provider";
import { MockEventDataProvider, MockMarketDataProvider, MockTradingProvider } from "@/lib/providers/mock-providers";
import { PolygonMarketDataProvider } from "@/lib/providers/polygon-provider";

export function createProviderClients() {
  const config = getProviderEnvConfig();
  const availability = detectProviderAvailability(config);

  return {
    marketData: availability.marketData
      ? new PolygonMarketDataProvider(config.polygonApiKey!)
      : new MockMarketDataProvider(),
    eventData: availability.eventData
      ? new FinnhubEventDataProvider(config.finnhubApiKey!)
      : new MockEventDataProvider(),
    trading: availability.trading
      ? new AlpacaTradingProvider(config.alpacaApiKey!, config.alpacaApiSecret!, config.alpacaBaseUrl)
      : new MockTradingProvider()
  };
}

export async function getProviderStatusSummary(): Promise<ProviderStatusSummary> {
  const providers = createProviderClients();
  const [marketDataStatus, eventDataStatus, tradingStatus] = await Promise.all([
    providers.marketData.getProviderStatus(),
    providers.eventData.getProviderStatus(),
    providers.trading.getProviderStatus()
  ]);

  const marketData =
    marketDataStatus.mode === "real"
      ? await providers.marketData
          .getTopMovers()
          .then(() => marketDataStatus)
          .catch(() => ({
            ...marketDataStatus,
            healthy: false,
            fallbackActive: true,
            message: "Polygon configured but unavailable. Falling back to mock market data."
          }))
      : marketDataStatus;

  const eventData =
    eventDataStatus.mode === "real"
      ? await providers.eventData
          .getEconomicCalendar()
          .then(() => eventDataStatus)
          .catch(() => ({
            ...eventDataStatus,
            healthy: false,
            fallbackActive: true,
            message: "Finnhub configured but unavailable. Falling back to mock event data."
          }))
      : eventDataStatus;

  const trading =
    tradingStatus.mode === "paper"
      ? await providers.trading
          .getPaperState()
          .then(() => tradingStatus)
          .catch(() => ({
            ...tradingStatus,
            healthy: false,
            fallbackActive: true,
            message: "Alpaca configured but unavailable. Falling back to mock paper engine."
          }))
      : tradingStatus;

  const activeDataMode =
    trading.mode === "paper" && !trading.fallbackActive
      ? "paper-trading-connected"
      : marketData.mode === "real" || eventData.mode === "real"
        ? "real-market-data"
        : "mock";

  return {
    activeDataMode,
    marketData,
    eventData,
    trading
  };
}
