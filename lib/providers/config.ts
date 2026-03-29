export interface ProviderEnvConfig {
  polygonApiKey?: string;
  finnhubApiKey?: string;
  alpacaApiKey?: string;
  alpacaApiSecret?: string;
  alpacaBaseUrl: string;
}

export function getProviderEnvConfig(env: NodeJS.ProcessEnv = process.env): ProviderEnvConfig {
  return {
    polygonApiKey: env.POLYGON_API_KEY,
    finnhubApiKey: env.FINNHUB_API_KEY,
    alpacaApiKey: env.ALPACA_API_KEY,
    alpacaApiSecret: env.ALPACA_API_SECRET,
    alpacaBaseUrl: env.ALPACA_BASE_URL ?? "https://paper-api.alpaca.markets"
  };
}

export function detectProviderAvailability(config = getProviderEnvConfig()) {
  return {
    marketData: Boolean(config.polygonApiKey),
    eventData: Boolean(config.finnhubApiKey),
    trading: Boolean(config.alpacaApiKey && config.alpacaApiSecret),
    alpacaBaseUrl: config.alpacaBaseUrl
  };
}
