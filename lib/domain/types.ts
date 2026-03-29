export type HoldingDuration = "24h" | "48h";

export type MarketStatus = "pre-market" | "open" | "after-hours" | "closed";

export type BenchmarkSymbol = "SPY" | "QQQ";

export type MarketRegime = "bullish" | "bearish" | "neutral";

export type EntryStyle =
  | "breakout-above-prior-day-high"
  | "pullback-to-support"
  | "vwap-reclaim"
  | "opening-range-breakout"
  | "confirmation-candle";

export type TradeCategory = "standard-technical" | "event-driven";

export type EventRiskCategory = "safe" | "caution" | "blocked";

export type ExitRecommendationState =
  | "Sell"
  | "Hold"
  | "Partial Take Profit"
  | "Tighten Stop"
  | "Exit Due to Time Stop"
  | "Exit Due to Stop-Loss"
  | "Exit Due to Thesis Break";

export type JournalSource = "suggested" | "paper" | "replay";

export type DataMode = "mock" | "real-market-data" | "paper-trading-connected";

export interface BudgetSettings {
  currentBudgetEur: number;
  fractionalSharesEnabled: boolean;
  riskPerTradePct: number;
  minimumRewardRiskRatio: number;
  minimumAverageVolume: number;
  minimumDollarVolume: number;
  maximumSpreadPct: number;
  maximumSlippagePct: number;
  minimumCandidateScore: number;
  minimumPriceThreshold: number;
  excludeErraticLowLiquidity: boolean;
  showWeakSetups: boolean;
  preferredBenchmark: BenchmarkSymbol;
  allowOvernightHolding: boolean;
  allowEventDrivenSetups: boolean;
  allowEarningsExposure: boolean;
  earningsBlackoutHours: number;
  macroEventBlackoutHours: number;
  maxSimultaneousPositions: number;
  maxCapitalAllocationPerTradePct: number;
  minimumCashBufferEur: number;
  maxSameSectorExposure: number;
  maxCorrelationThreshold: number;
  enableSimulationMode: boolean;
  enableReplayMode: boolean;
  showFilteredCandidates: boolean;
  lastUpdatedAt: string;
}

export interface Position {
  id: string;
  ticker: string;
  companyName: string;
  sector: string;
  entryPriceUsd: number;
  currentPriceUsd: number;
  quantity: number;
  openedAt: string;
  targetPriceUsd: number;
  stopLossPriceUsd: number;
}

export interface SuggestionHistoryRecord {
  id: string;
  recordedAt: string;
  ticker: string;
  companyName: string;
  outcome: "watchlist" | "entered" | "expired";
  note: string;
}

export interface CompletedTrade {
  id: string;
  ticker: string;
  companyName: string;
  openedAt: string;
  closedAt: string;
  entryPriceUsd: number;
  exitPriceUsd: number;
  quantity: number;
  resultPct: number;
}

export interface BudgetHistoryRecord {
  id: string;
  changedAt: string;
  previousBudgetEur: number;
  newBudgetEur: number;
  reason: string;
}

export interface MarketStatusInfo {
  status: MarketStatus;
  label: string;
  exchangeTime: string;
  canEditBudget: boolean;
  budgetEditMessage: string;
}

export interface BenchmarkSnapshot {
  symbol: BenchmarkSymbol;
  currentPriceUsd: number;
  trendDirection: number;
  recentVolatility: number;
  gapBehavior: number;
  momentumAlignment: number;
  intradayChangePct: number;
}

export interface MarketRegimeAnalysis {
  benchmark: BenchmarkSymbol;
  regime: MarketRegime;
  score: number;
  explanation: string;
  signals: Array<{
    label: string;
    value: number;
    explanation: string;
  }>;
}

export interface CandidateLiquidityMetrics {
  averageDailyVolume: number;
  dollarVolume: number;
  spreadPct: number;
  slippageEstimatePct: number;
  isErraticLowLiquidity: boolean;
}

export interface CandidateTechnicalMetrics {
  shortTermMomentum: number;
  relativeStrength: number;
  trendQuality: number;
  volumeConfirmation: number;
  volatilityQuality: number;
  structureQuality: number;
  atr14: number;
  recentSupport: number;
  recentResistance: number;
  priorDayHigh: number;
  openingRangeHigh: number;
  vwap: number;
  confirmationLevel: number;
  rangeExtensionPct: number;
}

export interface UpcomingEarningsEvent {
  ticker: string;
  scheduledAt: string;
  timing: "before-open" | "after-close";
}

export interface MacroEvent {
  id: string;
  title: string;
  type: "FOMC" | "CPI" | "NFP" | "PCE" | "GDP";
  scheduledAt: string;
  severity: "high" | "medium";
}

export interface StockSuggestion {
  id: string;
  ticker: string;
  companyName: string;
  sector: string;
  currentPriceUsd: number;
  holdingDuration: HoldingDuration;
  setupExplanation: string;
  tradeCategory: TradeCategory;
  liquidity: CandidateLiquidityMetrics;
  technicals: CandidateTechnicalMetrics;
  correlations: Record<string, number>;
}

export interface TradabilityCheck {
  passed: boolean;
  passedRules: string[];
  failedRules: string[];
  score: number;
  explanation: string;
}

export interface ScoreFactorBreakdown {
  name: string;
  weight: number;
  rawScore: number;
  weightedScore: number;
  explanation: string;
}

export interface TradeScore {
  totalScore: number;
  factorBreakdown: ScoreFactorBreakdown[];
  explanation: string;
}

export interface EntryPlan {
  style: EntryStyle;
  triggerPriceUsd: number;
  triggerLabel: string;
  rationale: string;
  extendedPenaltyApplied: boolean;
}

export interface TradePlan {
  stopLossPriceUsd: number;
  targetPriceUsd: number;
  stopDistanceUsd: number;
  targetDistanceUsd: number;
  rewardRiskRatio: number;
  explanation: string;
  meetsMinimumRewardRisk: boolean;
}

export interface RiskPositionSizing {
  riskBasedSize: number;
  cashCappedSize: number;
  finalAllowedSize: number;
  estimatedCapitalRequiredUsd: number;
  estimatedUnusedCashUsd: number;
  maxRiskEur: number;
  maxRiskUsd: number;
  estimatedRiskUsd: number;
}

export interface ConfidenceAssessment {
  confidenceScore: number;
  qualityTier: "A" | "B" | "C";
  explanation: string;
}

export interface EventRiskAssessment {
  category: EventRiskCategory;
  explanation: string;
  warnings: string[];
  earningsEvent?: UpcomingEarningsEvent;
  macroEvents: MacroEvent[];
  causedByEarnings: boolean;
  causedByMacro: boolean;
}

export interface PortfolioConstraintAssessment {
  passed: boolean;
  explanation: string;
  warnings: string[];
  blockingReasons: string[];
  projectedCashBufferEur: number;
  correlatedTickers: string[];
  sameSectorOpenPositions: number;
}

export interface RankedTradeIdea {
  id: string;
  ticker: string;
  companyName: string;
  sector: string;
  currentPriceUsd: number;
  holdingDuration: HoldingDuration;
  setupExplanation: string;
  tradeCategory: TradeCategory;
  tradability: TradabilityCheck;
  entryPlan: EntryPlan;
  tradePlan: TradePlan;
  scoring: TradeScore;
  sizing: RiskPositionSizing;
  confidence: ConfidenceAssessment;
  eventRisk: EventRiskAssessment;
  portfolioAssessment: PortfolioConstraintAssessment;
  regimeAlignment: "aligned" | "mixed" | "misaligned";
}

export interface FilteredTradeIdea {
  id: string;
  ticker: string;
  companyName: string;
  sector: string;
  currentPriceUsd: number;
  tradability: TradabilityCheck;
  eventRiskCategory?: EventRiskCategory;
  score?: number;
  confidenceScore?: number;
  rejectionReasons: string[];
}

export interface ExitRecommendation {
  positionId: string;
  ticker: string;
  state: ExitRecommendationState;
  explanation: string;
  suggestedStopLossPriceUsd?: number;
}

export interface EnrichedPosition extends Position {
  unrealizedGainLossPct: number;
  holdingDurationLabel: string;
}

export interface PortfolioSummary {
  openPositionsCount: number;
  maxAllowedPositions: number;
  warnings: string[];
  sectorExposure: Array<{ sector: string; count: number }>;
}

export interface JournalEntry {
  id: string;
  source: JournalSource;
  tradeStatus: "open" | "closed";
  ticker: string;
  companyName: string;
  sector: string;
  dateIdentified: string;
  setupType: TradeCategory;
  entryStyle: EntryStyle;
  marketRegimeAtEntry: MarketRegime;
  confidenceScore: number;
  qualityTier: "A" | "B" | "C";
  thesisAtEntry: string;
  entryTrigger: string;
  entryPriceUsd: number;
  stopLossUsd: number;
  targetUsd: number;
  positionSize: number;
  estimatedAccountRiskEur: number;
  eventRiskCategory: EventRiskCategory;
  actualExitPriceUsd?: number;
  exitDateTime?: string;
  exitReason?: string;
  realizedPnLUsd?: number;
  realizedRewardRisk?: number;
  holdDurationHours?: number;
  mfePct?: number;
  maePct?: number;
  estimatedSlippagePct?: number;
  reviewNotes?: string;
}

export interface AnalyticsKpi {
  label: string;
  value: string;
  tone?: "positive" | "negative" | "neutral";
}

export interface AnalyticsBreakdownItem {
  label: string;
  value: number;
  secondaryLabel?: string;
}

export interface AnalyticsData {
  kpis: AnalyticsKpi[];
  bestSetupTypes: AnalyticsBreakdownItem[];
  worstSetupTypes: AnalyticsBreakdownItem[];
  winRateByRegime: AnalyticsBreakdownItem[];
  winRateByEntryStyle: AnalyticsBreakdownItem[];
  filteredReasonCounts: AnalyticsBreakdownItem[];
  eventRiskPerformance: AnalyticsBreakdownItem[];
}

export interface PaperPosition {
  id: string;
  journalEntryId?: string;
  ticker: string;
  companyName: string;
  sector: string;
  entryDateTime: string;
  currentPriceUsd: number;
  entryPriceUsd: number;
  stopLossUsd: number;
  targetUsd: number;
  quantity: number;
  setupType: TradeCategory;
  entryStyle: EntryStyle;
  marketRegimeAtEntry: MarketRegime;
  confidenceScore: number;
  qualityTier: "A" | "B" | "C";
  thesisAtEntry: string;
  estimatedAccountRiskEur: number;
  eventRiskCategory: EventRiskCategory;
}

export interface ProviderHealthStatus {
  provider: string;
  mode: "mock" | "real" | "paper";
  healthy: boolean;
  fallbackActive: boolean;
  message: string;
  lastRefreshedAt: string;
}

export interface ProviderStatusSummary {
  activeDataMode: DataMode;
  marketData: ProviderHealthStatus;
  eventData: ProviderHealthStatus;
  trading: ProviderHealthStatus;
}

export interface PaperTradingState {
  mode: "mock" | "alpaca-paper";
  providerLabel: string;
  startingBalanceEur: number;
  cashBalanceEur: number;
  equityUsd: number;
  buyingPowerUsd: number;
  fractionalSupported: boolean;
  openPositions: PaperPosition[];
  orders: Array<{
    id: string;
    symbol: string;
    status: string;
    side: "buy" | "sell";
    qty: number;
    submittedAt: string;
    source: "mock" | "alpaca-paper";
  }>;
  closedTradeIds: string[];
  lastAdvancedAt: string;
}

export interface ReplayScenario {
  id: string;
  date: string;
  benchmark: BenchmarkSnapshot;
  macroEvents: MacroEvent[];
  candidates: StockSuggestion[];
}

export interface ReplayTradeResult {
  ticker: string;
  resultPct: number;
  rewardRisk: number;
  exitReason: string;
  skipped: boolean;
  skipReason?: string;
}

export interface ReplaySummary {
  ranAt: string;
  tradesTaken: number;
  tradesSkipped: number;
  winRate: number;
  expectancy: number;
  averageRewardRisk: number;
  maxDrawdown: number;
  totalPnLUsd: number;
  results: ReplayTradeResult[];
}

export interface DashboardData {
  budgetSettings: BudgetSettings;
  providerStatus: ProviderStatusSummary;
  marketStatus: MarketStatusInfo;
  marketRegime: MarketRegimeAnalysis;
  portfolioSummary: PortfolioSummary;
  suggestions: RankedTradeIdea[];
  filteredOutCandidates: FilteredTradeIdea[];
  positions: EnrichedPosition[];
  exitRecommendations: ExitRecommendation[];
  history: {
    previousSuggestions: SuggestionHistoryRecord[];
    completedTrades: CompletedTrade[];
    budgetChanges: BudgetHistoryRecord[];
  };
  paperTrading: {
    enabled: boolean;
    mode: PaperTradingState["mode"];
    providerLabel: string;
    cashBalanceEur: number;
    equityUsd: number;
    buyingPowerUsd: number;
    openPositionsCount: number;
  };
  disclaimer: string;
}

export interface JournalPageData {
  journalEntries: JournalEntry[];
  disclaimer: string;
}

export interface AnalyticsPageData {
  analytics: AnalyticsData;
  disclaimer: string;
}

export interface PaperPageData {
  providerStatus: ProviderStatusSummary;
  paperState: PaperTradingState;
  closedJournalEntries: JournalEntry[];
  disclaimer: string;
}

export interface ReplayPageData {
  replayEnabled: boolean;
  summary: ReplaySummary | null;
  disclaimer: string;
}

export interface PersistedState {
  settings: BudgetSettings;
  history: {
    budgetChanges: BudgetHistoryRecord[];
  };
  journalEntries: JournalEntry[];
  paperTrading: PaperTradingState;
  replay: {
    lastRun: ReplaySummary | null;
  };
  refreshSeed: number;
}
