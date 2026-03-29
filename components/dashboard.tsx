import type { ReactNode } from "react";

import {
  refreshDayAction,
  saveBudgetAction,
  saveTradingSettingsAction,
  takePaperTradeAction
} from "@/app/actions/dashboard-actions";
import type { DashboardData, ExitRecommendation } from "@/lib/domain/types";
import { formatCurrency, formatDateTime, formatPercent, formatShares } from "@/lib/utils/format";

const buildNumericSettings = (data: DashboardData) => [
  { name: "riskPerTradePct", label: "Risk per trade (%)", value: data.budgetSettings.riskPerTradePct, step: "0.25" },
  { name: "minimumRewardRiskRatio", label: "Min reward / risk", value: data.budgetSettings.minimumRewardRiskRatio, step: "0.1" },
  { name: "minimumAverageVolume", label: "Min average volume", value: data.budgetSettings.minimumAverageVolume, step: "100000" },
  { name: "minimumDollarVolume", label: "Min dollar volume", value: data.budgetSettings.minimumDollarVolume, step: "1000000" },
  { name: "maximumSpreadPct", label: "Max spread %", value: data.budgetSettings.maximumSpreadPct, step: "0.01" },
  { name: "maximumSlippagePct", label: "Max slippage %", value: data.budgetSettings.maximumSlippagePct, step: "0.01" },
  { name: "minimumCandidateScore", label: "Min candidate score", value: data.budgetSettings.minimumCandidateScore, step: "1" },
  { name: "minimumPriceThreshold", label: "Min price threshold", value: data.budgetSettings.minimumPriceThreshold, step: "0.1" },
  { name: "earningsBlackoutHours", label: "Earnings blackout hours", value: data.budgetSettings.earningsBlackoutHours, step: "1" },
  { name: "macroEventBlackoutHours", label: "Macro blackout hours", value: data.budgetSettings.macroEventBlackoutHours, step: "1" },
  { name: "maxSimultaneousPositions", label: "Max simultaneous positions", value: data.budgetSettings.maxSimultaneousPositions, step: "1" },
  { name: "maxCapitalAllocationPerTradePct", label: "Max capital allocation %", value: data.budgetSettings.maxCapitalAllocationPerTradePct, step: "1" },
  { name: "minimumCashBufferEur", label: "Min cash buffer (EUR)", value: data.budgetSettings.minimumCashBufferEur, step: "1" },
  { name: "maxSameSectorExposure", label: "Max same-sector exposure", value: data.budgetSettings.maxSameSectorExposure, step: "1" },
  { name: "maxCorrelationThreshold", label: "Max correlation", value: data.budgetSettings.maxCorrelationThreshold, step: "0.05" }
] as const;

const buildToggleSettings = (data: DashboardData) => [
  { name: "fractionalSharesEnabled", label: "Enable fractional shares", checked: data.budgetSettings.fractionalSharesEnabled },
  { name: "excludeErraticLowLiquidity", label: "Exclude erratic low-liquidity names", checked: data.budgetSettings.excludeErraticLowLiquidity },
  { name: "showWeakSetups", label: "Show weak setups too", checked: data.budgetSettings.showWeakSetups },
  { name: "allowOvernightHolding", label: "Allow overnight holding", checked: data.budgetSettings.allowOvernightHolding },
  { name: "allowEventDrivenSetups", label: "Allow event-driven setups", checked: data.budgetSettings.allowEventDrivenSetups },
  { name: "allowEarningsExposure", label: "Allow earnings exposure", checked: data.budgetSettings.allowEarningsExposure },
  { name: "enableSimulationMode", label: "Enable simulation mode", checked: data.budgetSettings.enableSimulationMode },
  { name: "enableReplayMode", label: "Enable replay mode", checked: data.budgetSettings.enableReplayMode },
  { name: "showFilteredCandidates", label: "Show filtered candidates", checked: data.budgetSettings.showFilteredCandidates }
] as const;

function SectionCard({
  title,
  subtitle,
  children
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>{title}</h2>
          {subtitle ? <p className="muted">{subtitle}</p> : null}
        </div>
      </div>
      {children}
    </section>
  );
}

function SummaryCards({ data }: { data: DashboardData }) {
  return (
    <div className="summary-grid">
      <article className="stat">
        <span>Data mode</span>
        <strong>{data.providerStatus.activeDataMode}</strong>
        <p className="muted">{data.providerStatus.marketData.provider}: {data.providerStatus.marketData.message}</p>
        <p className="muted">{data.providerStatus.eventData.provider}: {data.providerStatus.eventData.message}</p>
        <p className="muted">{data.providerStatus.trading.provider}: {data.providerStatus.trading.message}</p>
      </article>
      <article className="stat">
        <span>Budget</span>
        <strong>{formatCurrency(data.budgetSettings.currentBudgetEur, "EUR")}</strong>
        <p className="muted">Risk {data.budgetSettings.riskPerTradePct.toFixed(2)}% per trade</p>
      </article>
      <article className="stat">
        <span>Market</span>
        <strong>{data.marketStatus.label}</strong>
        <p className="muted">{data.marketStatus.exchangeTime}</p>
      </article>
      <article className="stat">
        <span>Regime</span>
        <strong>{data.marketRegime.regime}</strong>
        <p className="muted">{data.marketRegime.explanation}</p>
      </article>
      <article className="stat">
        <span>Portfolio</span>
        <strong>
          {data.portfolioSummary.openPositionsCount}/{data.portfolioSummary.maxAllowedPositions}
        </strong>
        <p className="muted">{data.portfolioSummary.warnings[0] ?? "No major portfolio warning right now."}</p>
      </article>
      <article className="stat">
        <span>Paper cash</span>
        <strong>{formatCurrency(data.paperTrading.cashBalanceEur, "EUR")}</strong>
        <p className="muted">
          {data.paperTrading.enabled
            ? `${data.paperTrading.providerLabel} · ${data.paperTrading.openPositionsCount} open paper positions`
            : "Simulation mode disabled"}
        </p>
      </article>
    </div>
  );
}

function SuggestionCards({ data }: { data: DashboardData }) {
  return (
    <SectionCard
      title="Today's Buy Suggestions"
      subtitle="Stage 3 suggestions now consider events, portfolio conflicts, and simulation eligibility"
    >
      <div className="suggestions-grid">
        {data.suggestions.length === 0 ? <p>No suggestions passed the current filters.</p> : null}
        {data.suggestions.map((suggestion, index) => (
          <article key={suggestion.id} className="suggestion-card">
            <div className="item-row">
              <div>
                <p className="eyebrow card-eyebrow">Rank #{index + 1}</p>
                <h3>
                  {suggestion.ticker} <span>{suggestion.companyName}</span>
                </h3>
                <p className="muted">
                  {suggestion.sector} · {suggestion.tradeCategory}
                </p>
              </div>
              <div className="badge-stack">
                <span className={`pill pill-${suggestion.eventRisk.category}`}>{suggestion.eventRisk.category}</span>
                <span className={`pill pill-tier-${suggestion.confidence.qualityTier.toLowerCase()}`}>
                  Tier {suggestion.confidence.qualityTier}
                </span>
              </div>
            </div>

            <div className="metrics-grid">
              <div className="metric-box">
                <span>Current</span>
                <strong>{formatCurrency(suggestion.currentPriceUsd, "USD")}</strong>
              </div>
              <div className="metric-box">
                <span>Score</span>
                <strong>{suggestion.scoring.totalScore}/100</strong>
              </div>
              <div className="metric-box">
                <span>Confidence</span>
                <strong>{suggestion.confidence.confidenceScore}/100</strong>
              </div>
              <div className="metric-box">
                <span>Reward / risk</span>
                <strong>{suggestion.tradePlan.rewardRiskRatio.toFixed(2)}x</strong>
              </div>
            </div>

            <p>{suggestion.setupExplanation}</p>

            <div className="detail-grid">
              <div className="detail-box">
                <h4>Entry</h4>
                <p>{suggestion.entryPlan.style}</p>
                <p>Trigger {formatCurrency(suggestion.entryPlan.triggerPriceUsd, "USD")}</p>
                <p className="muted">{suggestion.entryPlan.rationale}</p>
              </div>
              <div className="detail-box">
                <h4>Trade Plan</h4>
                <p>Stop {formatCurrency(suggestion.tradePlan.stopLossPriceUsd, "USD")}</p>
                <p>Target {formatCurrency(suggestion.tradePlan.targetPriceUsd, "USD")}</p>
                <p>Risk {formatCurrency(suggestion.sizing.estimatedRiskUsd, "USD")}</p>
                <p className="muted">{suggestion.tradePlan.explanation}</p>
              </div>
              <div className="detail-box">
                <h4>Sizing</h4>
                <p>
                  Final size {formatShares(suggestion.sizing.finalAllowedSize, data.budgetSettings.fractionalSharesEnabled)}
                </p>
                <p>Capital {formatCurrency(suggestion.sizing.estimatedCapitalRequiredUsd, "USD")}</p>
                <p>Unused cash {formatCurrency(suggestion.sizing.estimatedUnusedCashUsd, "USD")}</p>
                <p className="muted">Max account risk {formatCurrency(suggestion.sizing.maxRiskEur, "EUR")}</p>
              </div>
            </div>

            <div className="detail-grid">
              <div className="detail-box">
                <h4>Event Risk</h4>
                <p>{suggestion.eventRisk.explanation}</p>
                <p className="muted">
                  {suggestion.eventRisk.warnings.join(" ") || "No nearby earnings or macro warning."}
                </p>
                {suggestion.eventRisk.earningsEvent ? (
                  <p className="muted">Earnings: {formatDateTime(suggestion.eventRisk.earningsEvent.scheduledAt)}</p>
                ) : null}
              </div>
              <div className="detail-box">
                <h4>Portfolio Rules</h4>
                <p>{suggestion.portfolioAssessment.explanation}</p>
                <p className="muted">
                  Cash buffer after trade {formatCurrency(suggestion.portfolioAssessment.projectedCashBufferEur, "EUR")}
                </p>
                <p className="muted">
                  Correlated names: {suggestion.portfolioAssessment.correlatedTickers.join(", ") || "None"}
                </p>
              </div>
              <div className="detail-box">
                <h4>Paper Trading</h4>
                <p>{suggestion.confidence.explanation}</p>
                <form action={takePaperTradeAction} className="inline-form">
                  <input type="hidden" name="suggestionId" value={suggestion.id} />
                  <button type="submit" disabled={!data.budgetSettings.enableSimulationMode}>
                    Take in paper mode
                  </button>
                </form>
              </div>
            </div>

            <div className="factor-grid">
              {suggestion.scoring.factorBreakdown.map((factor) => (
                <article key={factor.name} className="factor-card">
                  <strong>{factor.name}</strong>
                  <span>
                    {factor.rawScore}/100 · {factor.weightedScore.toFixed(2)}
                  </span>
                  <p className="muted">{factor.explanation}</p>
                </article>
              ))}
            </div>
          </article>
        ))}
      </div>
    </SectionCard>
  );
}

function FilteredCandidatesSection({ data }: { data: DashboardData }) {
  if (!data.budgetSettings.showFilteredCandidates) {
    return null;
  }

  return (
    <SectionCard title="Filtered-Out Candidates" subtitle="Transparency for why trades were rejected">
      <div className="list-grid">
        {data.filteredOutCandidates.map((candidate) => (
          <article key={candidate.id} className="list-item">
            <div className="item-row">
              <strong>
                {candidate.ticker} <span>{candidate.companyName}</span>
              </strong>
              <span className="pill pill-closed">Filtered</span>
            </div>
            <p className="muted">{candidate.sector}</p>
            <p>Reasons: {candidate.rejectionReasons.join(", ")}</p>
            <p className="muted">
              Score {candidate.score ?? "n/a"} / Confidence {candidate.confidenceScore ?? "n/a"} / Event{" "}
              {candidate.eventRiskCategory ?? "n/a"}
            </p>
          </article>
        ))}
      </div>
    </SectionCard>
  );
}

function ExitRecommendationCard({
  recommendation,
  position
}: {
  recommendation: ExitRecommendation;
  position: DashboardData["positions"][number];
}) {
  return (
    <article className="list-item">
      <div className="item-row">
        <strong>{recommendation.ticker}</strong>
        <span className="pill pill-caution">{recommendation.state}</span>
      </div>
      <p>{recommendation.explanation}</p>
      <p className="muted">
        Current {formatCurrency(position.currentPriceUsd, "USD")} · Entry {formatCurrency(position.entryPriceUsd, "USD")}
      </p>
      {recommendation.suggestedStopLossPriceUsd ? (
        <p className="muted">Suggested stop {formatCurrency(recommendation.suggestedStopLossPriceUsd, "USD")}</p>
      ) : null}
    </article>
  );
}

function OpenPositionsSection({ data }: { data: DashboardData }) {
  return (
    <div className="split-grid">
      <SectionCard title="Open Positions" subtitle="Tracked positions outside paper trading">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ticker</th>
                <th>Sector</th>
                <th>Current</th>
                <th>P/L</th>
                <th>Held</th>
              </tr>
            </thead>
            <tbody>
              {data.positions.map((position) => (
                <tr key={position.id}>
                  <td>{position.ticker}</td>
                  <td>{position.sector}</td>
                  <td>{formatCurrency(position.currentPriceUsd, "USD")}</td>
                  <td className={position.unrealizedGainLossPct >= 0 ? "gain" : "loss"}>
                    {formatPercent(position.unrealizedGainLossPct)}
                  </td>
                  <td>{position.holdingDurationLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard title="Exit Management" subtitle="Expanded Stage 3 exit states">
        <div className="list-grid">
          {data.exitRecommendations.map((recommendation) => {
            const position = data.positions.find((item) => item.id === recommendation.positionId);
            return position ? (
              <ExitRecommendationCard
                key={recommendation.positionId}
                recommendation={recommendation}
                position={position}
              />
            ) : null;
          })}
        </div>
      </SectionCard>
    </div>
  );
}

function SettingsSection({ data }: { data: DashboardData }) {
  const numericSettings = buildNumericSettings(data);
  const toggleSettings = buildToggleSettings(data);

  return (
    <SectionCard title="Stage 3 Settings" subtitle="Risk, event, portfolio, and simulation controls">
      <div className="settings-layout">
        <form action={saveBudgetAction} className="stack">
          <label htmlFor="budget">Budget (EUR)</label>
          <input
            id="budget"
            name="budget"
            type="number"
            min="1"
            step="0.01"
            defaultValue={data.budgetSettings.currentBudgetEur}
            disabled={!data.marketStatus.canEditBudget}
          />
          <button type="submit" disabled={!data.marketStatus.canEditBudget}>
            Save budget
          </button>
          <p className="muted">{data.marketStatus.budgetEditMessage}</p>
        </form>

        <form action={saveTradingSettingsAction} className="settings-form">
          <div className="settings-grid">
            {numericSettings.map((setting) => (
              <label key={setting.name} className="stack">
                <span>{setting.label}</span>
                <input name={setting.name} type="number" step={setting.step} defaultValue={setting.value} />
              </label>
            ))}

            <label className="stack">
              <span>Preferred benchmark</span>
              <select name="preferredBenchmark" defaultValue={data.budgetSettings.preferredBenchmark}>
                <option value="SPY">SPY</option>
                <option value="QQQ">QQQ</option>
              </select>
            </label>
          </div>

          <div className="toggle-row">
            {toggleSettings.map((setting) => (
              <label key={setting.name} className="toggle">
                <input name={setting.name} type="checkbox" defaultChecked={setting.checked} />
                {setting.label}
              </label>
            ))}
          </div>

          <button type="submit">Save trading settings</button>
        </form>

        <form action={refreshDayAction} className="stack">
          <p className="muted">
            Mock refresh rotates scores, benchmark drift, event proximity, and paper trade day progression inputs.
          </p>
          <button type="submit">Refresh market day</button>
        </form>
      </div>
    </SectionCard>
  );
}

function HistorySection({ data }: { data: DashboardData }) {
  return (
    <SectionCard title="Recent History" subtitle="Previous suggestions, completed trades, and budget changes">
      <div className="history-grid">
        <div className="history-block">
          <h3>Previous suggestions</h3>
          {data.history.previousSuggestions.map((item) => (
            <article key={item.id} className="history-item">
              <strong>{item.ticker}</strong>
              <p className="muted">{item.note}</p>
            </article>
          ))}
        </div>
        <div className="history-block">
          <h3>Completed trades</h3>
          {data.history.completedTrades.map((item) => (
            <article key={item.id} className="history-item">
              <strong>{item.ticker}</strong>
              <p className={item.resultPct >= 0 ? "gain" : "loss"}>{formatPercent(item.resultPct)}</p>
            </article>
          ))}
        </div>
        <div className="history-block">
          <h3>Budget changes</h3>
          {data.history.budgetChanges.map((item) => (
            <article key={item.id} className="history-item">
              <strong>{formatDateTime(item.changedAt)}</strong>
              <p className="muted">
                {formatCurrency(item.previousBudgetEur, "EUR")} to {formatCurrency(item.newBudgetEur, "EUR")}
              </p>
            </article>
          ))}
        </div>
      </div>
    </SectionCard>
  );
}

export function Dashboard({ data }: { data: DashboardData }) {
  return (
    <main className="page-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Stage 3 Advanced Support</p>
          <h1>Short-term US stock ideas with event, portfolio, journal, and replay support</h1>
          <p className="hero-copy">
            Stage 3 adds event-risk awareness, portfolio constraints, expanded exits, paper trading, replay,
            and a persistent journal while keeping the app educational and fully non-executing.
          </p>
        </div>
        <div className="disclaimer">{data.disclaimer}</div>
      </header>

      <SummaryCards data={data} />
      <SuggestionCards data={data} />
      <OpenPositionsSection data={data} />
      <FilteredCandidatesSection data={data} />
      <SettingsSection data={data} />
      <HistorySection data={data} />
    </main>
  );
}
