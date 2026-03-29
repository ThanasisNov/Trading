import { saveJournalReviewAction } from "@/app/actions/dashboard-actions";
import type { JournalPageData } from "@/lib/domain/types";
import { formatCurrency, formatDateTime } from "@/lib/utils/format";

export function JournalPage({ data }: { data: JournalPageData }) {
  return (
    <main className="page-shell">
      <header className="hero hero-compact">
        <div>
          <p className="eyebrow">Trade Journal</p>
          <h1>Review the full lifecycle of suggested, paper, and replay trades</h1>
        </div>
        <div className="disclaimer">{data.disclaimer}</div>
      </header>

      <section className="panel">
        <div className="list-grid">
          {data.journalEntries.map((entry) => (
            <article key={entry.id} className="journal-card">
              <div className="item-row">
                <div>
                  <h3>
                    {entry.ticker} <span>{entry.companyName}</span>
                  </h3>
                  <p className="muted">
                    {entry.source} · {entry.tradeStatus} · {entry.entryStyle}
                  </p>
                </div>
                <span className={`pill pill-tier-${entry.qualityTier.toLowerCase()}`}>Tier {entry.qualityTier}</span>
              </div>
              <div className="detail-grid">
                <div className="detail-box">
                  <p>Identified {formatDateTime(entry.dateIdentified)}</p>
                  <p>Entry {formatCurrency(entry.entryPriceUsd, "USD")}</p>
                  <p>Stop {formatCurrency(entry.stopLossUsd, "USD")}</p>
                  <p>Target {formatCurrency(entry.targetUsd, "USD")}</p>
                </div>
                <div className="detail-box">
                  <p>Confidence {entry.confidenceScore}/100</p>
                  <p>Risk {formatCurrency(entry.estimatedAccountRiskEur, "EUR")}</p>
                  <p>Event risk {entry.eventRiskCategory}</p>
                  <p>Regime {entry.marketRegimeAtEntry}</p>
                </div>
                <div className="detail-box">
                  <p>Exit {entry.exitReason ?? "Open"}</p>
                  <p>Exit price {entry.actualExitPriceUsd ? formatCurrency(entry.actualExitPriceUsd, "USD") : "Open"}</p>
                  <p>Realized P/L {typeof entry.realizedPnLUsd === "number" ? formatCurrency(entry.realizedPnLUsd, "USD") : "Open"}</p>
                  <p>Hold {entry.holdDurationHours ? `${entry.holdDurationHours}h` : "Open"}</p>
                </div>
              </div>
              <p>{entry.thesisAtEntry}</p>
              <form action={saveJournalReviewAction} className="stack">
                <input type="hidden" name="entryId" value={entry.id} />
                <label htmlFor={`notes-${entry.id}`}>Review notes</label>
                <textarea
                  id={`notes-${entry.id}`}
                  name="reviewNotes"
                  defaultValue={entry.reviewNotes ?? ""}
                  rows={3}
                />
                <button type="submit">Save note</button>
              </form>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
