import type { AnalyticsBreakdownItem, AnalyticsPageData } from "@/lib/domain/types";

export function AnalyticsPage({ data }: { data: AnalyticsPageData }) {
  const sections: Array<{ title: string; items: AnalyticsBreakdownItem[] }> = [
    { title: "Best setup types", items: data.analytics.bestSetupTypes },
    { title: "Worst setup types", items: data.analytics.worstSetupTypes },
    { title: "Win rate by regime", items: data.analytics.winRateByRegime },
    { title: "Win rate by entry style", items: data.analytics.winRateByEntryStyle },
    { title: "Filtered trades by reason", items: data.analytics.filteredReasonCounts },
    { title: "Event-risk performance", items: data.analytics.eventRiskPerformance }
  ];

  return (
    <main className="page-shell">
      <header className="hero hero-compact">
        <div>
          <p className="eyebrow">Analytics</p>
          <h1>Study what works, what fails, and where filters are doing their job</h1>
        </div>
        <div className="disclaimer">{data.disclaimer}</div>
      </header>

      <section className="panel">
        <div className="summary-grid">
          {data.analytics.kpis.map((kpi) => (
            <article key={kpi.label} className={`stat ${kpi.tone ? `stat-${kpi.tone}` : ""}`}>
              <span>{kpi.label}</span>
              <strong>{kpi.value}</strong>
            </article>
          ))}
        </div>
      </section>

      <div className="split-grid">
        {sections.map((section) => (
          <section key={section.title} className="panel">
            <h2>{section.title}</h2>
            <div className="chart-list">
              {section.items.map((item) => (
                <div key={item.label} className="chart-row">
                  <div className="item-row">
                    <strong>{item.label}</strong>
                    <span>{item.secondaryLabel ?? `${item.value}%`}</span>
                  </div>
                  <div className="chart-bar">
                    <div className="chart-fill" style={{ width: `${Math.min(100, item.value)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
