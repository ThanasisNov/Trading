import { buildConfidenceAssessment } from "@/lib/domain/confidence";
import { buildEntryPlan } from "@/lib/domain/entry";
import { analyzeEventRisk } from "@/lib/domain/event-risk";
import { evaluateTradability } from "@/lib/domain/liquidity";
import { calculateRiskPositionSizing } from "@/lib/domain/position-sizing";
import { evaluatePortfolioConstraints, getPortfolioSummary } from "@/lib/domain/portfolio";
import { analyzeMarketRegime, getRegimeAlignmentLabel } from "@/lib/domain/regime";
import { scoreTradeIdea } from "@/lib/domain/scoring";
import { buildTradePlan } from "@/lib/domain/trade-plan";
import type {
  BenchmarkSnapshot,
  BudgetSettings,
  EnrichedPosition,
  FilteredTradeIdea,
  MacroEvent,
  MarketRegimeAnalysis,
  PortfolioSummary,
  RankedTradeIdea,
  StockSuggestion,
  UpcomingEarningsEvent
} from "@/lib/domain/types";

export function buildRankedIdeas(input: {
  candidates: StockSuggestion[];
  benchmarkSnapshot: BenchmarkSnapshot;
  settings: BudgetSettings;
  earningsEvents: UpcomingEarningsEvent[];
  macroEvents: MacroEvent[];
  positions: EnrichedPosition[];
  now?: Date;
}): {
  regime: MarketRegimeAnalysis;
  suggestions: RankedTradeIdea[];
  filteredOutCandidates: FilteredTradeIdea[];
  portfolioSummary: PortfolioSummary;
} {
  const regime = analyzeMarketRegime(input.benchmarkSnapshot);
  const suggestions: RankedTradeIdea[] = [];
  const filteredOutCandidates: FilteredTradeIdea[] = [];
  const portfolioSummary = getPortfolioSummary(input.positions, input.settings);

  for (const candidate of input.candidates) {
    const tradability = evaluateTradability(candidate, input.settings);
    const entryPlan = buildEntryPlan(candidate, regime);
    const tradePlan = buildTradePlan(candidate, entryPlan, input.settings);
    const scoring = scoreTradeIdea(candidate, regime, tradability, entryPlan, tradePlan);
    const sizing = calculateRiskPositionSizing(entryPlan.triggerPriceUsd, tradePlan.stopDistanceUsd, input.settings);
    const eventRisk = analyzeEventRisk({
      candidate,
      settings: input.settings,
      earningsEvents: input.earningsEvents,
      macroEvents: input.macroEvents,
      now: input.now
    });
    const confidence = buildConfidenceAssessment({
      candidate,
      tradability,
      score: scoring,
      regime,
      rewardRiskRatio: tradePlan.rewardRiskRatio,
      entryPenalty: entryPlan.extendedPenaltyApplied
    });
    const regimeAlignment = getRegimeAlignmentLabel(regime.regime, candidate.technicals.relativeStrength);
    const portfolioAssessment = evaluatePortfolioConstraints({
      candidate,
      idea: { sector: candidate.sector, sizing },
      settings: input.settings,
      positions: input.positions
    });

    const rejectionReasons: string[] = [];
    if (!tradability.passed) rejectionReasons.push(...tradability.failedRules);
    if (!tradePlan.meetsMinimumRewardRisk) rejectionReasons.push("Poor reward-to-risk");
    if (scoring.totalScore < input.settings.minimumCandidateScore) rejectionReasons.push("Score below threshold");
    if (!input.settings.showWeakSetups && confidence.qualityTier === "C") rejectionReasons.push("Low confidence");
    if (regime.regime === "bearish" && scoring.totalScore < 80) rejectionReasons.push("Weak market regime");
    if (eventRisk.category === "blocked") rejectionReasons.push("Event risk");
    if (!portfolioAssessment.passed) rejectionReasons.push(...portfolioAssessment.blockingReasons);

    if (rejectionReasons.length > 0) {
      filteredOutCandidates.push({
        id: candidate.id,
        ticker: candidate.ticker,
        companyName: candidate.companyName,
        sector: candidate.sector,
        currentPriceUsd: candidate.currentPriceUsd,
        tradability,
        eventRiskCategory: eventRisk.category,
        score: scoring.totalScore,
        confidenceScore: confidence.confidenceScore,
        rejectionReasons
      });
      continue;
    }

    suggestions.push({
      id: candidate.id,
      ticker: candidate.ticker,
      companyName: candidate.companyName,
      sector: candidate.sector,
      currentPriceUsd: candidate.currentPriceUsd,
      holdingDuration: candidate.holdingDuration,
      setupExplanation: candidate.setupExplanation,
      tradeCategory: candidate.tradeCategory,
      tradability,
      entryPlan,
      tradePlan,
      scoring,
      sizing,
      confidence,
      eventRisk,
      portfolioAssessment,
      regimeAlignment
    });
  }

  suggestions.sort((left, right) => {
    if (right.confidence.confidenceScore !== left.confidence.confidenceScore) {
      return right.confidence.confidenceScore - left.confidence.confidenceScore;
    }
    return right.scoring.totalScore - left.scoring.totalScore;
  });

  return { regime, suggestions, filteredOutCandidates, portfolioSummary };
}
