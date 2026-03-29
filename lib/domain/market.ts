import type { MarketStatusInfo } from "@/lib/domain/types";

const exchangeFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  weekday: "short",
  month: "short",
  day: "numeric"
});

function getExchangeParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    weekday: "short"
  }).formatToParts(date);

  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const hour = Number(values.hour);
  const minute = Number(values.minute);
  const weekday = values.weekday;

  return { hour, minute, weekday };
}

export function getMarketStatusInfo(now: Date = new Date()): MarketStatusInfo {
  const { hour, minute, weekday } = getExchangeParts(now);
  const currentMinutes = hour * 60 + minute;
  const isWeekday = !["Sat", "Sun"].includes(weekday);

  let status: MarketStatusInfo["status"] = "closed";

  if (isWeekday && currentMinutes >= 240 && currentMinutes < 570) {
    status = "pre-market";
  } else if (isWeekday && currentMinutes >= 570 && currentMinutes < 960) {
    status = "open";
  } else if (isWeekday && currentMinutes >= 960 && currentMinutes < 1200) {
    status = "after-hours";
  }

  const canEditBudget = status === "closed" || status === "pre-market";

  return {
    status,
    label: status.replace("-", " "),
    exchangeTime: exchangeFormatter.format(now),
    canEditBudget,
    budgetEditMessage: canEditBudget
      ? "Budget edits are allowed before the regular session starts."
      : "Budget edits are locked during the regular session and after-hours for this MVP."
  };
}
