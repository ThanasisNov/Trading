import { ReplayPage } from "@/components/replay-page";
import { getReplaySummary } from "@/lib/data/replay-service";
import { getSettings } from "@/lib/data/settings-service";

export default async function ReplayRoute() {
  const [settings, summary] = await Promise.all([getSettings(), getReplaySummary()]);
  return (
    <ReplayPage
      data={{
        replayEnabled: settings.enableReplayMode,
        summary,
        disclaimer:
          "Educational decision-support only. Replay results are simplified simulations built from seeded historical-like data."
      }}
    />
  );
}
