
import { Settings, Portfolio, CryptoPair } from './types';

// Keep a few popular pairs as a default/fallback
export const DEFAULT_CRYPTO_PAIRS: CryptoPair[] = [
  { base: 'BTC', quote: 'USDT' },
  { base: 'ETH', quote: 'USDT' },
  { base: 'SOL', quote: 'USDT' },
];

export const RISK_LEVELS = ['Düşük', 'Orta', 'Yüksek'] as const;

export const INITIAL_SETTINGS: Settings = {
  cryptoPair: DEFAULT_CRYPTO_PAIRS[0],
  initialInvestment: 10000,
  riskLevel: 'Orta',
  takeProfitPercentage: 10,
  mode: 'Demo',
  strategy: 'AI Destekli',
  rsiBuyThreshold: 30,
  rsiSellThreshold: 70,
  useSmaCrossover: true,
};

export const INITIAL_PORTFOLIO: Portfolio = {
  cash: INITIAL_SETTINGS.initialInvestment,
  crypto: 0,
  totalValue: INITIAL_SETTINGS.initialInvestment,
  realizedPnL: 0,
  avgCryptoCost: 0,
};

export const REFRESH_INTERVAL_MS = 7000;