import type { PaperTradingState, PaperPosition, ProviderHealthStatus } from "@/lib/domain/types";
import type { TradingProvider } from "@/lib/providers/types";

interface AlpacaAccountResponse {
  equity: string;
  cash: string;
  buying_power: string;
}

interface AlpacaPositionResponse {
  symbol: string;
  qty: string;
  avg_entry_price: string;
  market_value?: string;
  current_price?: string;
}

interface AlpacaOrderResponse {
  id: string;
  symbol: string;
  status: string;
  side: "buy" | "sell";
  qty?: string;
  submitted_at: string;
}

export class AlpacaTradingProvider implements TradingProvider {
  constructor(
    private readonly apiKey: string,
    private readonly apiSecret: string,
    private readonly baseUrl: string
  ) {}

  private async fetchAlpaca<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        "APCA-API-KEY-ID": this.apiKey,
        "APCA-API-SECRET-KEY": this.apiSecret,
        ...(init?.headers ?? {})
      }
    });

    if (!response.ok) {
      throw new Error(`Alpaca request failed: ${response.status}`);
    }

    return (await response.json()) as T;
  }

  async getProviderStatus(): Promise<ProviderHealthStatus> {
    return {
      provider: "Alpaca Paper",
      mode: "paper",
      healthy: true,
      fallbackActive: false,
      message: "Connected to Alpaca paper trading.",
      lastRefreshedAt: new Date().toISOString()
    };
  }

  async getPaperState(): Promise<PaperTradingState> {
    const [account, positions, orders] = await Promise.all([
      this.fetchAlpaca<AlpacaAccountResponse>("/v2/account"),
      this.fetchAlpaca<AlpacaPositionResponse[]>("/v2/positions"),
      this.fetchAlpaca<AlpacaOrderResponse[]>("/v2/orders?status=open&direction=desc")
    ]);

    const normalizedPositions: PaperPosition[] = positions.map((position) => ({
      id: `alpaca-pos-${position.symbol}`,
      ticker: position.symbol,
      companyName: position.symbol,
      sector: "Provider synced",
      entryDateTime: new Date().toISOString(),
      currentPriceUsd: Number(position.current_price ?? position.avg_entry_price),
      entryPriceUsd: Number(position.avg_entry_price),
      stopLossUsd: Number((Number(position.avg_entry_price) * 0.97).toFixed(2)),
      targetUsd: Number((Number(position.avg_entry_price) * 1.04).toFixed(2)),
      quantity: Number(position.qty),
      setupType: "standard-technical",
      entryStyle: "confirmation-candle",
      marketRegimeAtEntry: "neutral",
      confidenceScore: 70,
      qualityTier: "B",
      thesisAtEntry: "Synced from Alpaca paper account.",
      estimatedAccountRiskEur: 0,
      eventRiskCategory: "safe"
    }));

    return {
      mode: "alpaca-paper",
      providerLabel: "Alpaca Paper",
      startingBalanceEur: 100,
      cashBalanceEur: Number(account.cash) / 1.08,
      equityUsd: Number(account.equity),
      buyingPowerUsd: Number(account.buying_power),
      fractionalSupported: true,
      openPositions: normalizedPositions,
      orders: orders.map((order) => ({
        id: order.id,
        symbol: order.symbol,
        status: order.status,
        side: order.side,
        qty: Number(order.qty ?? 0),
        submittedAt: order.submitted_at,
        source: "alpaca-paper"
      })),
      closedTradeIds: [],
      lastAdvancedAt: new Date().toISOString()
    };
  }

  async placePaperOrder(input: {
    symbol: string;
    quantity: number;
    notionalUsd?: number;
    side: "buy" | "sell";
  }) {
    const body =
      input.notionalUsd && input.quantity <= 0
        ? { symbol: input.symbol, notional: input.notionalUsd, side: input.side, type: "market", time_in_force: "day" }
        : { symbol: input.symbol, qty: input.quantity, side: input.side, type: "market", time_in_force: "day" };
    const response = await this.fetchAlpaca<AlpacaOrderResponse>("/v2/orders", {
      method: "POST",
      body: JSON.stringify(body)
    });
    return { id: response.id, status: response.status };
  }

  async closePaperPosition(symbol: string) {
    await this.fetchAlpaca(`/v2/positions/${symbol}`, { method: "DELETE" });
  }

  async cancelOrder(orderId: string) {
    await this.fetchAlpaca(`/v2/orders/${orderId}`, { method: "DELETE" });
  }

  supportsFractionalShares() {
    return true;
  }
}
