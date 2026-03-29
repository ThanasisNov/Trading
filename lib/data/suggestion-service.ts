import { SEEDED_BENCHMARKS, SEEDED_SUGGESTIONS } from "@/lib/data/mock-data";
import type { BenchmarkSymbol, StockSuggestion } from "@/lib/domain/types";
import { createProviderClients } from "@/lib/providers/factory";
import { MockMarketDataProvider } from "@/lib/providers/mock-providers";

export async function getDailySuggestions(refreshSeed = 0): Promise<StockSuggestion[]> {
  const providers = createProviderClients();
  try {
    return await providers.marketData.getMarketCandidates(refreshSeed);
  } catch {
    return new MockMarketDataProvider().getMarketCandidates(refreshSeed);
  }
}

export async function getBenchmarkSnapshot(symbol: BenchmarkSymbol, refreshSeed = 0) {
  const providers = createProviderClients();
  try {
    return await providers.marketData.getBenchmarkData(symbol, refreshSeed);
  } catch {
    return new MockMarketDataProvider().getBenchmarkData(symbol, refreshSeed);
  }
}
