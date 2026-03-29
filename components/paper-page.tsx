import { advancePaperDayAction } from "@/app/actions/dashboard-actions";
import type { PaperPageData } from "@/lib/domain/types";
import { formatCurrency, formatDateTime } from "@/lib/utils/format";

export function PaperPage({ data }: { data: PaperPageData }) {
  return (
    <main className="page-shell">
      <header className="hero hero-compact">
        <div>
          <p className="eyebrow">Paper Trading</p>
          <h1>Take ideas in simulation mode and review the paper portfolio separately</h1>
        </div>
        <div className="disclaimer">{data.disclaimer}</div>
      </header>

      <section className="panel">
        <div className="summary-grid">
          <article className="stat">
            <span>Trading mode</span>
            <strong>{data.providerStatus.trading.provider}</strong>
          </article>
          <article className="stat">
            <span>Starting balance</span>
            <strong>{formatCurrency(data.paperState.startingBalanceEur, "EUR")}</strong>
          </article>
          <article className="stat">
            <span>Cash balance</span>
            <strong>{formatCurrency(data.paperState.cashBalanceEur, "EUR")}</strong>
          </article>
          <article className="stat">
            <span>Equity</span>
            <strong>{formatCurrency(data.paperState.equityUsd, "USD")}</strong>
          </article>
          <article className="stat">
            <span>Buying power</span>
            <strong>{formatCurrency(data.paperState.buyingPowerUsd, "USD")}</strong>
          </article>
          <article className="stat">
            <span>Open positions</span>
            <strong>{data.paperState.openPositions.length}</strong>
          </article>
          <article className="stat">
            <span>Last advance</span>
            <strong>{formatDateTime(data.paperState.lastAdvancedAt)}</strong>
          </article>
        </div>
        <form action={advancePaperDayAction} className="inline-form">
          <button type="submit" disabled={data.paperState.mode !== "mock"}>
            Advance simulated day
          </button>
        </form>
        <p className="muted">{data.providerStatus.trading.message}</p>
      </section>

      <div className="split-grid">
        <section className="panel">
          <h2>Open Paper Positions</h2>
          <div className="list-grid">
            {data.paperState.openPositions.length === 0 ? <p>No open paper positions.</p> : null}
            {data.paperState.openPositions.map((position) => (
              <article key={position.id} className="list-item">
                <div className="item-row">
                  <strong>{position.ticker}</strong>
                  <span className="pill pill-tier-b">{position.qualityTier}</span>
                </div>
                <p>Entry {formatCurrency(position.entryPriceUsd, "USD")}</p>
                <p>Current {formatCurrency(position.currentPriceUsd, "USD")}</p>
                <p>Target {formatCurrency(position.targetUsd, "USD")}</p>
                <p>Stop {formatCurrency(position.stopLossUsd, "USD")}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>Open Orders</h2>
          <div className="list-grid">
            {data.paperState.orders.length === 0 ? <p>No open paper orders.</p> : null}
            {data.paperState.orders.map((order) => (
              <article key={order.id} className="list-item">
                <div className="item-row">
                  <strong>{order.symbol}</strong>
                  <span className="pill pill-caution">{order.status}</span>
                </div>
                <p>
                  {order.side} {order.qty} · {formatDateTime(order.submittedAt)}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>Closed Paper Trades</h2>
          <div className="list-grid">
            {data.closedJournalEntries.map((entry) => (
              <article key={entry.id} className="list-item">
                <div className="item-row">
                  <strong>{entry.ticker}</strong>
                  <span className="pill pill-neutral">{entry.exitReason ?? "Closed"}</span>
                </div>
                <p>
                  Exit {entry.actualExitPriceUsd ? formatCurrency(entry.actualExitPriceUsd, "USD") : "n/a"} · P/L{" "}
                  {typeof entry.realizedPnLUsd === "number" ? formatCurrency(entry.realizedPnLUsd, "USD") : "n/a"}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
