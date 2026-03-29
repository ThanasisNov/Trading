import { createProviderClients } from "@/lib/providers/factory";
import { MockEventDataProvider } from "@/lib/providers/mock-providers";

export async function getUpcomingMacroEvents() {
  const providers = createProviderClients();
  try {
    return await providers.eventData.getEconomicCalendar();
  } catch {
    return new MockEventDataProvider().getEconomicCalendar();
  }
}

export async function getUpcomingEarningsEvents(tickers?: string[]) {
  const providers = createProviderClients();
  try {
    return await providers.eventData.getUpcomingEarnings(tickers);
  } catch {
    return new MockEventDataProvider().getUpcomingEarnings(tickers);
  }
}
