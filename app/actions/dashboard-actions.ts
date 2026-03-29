"use server";

import { revalidatePath } from "next/cache";

import { getJournalEntry, updateJournalEntry } from "@/lib/data/journal-service";
import { getSettings, incrementRefreshSeed, updateSettings } from "@/lib/data/settings-service";
import { getDashboardData } from "@/lib/domain/dashboard";
import { runReplay } from "@/lib/domain/replay";
import {
  advancePaperTradingDay,
  createPaperJournalEntry,
  takeSuggestedTradeInPaperMode
} from "@/lib/domain/simulation";
import { createProviderClients } from "@/lib/providers/factory";

function revalidateAllViews() {
  revalidatePath("/");
  revalidatePath("/journal");
  revalidatePath("/analytics");
  revalidatePath("/paper");
  revalidatePath("/replay");
}

export async function saveBudgetAction(formData: FormData) {
  const budget = Number(formData.get("budget"));

  if (Number.isNaN(budget) || budget <= 0) {
    throw new Error("Budget must be a positive number.");
  }

  await updateSettings({ currentBudgetEur: budget });
  revalidateAllViews();
}

export async function saveTradingSettingsAction(formData: FormData) {
  const nextSettings = {
    fractionalSharesEnabled: formData.get("fractionalSharesEnabled") === "on",
    riskPerTradePct: Number(formData.get("riskPerTradePct")),
    minimumRewardRiskRatio: Number(formData.get("minimumRewardRiskRatio")),
    minimumAverageVolume: Number(formData.get("minimumAverageVolume")),
    minimumDollarVolume: Number(formData.get("minimumDollarVolume")),
    maximumSpreadPct: Number(formData.get("maximumSpreadPct")),
    maximumSlippagePct: Number(formData.get("maximumSlippagePct")),
    minimumCandidateScore: Number(formData.get("minimumCandidateScore")),
    minimumPriceThreshold: Number(formData.get("minimumPriceThreshold")),
    excludeErraticLowLiquidity: formData.get("excludeErraticLowLiquidity") === "on",
    showWeakSetups: formData.get("showWeakSetups") === "on",
    preferredBenchmark: formData.get("preferredBenchmark") === "QQQ" ? "QQQ" : "SPY",
    allowOvernightHolding: formData.get("allowOvernightHolding") === "on",
    allowEventDrivenSetups: formData.get("allowEventDrivenSetups") === "on",
    allowEarningsExposure: formData.get("allowEarningsExposure") === "on",
    earningsBlackoutHours: Number(formData.get("earningsBlackoutHours")),
    macroEventBlackoutHours: Number(formData.get("macroEventBlackoutHours")),
    maxSimultaneousPositions: Number(formData.get("maxSimultaneousPositions")),
    maxCapitalAllocationPerTradePct: Number(formData.get("maxCapitalAllocationPerTradePct")),
    minimumCashBufferEur: Number(formData.get("minimumCashBufferEur")),
    maxSameSectorExposure: Number(formData.get("maxSameSectorExposure")),
    maxCorrelationThreshold: Number(formData.get("maxCorrelationThreshold")),
    enableSimulationMode: formData.get("enableSimulationMode") === "on",
    enableReplayMode: formData.get("enableReplayMode") === "on",
    showFilteredCandidates: formData.get("showFilteredCandidates") === "on"
  } as const;

  await updateSettings(nextSettings);
  revalidateAllViews();
}

export async function refreshDayAction() {
  await incrementRefreshSeed();
  revalidateAllViews();
}

export async function takePaperTradeAction(formData: FormData) {
  const suggestionId = String(formData.get("suggestionId"));
  const settings = await getSettings();
  const dashboard = await getDashboardData();
  const idea = dashboard.suggestions.find((suggestion) => suggestion.id === suggestionId);

  if (!idea || !settings.enableSimulationMode) {
    return;
  }

  const providers = createProviderClients();
  const tradingStatus = await providers.trading.getProviderStatus();

  if (tradingStatus.mode === "paper" && !tradingStatus.fallbackActive) {
    const quantity = settings.fractionalSharesEnabled && providers.trading.supportsFractionalShares()
      ? 0
      : idea.sizing.finalAllowedSize;
    const notionalUsd =
      settings.fractionalSharesEnabled && providers.trading.supportsFractionalShares()
        ? idea.sizing.estimatedCapitalRequiredUsd
        : undefined;

    const order = await providers.trading.placePaperOrder({
      symbol: idea.ticker,
      quantity,
      notionalUsd,
      side: "buy"
    });

    await createPaperJournalEntry({
      idea,
      journalEntryId: `journal-alpaca-${order.id}`
    });
  } else {
    await takeSuggestedTradeInPaperMode({ idea, settings });
  }

  revalidateAllViews();
}

export async function advancePaperDayAction() {
  const providers = createProviderClients();
  const tradingStatus = await providers.trading.getProviderStatus();
  if (tradingStatus.mode === "paper" && !tradingStatus.fallbackActive) {
    revalidateAllViews();
    return;
  }

  const refreshSeed = await incrementRefreshSeed();
  await advancePaperTradingDay({ refreshSeed });
  revalidateAllViews();
}

export async function saveJournalReviewAction(formData: FormData) {
  const entryId = String(formData.get("entryId"));
  const reviewNotes = String(formData.get("reviewNotes") ?? "");
  const entry = await getJournalEntry(entryId);

  if (!entry) {
    return;
  }

  await updateJournalEntry(entryId, { reviewNotes });
  revalidateAllViews();
}

export async function runReplayAction() {
  const settings = await getSettings();
  if (!settings.enableReplayMode) {
    return;
  }

  await runReplay(settings);
  revalidateAllViews();
}
