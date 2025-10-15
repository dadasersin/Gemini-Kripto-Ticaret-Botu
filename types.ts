export type RiskLevel = 'Düşük' | 'Orta' | 'Yüksek';

export interface CryptoPair {
  base: string;
  quote: string;
}

export interface Settings {
  cryptoPair: CryptoPair;
  initialInvestment: number;
  riskLevel: RiskLevel;
  takeProfitPercentage: number;
  mode: 'Demo' | 'Gerçek';
  strategy: 'AI Destekli' | 'Kural Tabanlı';
  rsiBuyThreshold: number;
  rsiSellThreshold: number;
  useSmaCrossover: boolean;
}

export interface Portfolio {
  cash: number;
  crypto: number;
  totalValue: number;
  realizedPnL: number;
  avgCryptoCost: number;
}

export type LogType = 'info' | 'success' | 'danger' | 'warning';

export interface GroundingSource {
    uri: string;
    title: string;
}

export interface LogEntry {
  timestamp: string;
  message: string;
  type: LogType;
  sources?: GroundingSource[];
}

export interface ChartDataPoint {
  time: number;
  value: number;
}

export interface Trade {
  timestamp: string;
  type: 'BUY' | 'SELL';
  price: number;
  amountCrypto: number;
  totalValue: number;
  pnl?: number;
}

export interface TradeNotificationData {
    type: 'BUY' | 'SELL';
    amountCrypto: number;
    price: number;
}


// For binanceService.ts
export interface BinancePriceResponse {
  symbol: string;
  price: string;
}

export type KLineRawData = [
    number, // Open time
    string, // Open
    string, // High
    string, // Low
    string, // Close
    string, // Volume
    number, // Close time
    string, // Quote asset volume
    number, // Number of trades
    string, // Taker buy base asset volume
    string, // Taker buy quote asset volume
    string  // Ignore
];

export interface KLineData {
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
}

export interface ExchangeInfoResponse {
    symbols: {
        symbol: string;
        status: string;
        baseAsset: string;
        quoteAsset: string;
    }[];
}

// For indicatorService.ts
export interface Indicators {
    sma20?: number;
    sma50?: number;
    rsi14?: number;
    bollingerBands?: {
        upper: number;
        middle: number;
        lower: number;
    };
}

// For geminiService.ts
export type TradeDecision = 'BUY' | 'SELL' | 'HOLD';

export interface GeminiTradeDecisionResponse {
    decision: TradeDecision;
    reason: string;
}

export interface NewsItem {
    title: string;
    summary: string;
    source: string;
    url: string;
}

export interface MarketAnalysis {
  sentiment: 'Boğa' | 'Ayı' | 'Nötr';
  summary: string;
  supportLevel: number;
  resistanceLevel: number;
}
