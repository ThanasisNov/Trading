import { NextRequest, NextResponse } from "next/server";

import { updateSettings } from "@/lib/data/settings-service";

export async function PATCH(request: NextRequest) {
  const body = (await request.json()) as Record<string, unknown>;

  const settings = await updateSettings({
    currentBudgetEur:
      typeof body.currentBudgetEur === "number" ? body.currentBudgetEur : undefined,
    fractionalSharesEnabled:
      typeof body.fractionalSharesEnabled === "boolean" ? body.fractionalSharesEnabled : undefined,
    riskPerTradePct: typeof body.riskPerTradePct === "number" ? body.riskPerTradePct : undefined,
    minimumRewardRiskRatio:
      typeof body.minimumRewardRiskRatio === "number" ? body.minimumRewardRiskRatio : undefined,
    minimumAverageVolume:
      typeof body.minimumAverageVolume === "number" ? body.minimumAverageVolume : undefined,
    minimumDollarVolume:
      typeof body.minimumDollarVolume === "number" ? body.minimumDollarVolume : undefined,
    maximumSpreadPct: typeof body.maximumSpreadPct === "number" ? body.maximumSpreadPct : undefined,
    maximumSlippagePct:
      typeof body.maximumSlippagePct === "number" ? body.maximumSlippagePct : undefined,
    minimumCandidateScore:
      typeof body.minimumCandidateScore === "number" ? body.minimumCandidateScore : undefined,
    minimumPriceThreshold:
      typeof body.minimumPriceThreshold === "number" ? body.minimumPriceThreshold : undefined,
    excludeErraticLowLiquidity:
      typeof body.excludeErraticLowLiquidity === "boolean" ? body.excludeErraticLowLiquidity : undefined,
    showWeakSetups:
      typeof body.showWeakSetups === "boolean" ? body.showWeakSetups : undefined,
    preferredBenchmark:
      body.preferredBenchmark === "QQQ" || body.preferredBenchmark === "SPY"
        ? body.preferredBenchmark
        : undefined,
    allowOvernightHolding:
      typeof body.allowOvernightHolding === "boolean" ? body.allowOvernightHolding : undefined,
    allowEventDrivenSetups:
      typeof body.allowEventDrivenSetups === "boolean" ? body.allowEventDrivenSetups : undefined,
    allowEarningsExposure:
      typeof body.allowEarningsExposure === "boolean" ? body.allowEarningsExposure : undefined,
    earningsBlackoutHours:
      typeof body.earningsBlackoutHours === "number" ? body.earningsBlackoutHours : undefined,
    macroEventBlackoutHours:
      typeof body.macroEventBlackoutHours === "number" ? body.macroEventBlackoutHours : undefined,
    maxSimultaneousPositions:
      typeof body.maxSimultaneousPositions === "number" ? body.maxSimultaneousPositions : undefined,
    maxCapitalAllocationPerTradePct:
      typeof body.maxCapitalAllocationPerTradePct === "number"
        ? body.maxCapitalAllocationPerTradePct
        : undefined,
    minimumCashBufferEur:
      typeof body.minimumCashBufferEur === "number" ? body.minimumCashBufferEur : undefined,
    maxSameSectorExposure:
      typeof body.maxSameSectorExposure === "number" ? body.maxSameSectorExposure : undefined,
    maxCorrelationThreshold:
      typeof body.maxCorrelationThreshold === "number" ? body.maxCorrelationThreshold : undefined,
    enableSimulationMode:
      typeof body.enableSimulationMode === "boolean" ? body.enableSimulationMode : undefined,
    enableReplayMode:
      typeof body.enableReplayMode === "boolean" ? body.enableReplayMode : undefined,
    showFilteredCandidates:
      typeof body.showFilteredCandidates === "boolean" ? body.showFilteredCandidates : undefined
  });

  return NextResponse.json(settings);
}
