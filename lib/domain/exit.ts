import { getHoldingDurationHours } from "@/lib/domain/trading";
import type { ExitRecommendation, Position } from "@/lib/domain/types";

export function getExitRecommendation(position: Position, now: Date = new Date()): ExitRecommendation {
  const holdingHours = getHoldingDurationHours(position.openedAt, now);
  const riskPerShare = Math.max(0.01, position.entryPriceUsd - position.stopLossPriceUsd);
  const targetProgress =
    (position.currentPriceUsd - position.entryPriceUsd) /
    Math.max(0.01, position.targetPriceUsd - position.entryPriceUsd);

  if (position.currentPriceUsd <= position.stopLossPriceUsd) {
    return {
      positionId: position.id,
      ticker: position.ticker,
      state: "Exit Due to Stop-Loss",
      explanation: "Price has touched or broken the stop-loss level."
    };
  }

  if (position.currentPriceUsd >= position.targetPriceUsd) {
    return {
      positionId: position.id,
      ticker: position.ticker,
      state: "Sell",
      explanation: "Target has been reached."
    };
  }

  if (holdingHours >= 48) {
    return {
      positionId: position.id,
      ticker: position.ticker,
      state: "Exit Due to Time Stop",
      explanation: "The planned 24 to 48 hour holding window has expired."
    };
  }

  if (targetProgress >= 0.75) {
    return {
      positionId: position.id,
      ticker: position.ticker,
      state: "Partial Take Profit",
      explanation: "Most of the target move is captured, so partial profit protection is reasonable."
    };
  }

  if (position.currentPriceUsd >= position.entryPriceUsd + riskPerShare) {
    const suggestedStopLossPriceUsd = Number((position.entryPriceUsd + riskPerShare * 0.25).toFixed(2));
    return {
      positionId: position.id,
      ticker: position.ticker,
      state: "Tighten Stop",
      explanation: "The trade has moved at least 1R in favor, so the stop can be tightened.",
      suggestedStopLossPriceUsd
    };
  }

  if (holdingHours >= 24 && position.currentPriceUsd < position.entryPriceUsd) {
    return {
      positionId: position.id,
      ticker: position.ticker,
      state: "Exit Due to Thesis Break",
      explanation: "The trade is red after a full session and the original short-term thesis is fading."
    };
  }

  return {
    positionId: position.id,
    ticker: position.ticker,
    state: "Hold",
    explanation: "Price remains inside the planned structure and time window."
  };
}
