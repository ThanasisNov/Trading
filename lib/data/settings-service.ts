import type { BudgetSettings } from "@/lib/domain/types";
import { readStore, writeStore } from "@/lib/persistence/store";

export async function getSettings() {
  const state = await readStore();
  return state.settings;
}

export async function updateSettings(nextValues: Partial<BudgetSettings>) {
  const state = await readStore();
  const previousBudget = state.settings.currentBudgetEur;
  const nextBudget =
    typeof nextValues.currentBudgetEur === "number"
      ? Number(nextValues.currentBudgetEur.toFixed(2))
      : state.settings.currentBudgetEur;
  const sanitizedValues = Object.fromEntries(
    Object.entries(nextValues).filter(([, value]) => value !== undefined)
  ) as Partial<BudgetSettings>;

  state.settings = {
    ...state.settings,
    ...sanitizedValues,
    currentBudgetEur: nextBudget,
    lastUpdatedAt: new Date().toISOString()
  };

  if (nextBudget !== previousBudget) {
    state.history.budgetChanges = [
      {
        id: `budget-${Date.now()}`,
        changedAt: new Date().toISOString(),
        previousBudgetEur: previousBudget,
        newBudgetEur: nextBudget,
        reason: "Manual dashboard update"
      },
      ...state.history.budgetChanges
    ].slice(0, 10);
  }

  await writeStore(state);
  return state.settings;
}

export async function updateBudget(budgetEur: number) {
  return updateSettings({ currentBudgetEur: budgetEur });
}

export async function updateFractionalSharesEnabled(enabled: boolean) {
  return updateSettings({ fractionalSharesEnabled: enabled });
}

export async function incrementRefreshSeed() {
  const state = await readStore();
  state.refreshSeed += 1;
  await writeStore(state);
  return state.refreshSeed;
}

export async function getRefreshSeed() {
  const state = await readStore();
  return state.refreshSeed;
}
