import { createJournalEntry, updateJournalEntry } from "@/lib/data/journal-service";
import { getPaperTradingState, savePaperTradingState } from "@/lib/data/paper-service";
import { getExitRecommendation } from "@/lib/domain/exit";
import { convertBudgetToUsd, convertUsdToEur } from "@/lib/domain/position-sizing";
import type { BudgetSettings, JournalEntry, PaperPosition, RankedTradeIdea } from "@/lib/domain/types";

function buildPaperPrice(position: PaperPosition, refreshSeed: number) {
  const drift = ((refreshSeed + position.ticker.charCodeAt(0)) % 7) - 2;
  const qualityBoost = position.qualityTier === "A" ? 1.2 : position.qualityTier === "B" ? 0.4 : -0.6;
  const pctMove = (drift + qualityBoost) / 100;
  return Number((position.currentPriceUsd * (1 + pctMove)).toFixed(2));
}

export async function takeSuggestedTradeInPaperMode(input: {
  idea: RankedTradeIdea;
  settings: BudgetSettings;
  now?: Date;
}) {
  const now = input.now ?? new Date();
  const paperState = await getPaperTradingState();
  const tradeCapitalEur = convertUsdToEur(input.idea.sizing.estimatedCapitalRequiredUsd);

  if (paperState.cashBalanceEur < tradeCapitalEur || input.idea.sizing.finalAllowedSize <= 0) {
    return null;
  }

  const id = `paper-${Date.now()}`;
  const journalEntryId = `journal-${id}`;
  await createPaperJournalEntry({ idea: input.idea, journalEntryId, now });
  const marketRegimeAtEntry = input.idea.regimeAlignment === "aligned" ? "bullish" : "neutral";

  const paperPosition: PaperPosition = {
    id,
    journalEntryId,
    ticker: input.idea.ticker,
    companyName: input.idea.companyName,
    sector: input.idea.sector,
    entryDateTime: now.toISOString(),
    currentPriceUsd: input.idea.entryPlan.triggerPriceUsd,
    entryPriceUsd: input.idea.entryPlan.triggerPriceUsd,
    stopLossUsd: input.idea.tradePlan.stopLossPriceUsd,
    targetUsd: input.idea.tradePlan.targetPriceUsd,
    quantity: input.idea.sizing.finalAllowedSize,
    setupType: input.idea.tradeCategory,
    entryStyle: input.idea.entryPlan.style,
    marketRegimeAtEntry,
    confidenceScore: input.idea.confidence.confidenceScore,
    qualityTier: input.idea.confidence.qualityTier,
    thesisAtEntry: input.idea.setupExplanation,
    estimatedAccountRiskEur: input.idea.sizing.maxRiskEur,
    eventRiskCategory: input.idea.eventRisk.category
  };

  paperState.cashBalanceEur = Number((paperState.cashBalanceEur - tradeCapitalEur).toFixed(2));
  paperState.equityUsd = convertBudgetToUsd(paperState.cashBalanceEur);
  paperState.buyingPowerUsd = paperState.equityUsd;
  paperState.openPositions = [...paperState.openPositions, paperPosition];
  paperState.lastAdvancedAt = now.toISOString();

  await savePaperTradingState(paperState);

  return paperPosition;
}

export async function createPaperJournalEntry(input: {
  idea: RankedTradeIdea;
  journalEntryId: string;
  now?: Date;
}) {
  const now = input.now ?? new Date();
  const marketRegimeAtEntry = input.idea.regimeAlignment === "aligned" ? "bullish" : "neutral";
  const journalEntry: JournalEntry = {
    id: input.journalEntryId,
    source: "paper",
    tradeStatus: "open",
    ticker: input.idea.ticker,
    companyName: input.idea.companyName,
    sector: input.idea.sector,
    dateIdentified: now.toISOString(),
    setupType: input.idea.tradeCategory,
    entryStyle: input.idea.entryPlan.style,
    marketRegimeAtEntry,
    confidenceScore: input.idea.confidence.confidenceScore,
    qualityTier: input.idea.confidence.qualityTier,
    thesisAtEntry: input.idea.setupExplanation,
    entryTrigger: input.idea.entryPlan.triggerLabel,
    entryPriceUsd: input.idea.entryPlan.triggerPriceUsd,
    stopLossUsd: input.idea.tradePlan.stopLossPriceUsd,
    targetUsd: input.idea.tradePlan.targetPriceUsd,
    positionSize: input.idea.sizing.finalAllowedSize,
    estimatedAccountRiskEur: input.idea.sizing.maxRiskEur,
    eventRiskCategory: input.idea.eventRisk.category,
    estimatedSlippagePct: input.idea.tradability.failedRules.length > 0 ? 0.2 : 0.08
  };
  await createJournalEntry(journalEntry);
}

export async function advancePaperTradingDay(input: { refreshSeed: number; now?: Date }) {
  const now = input.now ?? new Date();
  const paperState = await getPaperTradingState();
  const remaining: PaperPosition[] = [];

  for (const position of paperState.openPositions) {
    const nextPrice = buildPaperPrice(position, input.refreshSeed);
    const updatedPosition = { ...position, currentPriceUsd: nextPrice };
    const exitRecommendation = getExitRecommendation(
      {
        id: position.id,
        ticker: position.ticker,
        companyName: position.companyName,
        sector: position.sector,
        entryPriceUsd: position.entryPriceUsd,
        currentPriceUsd: nextPrice,
        quantity: position.quantity,
        openedAt: position.entryDateTime,
        targetPriceUsd: position.targetUsd,
        stopLossPriceUsd: position.stopLossUsd
      },
      now
    );

    if (["Sell", "Exit Due to Time Stop", "Exit Due to Stop-Loss", "Exit Due to Thesis Break"].includes(exitRecommendation.state)) {
      const proceedsEur = convertUsdToEur(nextPrice * position.quantity);
      paperState.cashBalanceEur = Number((paperState.cashBalanceEur + proceedsEur).toFixed(2));
      if (position.journalEntryId) {
        paperState.closedTradeIds = [...paperState.closedTradeIds, position.journalEntryId];
      }

      if (position.journalEntryId) {
        await updateJournalEntry(position.journalEntryId, {
          tradeStatus: "closed",
          actualExitPriceUsd: nextPrice,
          exitDateTime: now.toISOString(),
          exitReason: exitRecommendation.state,
          realizedPnLUsd: Number(((nextPrice - position.entryPriceUsd) * position.quantity).toFixed(2)),
          realizedRewardRisk: Number(
            (((nextPrice - position.entryPriceUsd) / Math.max(0.01, position.entryPriceUsd - position.stopLossUsd))).toFixed(2)
          ),
          holdDurationHours: Math.round((now.getTime() - new Date(position.entryDateTime).getTime()) / 36e5),
          mfePct: Number((((nextPrice - position.entryPriceUsd) / position.entryPriceUsd) * 100).toFixed(2)),
          maePct: Number((((Math.min(nextPrice, position.stopLossUsd) - position.entryPriceUsd) / position.entryPriceUsd) * 100).toFixed(2))
        });
      }
      continue;
    }

    if (exitRecommendation.state === "Tighten Stop" && exitRecommendation.suggestedStopLossPriceUsd) {
      updatedPosition.stopLossUsd = exitRecommendation.suggestedStopLossPriceUsd;
    }

    remaining.push(updatedPosition);
  }

  paperState.openPositions = remaining;
  paperState.equityUsd = Number(
    (convertBudgetToUsd(paperState.cashBalanceEur) +
      remaining.reduce((sum, position) => sum + position.currentPriceUsd * position.quantity, 0)).toFixed(2)
  );
  paperState.buyingPowerUsd = convertBudgetToUsd(paperState.cashBalanceEur);
  paperState.lastAdvancedAt = now.toISOString();
  await savePaperTradingState(paperState);
  return paperState;
}
