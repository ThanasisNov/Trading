import { PaperPage } from "@/components/paper-page";
import { getJournalEntries } from "@/lib/data/journal-service";
import { getPaperTradingState } from "@/lib/data/paper-service";
import { getProviderStatusSummary } from "@/lib/providers/factory";

export default async function PaperRoute() {
  const [paperState, journalEntries, providerStatus] = await Promise.all([
    getPaperTradingState(),
    getJournalEntries(),
    getProviderStatusSummary()
  ]);
  return (
    <PaperPage
      data={{
        providerStatus,
        paperState,
        closedJournalEntries: journalEntries.filter(
          (entry) => entry.source === "paper" && entry.tradeStatus === "closed"
        ),
        disclaimer:
          "Educational decision-support only. Paper trading is simulated and does not place real orders."
      }}
    />
  );
}
