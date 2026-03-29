import type {
  BudgetSettings,
  EventRiskAssessment,
  MacroEvent,
  StockSuggestion,
  UpcomingEarningsEvent
} from "@/lib/domain/types";

function hoursUntil(eventTime: string, now: Date) {
  return (new Date(eventTime).getTime() - now.getTime()) / (1000 * 60 * 60);
}

export function analyzeEventRisk(input: {
  candidate: StockSuggestion;
  settings: BudgetSettings;
  earningsEvents: UpcomingEarningsEvent[];
  macroEvents: MacroEvent[];
  now?: Date;
}): EventRiskAssessment {
  const now = input.now ?? new Date();
  const warnings: string[] = [];
  const earningsEvent = input.earningsEvents.find((event) => event.ticker === input.candidate.ticker);
  const relevantMacroEvents = input.macroEvents.filter((event) => hoursUntil(event.scheduledAt, now) >= 0);

  let category: EventRiskAssessment["category"] = "safe";
  let causedByEarnings = false;
  let causedByMacro = false;

  if (earningsEvent) {
    const hours = hoursUntil(earningsEvent.scheduledAt, now);
    if (hours >= 0 && hours <= input.settings.earningsBlackoutHours) {
      causedByEarnings = true;
      warnings.push(`Earnings scheduled ${earningsEvent.timing} within ${Math.round(hours)}h.`);
      category =
        input.candidate.tradeCategory === "event-driven" && input.settings.allowEventDrivenSetups
          ? "caution"
          : input.settings.allowEarningsExposure
            ? "caution"
            : "blocked";
    }
  }

  const closeMacroEvents = relevantMacroEvents.filter(
    (event) => hoursUntil(event.scheduledAt, now) <= input.settings.macroEventBlackoutHours
  );

  if (closeMacroEvents.length > 0) {
    causedByMacro = true;
    warnings.push(
      `${closeMacroEvents.map((event) => event.type).join(", ")} within ${input.settings.macroEventBlackoutHours}h blackout window.`
    );

    if (!input.settings.allowOvernightHolding || input.candidate.tradeCategory === "standard-technical") {
      category = category === "blocked" ? "blocked" : "caution";
    }

    if (!input.settings.allowEventDrivenSetups && input.candidate.tradeCategory === "event-driven") {
      category = "blocked";
    }
  }

  return {
    category,
    explanation:
      category === "safe"
        ? "No major earnings or macro event sits inside the current blackout windows."
        : category === "caution"
          ? "Event risk is approaching, so the setup is downgraded but still visible."
          : "Upcoming earnings or macro risk blocks the setup under the current settings.",
    warnings,
    earningsEvent,
    macroEvents: closeMacroEvents,
    causedByEarnings,
    causedByMacro
  };
}
