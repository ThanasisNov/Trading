import { AnalyticsPage } from "@/components/analytics-page";
import { getJournalEntries } from "@/lib/data/journal-service";
import { buildAnalyticsData } from "@/lib/domain/analytics";
import { getDashboardData } from "@/lib/domain/dashboard";

export default async function AnalyticsRoute() {
  const [journalEntries, dashboard] = await Promise.all([getJournalEntries(), getDashboardData()]);
  const filteredReasonCounts = dashboard.filteredOutCandidates.reduce<Record<string, number>>((acc, candidate) => {
    for (const reason of candidate.rejectionReasons) {
      acc[reason] = (acc[reason] ?? 0) + 1;
    }
    return acc;
  }, {});

  return (
    <AnalyticsPage
      data={{
        analytics: buildAnalyticsData({ journalEntries, filteredReasonCounts }),
        disclaimer:
          "Educational decision-support only. Analytics summarize mock and paper results and are not financial advice."
      }}
    />
  );
}
