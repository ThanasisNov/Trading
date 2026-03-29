# Small Budget Stock Dashboard

The app keeps the existing Stage 1 to Stage 3 structure and now supports real provider integrations with safe fallback to mock mode.

## Providers

- `Polygon` is the primary market-data provider
- `Finnhub` is the primary earnings and macro-event provider
- `Alpaca` is the primary paper-trading provider

The UI and domain logic do not depend directly on vendor SDKs. Provider access is routed through:

- [lib/providers/types.ts](/mnt/c/Users/novat/Stocks/lib/providers/types.ts)
- [lib/providers/factory.ts](/mnt/c/Users/novat/Stocks/lib/providers/factory.ts)

Concrete adapters:

- [lib/providers/polygon-provider.ts](/mnt/c/Users/novat/Stocks/lib/providers/polygon-provider.ts)
- [lib/providers/finnhub-provider.ts](/mnt/c/Users/novat/Stocks/lib/providers/finnhub-provider.ts)
- [lib/providers/alpaca-provider.ts](/mnt/c/Users/novat/Stocks/lib/providers/alpaca-provider.ts)
- [lib/providers/mock-providers.ts](/mnt/c/Users/novat/Stocks/lib/providers/mock-providers.ts)

## Environment setup

Copy `.env.example` to `.env.local` and fill in whichever providers you want to enable:

```bash
cp .env.example .env.local
```

Supported variables:

```bash
POLYGON_API_KEY=
FINNHUB_API_KEY=
ALPACA_API_KEY=
ALPACA_API_SECRET=
ALPACA_BASE_URL=https://paper-api.alpaca.markets
```

## Modes

### Mock mode

If no provider keys are set, the app runs entirely from seeded mock data and the local paper engine.

### Polygon + Finnhub mode

If `POLYGON_API_KEY` and `FINNHUB_API_KEY` are set, the app uses:

- real market candidates and benchmark inputs from Polygon
- real earnings calendar and macro-event inputs from Finnhub
- local mock paper engine unless Alpaca is also configured

### Full paper-trading mode

If `ALPACA_API_KEY` and `ALPACA_API_SECRET` are also set, the paper page and paper-order action can route to Alpaca paper trading while the journal remains local.

Live trading is not enabled by default and is not exposed in the UI.

## Real-provider behavior

### Polygon

Used for:

- top movers
- benchmark aggregates for `SPY` / `QQQ`
- ticker snapshots
- aggregate bars
- candidate normalization for regime, liquidity, scoring, entry, and stop/target inputs

### Finnhub

Used for:

- upcoming earnings
- economic calendar
- macro-event risk awareness

### Alpaca

Used for:

- paper account balance and buying power
- paper positions
- open paper orders
- paper order submission scaffolding

## Fallback and resilience

- Missing keys automatically select mock providers
- Real provider failures fall back to mock services where practical
- Provider status and active mode are shown in the UI
- All secrets remain server-side
- No API secrets are exposed to client components

## Pages

- `/` dashboard with provider/mode indicators, suggestions, exits, and settings
- `/journal` persistent local trade journal
- `/analytics` review metrics and filtered-trade breakdowns
- `/paper` paper-trading view with Alpaca-or-mock backing
- `/replay` simplified replay/backtesting view

## Commands

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run test
```

## Tests

Lightweight provider tests live in:

- [tests/provider-config.test.ts](/mnt/c/Users/novat/Stocks/tests/provider-config.test.ts)
- [tests/polygon-normalization.test.ts](/mnt/c/Users/novat/Stocks/tests/polygon-normalization.test.ts)

## Notes

- This app is informational and educational only
- It does not place live trades by default
- Rate limits, provider downtime, or invalid keys fall back to mock behavior where possible
- Spread and slippage inputs still use transparent approximations when precise real-time depth data is not available
