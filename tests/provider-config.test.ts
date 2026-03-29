import test from "node:test";
import assert from "node:assert/strict";

import { detectProviderAvailability } from "../lib/providers/config.ts";

test("detectProviderAvailability falls back when keys are missing", () => {
  const availability = detectProviderAvailability({
    polygonApiKey: "",
    finnhubApiKey: "",
    alpacaApiKey: "",
    alpacaApiSecret: "",
    alpacaBaseUrl: "https://paper-api.alpaca.markets"
  });

  assert.equal(availability.marketData, false);
  assert.equal(availability.eventData, false);
  assert.equal(availability.trading, false);
});

test("detectProviderAvailability enables providers when keys exist", () => {
  const availability = detectProviderAvailability({
    polygonApiKey: "polygon",
    finnhubApiKey: "finnhub",
    alpacaApiKey: "alpaca",
    alpacaApiSecret: "secret",
    alpacaBaseUrl: "https://paper-api.alpaca.markets"
  });

  assert.equal(availability.marketData, true);
  assert.equal(availability.eventData, true);
  assert.equal(availability.trading, true);
});
