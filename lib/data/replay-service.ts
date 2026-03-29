import { SEEDED_REPLAY_SCENARIOS } from "@/lib/data/mock-data";
import type { ReplaySummary } from "@/lib/domain/types";
import { readStore, writeStore } from "@/lib/persistence/store";

export async function getReplayScenarios() {
  return SEEDED_REPLAY_SCENARIOS;
}

export async function getReplaySummary() {
  const state = await readStore();
  return state.replay.lastRun;
}

export async function saveReplaySummary(summary: ReplaySummary) {
  const state = await readStore();
  state.replay.lastRun = summary;
  await writeStore(state);
}
