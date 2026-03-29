import type { MacroEvent, ProviderHealthStatus, UpcomingEarningsEvent } from "@/lib/domain/types";
import { fetchJsonWithCache } from "@/lib/providers/http";
import type { EventDataProvider } from "@/lib/providers/types";

function mapMacroType(event: string): MacroEvent["type"] | null {
  const upper = event.toUpperCase();
  if (upper.includes("FOMC")) return "FOMC";
  if (upper.includes("CPI")) return "CPI";
  if (upper.includes("PAYROLL") || upper.includes("NFP")) return "NFP";
  if (upper.includes("PCE")) return "PCE";
  if (upper.includes("GDP")) return "GDP";
  return null;
}

export class FinnhubEventDataProvider implements EventDataProvider {
  constructor(private readonly apiKey: string) {}

  async getProviderStatus(): Promise<ProviderHealthStatus> {
    return {
      provider: "Finnhub",
      mode: "real",
      healthy: true,
      fallbackActive: false,
      message: "Using Finnhub for earnings and economic calendar data.",
      lastRefreshedAt: new Date().toISOString()
    };
  }

  async getUpcomingEarnings(tickers?: string[]): Promise<UpcomingEarningsEvent[]> {
    const from = new Date().toISOString().slice(0, 10);
    const toDate = new Date();
    toDate.setDate(toDate.getDate() + 14);
    const to = toDate.toISOString().slice(0, 10);

    const response = await fetchJsonWithCache<{
      earningsCalendar?: Array<{ symbol: string; date: string; hour?: string }>;
    }>({
      url: `https://finnhub.io/api/v1/calendar/earnings?from=${from}&to=${to}&token=${this.apiKey}`,
      cacheKey: `finnhub-earnings-${from}-${to}`,
      ttlMs: 60 * 60 * 1000
    });

    return (response.earningsCalendar ?? [])
      .filter((item) => !tickers || tickers.includes(item.symbol))
      .map((item) => ({
        ticker: item.symbol,
        scheduledAt: `${item.date}T${item.hour === "amc" ? "20:05:00.000Z" : "11:00:00.000Z"}`,
        timing: item.hour === "amc" ? "after-close" : "before-open"
      }));
  }

  async getEconomicCalendar(): Promise<MacroEvent[]> {
    const from = new Date().toISOString().slice(0, 10);
    const toDate = new Date();
    toDate.setDate(toDate.getDate() + 10);
    const to = toDate.toISOString().slice(0, 10);

    const response = await fetchJsonWithCache<{
      economicCalendar?: Array<{ event: string; date: string; country?: string; impact?: string }>;
    }>({
      url: `https://finnhub.io/api/v1/calendar/economic?from=${from}&to=${to}&token=${this.apiKey}`,
      cacheKey: `finnhub-economic-${from}-${to}`,
      ttlMs: 60 * 60 * 1000
    });

    return (response.economicCalendar ?? [])
      .filter((item) => item.country === "US")
      .map((item, index) => {
        const type = mapMacroType(item.event);
        if (!type) return null;
        return {
          id: `finnhub-${index}-${type}`,
          title: item.event,
          type,
          scheduledAt: `${item.date}T12:30:00.000Z`,
          severity: item.impact === "high" ? "high" : "medium"
        } satisfies MacroEvent;
      })
      .filter((event): event is MacroEvent => Boolean(event));
  }

  async getEventRiskForTicker(ticker: string) {
    const [earnings, macroEvents] = await Promise.all([
      this.getUpcomingEarnings([ticker]),
      this.getEconomicCalendar()
    ]);
    return {
      earnings: earnings[0],
      macroEvents
    };
  }
}
