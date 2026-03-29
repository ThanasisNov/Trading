import type { JournalEntry } from "@/lib/domain/types";
import { readStore, writeStore } from "@/lib/persistence/store";

export async function getJournalEntries() {
  const state = await readStore();
  return state.journalEntries;
}

export async function createJournalEntry(entry: JournalEntry) {
  const state = await readStore();
  state.journalEntries = [entry, ...state.journalEntries];
  await writeStore(state);
}

export async function updateJournalEntry(entryId: string, updates: Partial<JournalEntry>) {
  const state = await readStore();
  state.journalEntries = state.journalEntries.map((entry) =>
    entry.id === entryId ? { ...entry, ...updates } : entry
  );
  await writeStore(state);
}

export async function getJournalEntry(entryId: string) {
  const state = await readStore();
  return state.journalEntries.find((entry) => entry.id === entryId) ?? null;
}
