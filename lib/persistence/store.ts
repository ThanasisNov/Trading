import { promises as fs } from "node:fs";
import path from "node:path";

import {
  DEFAULT_BUDGET_SETTINGS,
  DEFAULT_PAPER_TRADING_STATE,
  SEEDED_BUDGET_CHANGES,
  SEEDED_JOURNAL_ENTRIES
} from "@/lib/data/mock-data";
import type { PersistedState } from "@/lib/domain/types";

const DATA_FILE_PATH = path.join(process.cwd(), "data", "app-state.json");

const defaultState: PersistedState = {
  settings: DEFAULT_BUDGET_SETTINGS,
  history: {
    budgetChanges: SEEDED_BUDGET_CHANGES
  },
  journalEntries: SEEDED_JOURNAL_ENTRIES,
  paperTrading: DEFAULT_PAPER_TRADING_STATE,
  replay: {
    lastRun: null
  },
  refreshSeed: 0
};

async function ensureStore(): Promise<void> {
  try {
    await fs.access(DATA_FILE_PATH);
  } catch {
    await fs.mkdir(path.dirname(DATA_FILE_PATH), { recursive: true });
    await fs.writeFile(DATA_FILE_PATH, JSON.stringify(defaultState, null, 2), "utf8");
  }
}

function normalizeState(rawState: Partial<PersistedState>): PersistedState {
  return {
    settings: {
      ...DEFAULT_BUDGET_SETTINGS,
      ...rawState.settings
    },
    history: {
      budgetChanges: rawState.history?.budgetChanges ?? SEEDED_BUDGET_CHANGES
    },
    journalEntries: rawState.journalEntries ?? SEEDED_JOURNAL_ENTRIES,
    paperTrading: {
      ...DEFAULT_PAPER_TRADING_STATE,
      ...rawState.paperTrading,
      openPositions: rawState.paperTrading?.openPositions ?? DEFAULT_PAPER_TRADING_STATE.openPositions,
      orders: rawState.paperTrading?.orders ?? DEFAULT_PAPER_TRADING_STATE.orders,
      closedTradeIds: rawState.paperTrading?.closedTradeIds ?? DEFAULT_PAPER_TRADING_STATE.closedTradeIds
    },
    replay: {
      lastRun: rawState.replay?.lastRun ?? null
    },
    refreshSeed: rawState.refreshSeed ?? 0
  };
}

export async function readStore(): Promise<PersistedState> {
  await ensureStore();
  const raw = await fs.readFile(DATA_FILE_PATH, "utf8");
  return normalizeState(JSON.parse(raw) as Partial<PersistedState>);
}

export async function writeStore(nextState: PersistedState): Promise<void> {
  await ensureStore();
  await fs.writeFile(DATA_FILE_PATH, JSON.stringify(nextState, null, 2), "utf8");
}
