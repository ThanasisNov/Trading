import type { PaperTradingState } from "@/lib/domain/types";
import { readStore, writeStore } from "@/lib/persistence/store";
import { createProviderClients } from "@/lib/providers/factory";
import { MockTradingProvider } from "@/lib/providers/mock-providers";

export async function getPaperTradingState() {
  const providers = createProviderClients();
  try {
    return await providers.trading.getPaperState();
  } catch {
    return new MockTradingProvider().getPaperState();
  }
}

export async function savePaperTradingState(paperTrading: PaperTradingState) {
  const state = await readStore();
  state.paperTrading = paperTrading;
  await writeStore(state);
}
