import type { Position } from "@/lib/domain/types";

export function getUnrealizedGainLossPct(position: Position): number {
  return Number(
    (((position.currentPriceUsd - position.entryPriceUsd) / position.entryPriceUsd) * 100).toFixed(2)
  );
}

export function getHoldingDurationHours(openedAt: string, now: Date = new Date()): number {
  const diffMs = now.getTime() - new Date(openedAt).getTime();
  return Math.max(1, Math.floor(diffMs / (1000 * 60 * 60)));
}

export function getHoldingDurationLabel(openedAt: string, now: Date = new Date()): string {
  const totalHours = getHoldingDurationHours(openedAt, now);

  if (totalHours < 24) {
    return `${totalHours}h`;
  }

  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  return `${days}d ${hours}h`;
}
