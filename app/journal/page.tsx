import { JournalPage } from "@/components/journal-page";
import { getJournalEntries } from "@/lib/data/journal-service";

export default async function JournalRoute() {
  const journalEntries = await getJournalEntries();
  return (
    <JournalPage
      data={{
        journalEntries,
        disclaimer:
          "Educational decision-support only. Journal entries reflect simulated or tracked ideas and are not financial advice."
      }}
    />
  );
}
