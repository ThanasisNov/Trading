import { runReplayAction } from "@/app/actions/dashboard-actions";
import type { ReplayPageData } from "@/lib/domain/types";

export function ReplayPage({ data }: { data: ReplayPageData }) {
  return (
    <main className="page-shell">
      <header className="hero hero-compact">
        <div>
          <p className="eyebrow">Replay</p>
          <h1>Run a simplified historical-style replay against the current rule set</h1>
        </div>
        <div className="disclaimer">{data.disclaimer}</div>
      </header>

      <section className="panel">
        <form action={runReplayAction} className="inline-form">
          <button type="submit" disabled={!data.replayEnabled}>
            Run replay
          </button>
        </form>
        {!data.replayEnabled ? <p className="muted">Replay mode is disabled in settings.</p> : null}
      </section>

      {data.summary ? (
        <>
          <section className="panel">
            <div className="summary-grid">
              <article className="stat">
                <span>Trades taken</span>
                <strong>{data.summary.tradesTaken}</strong>
              </article>
              <article className="stat">
                <span>Trades skipped</span>
                <strong>{data.summary.tradesSkipped}</strong>
              </article>
              <article className="stat">
                <span>Win rate</span>
                <strong>{data.summary.winRate}%</strong>
              </article>
              <article className="stat">
                <span>Expectancy</span>
                <strong>{data.summary.expectancy}</strong>
              </article>
              <article className="stat">
                <span>Average R/R</span>
                <strong>{data.summary.averageRewardRisk}</strong>
              </article>
              <article className="stat">
                <span>Max drawdown</span>
                <strong>{data.summary.maxDrawdown}</strong>
              </article>
            </div>
          </section>

          <section className="panel">
            <h2>Replay Results</h2>
            <div className="list-grid">
              {data.summary.results.map((result) => (
                <article key={`${result.ticker}-${result.exitReason}`} className="list-item">
                  <div className="item-row">
                    <strong>{result.ticker}</strong>
                    <span className="pill pill-neutral">{result.exitReason}</span>
                  </div>
                  <p>
                    Result {result.resultPct}% · Reward / risk {result.rewardRisk}
                  </p>
                  {result.skipReason ? <p className="muted">{result.skipReason}</p> : null}
                </article>
              ))}
            </div>
          </section>
        </>
      ) : null}
    </main>
  );
}
