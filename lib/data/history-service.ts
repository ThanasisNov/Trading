import {
  SEEDED_COMPLETED_TRADES,
  SEEDED_SUGGESTION_HISTORY
} from "@/lib/data/mock-data";
import { readStore } from "@/lib/persistence/store";

export async function getHistory() {
  const state = await readStore();

  return {
    previousSuggestions: SEEDED_SUGGESTION_HISTORY,
    completedTrades: SEEDED_COMPLETED_TRADES,
    budgetChanges: state.history.budgetChanges
  };
}
