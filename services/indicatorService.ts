import { Indicators } from '../types';

/**
 * Calculates the Simple Moving Average (SMA).
 * @param data An array of numbers (e.g., closing prices).
 * @param period The period over which to calculate the SMA.
 * @returns The SMA value, or undefined if not enough data.
 */
const calculateSMA = (data: number[], period: number): number | undefined => {
  if (data.length < period) return undefined;
  const slice = data.slice(-period);
  const sum = slice.reduce((acc, val) => acc + val, 0);
  return sum / period;
};

/**
 * Calculates the Relative Strength Index (RSI).
 * @param data An array of numbers (e.g., closing prices).
 * @param period The period for the RSI calculation (typically 14).
 * @returns The RSI value, or undefined if not enough data.
 */
const calculateRSI = (data: number[], period: number = 14): number | undefined => {
  if (data.length <= period) return undefined;

  let gains = 0;
  let losses = 0;

  // Calculate initial average gains and losses
  for (let i = 1; i <= period; i++) {
    const difference = data[i] - data[i - 1];
    if (difference >= 0) {
      gains += difference;
    } else {
      losses -= difference;
    }
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  // Smooth the averages for the rest of the data
  for (let i = period + 1; i < data.length; i++) {
    const difference = data[i] - data[i - 1];
    if (difference >= 0) {
      avgGain = (avgGain * (period - 1) + difference) / period;
      avgLoss = (avgLoss * (period - 1)) / period;
    } else {
      avgGain = (avgGain * (period - 1)) / period;
      avgLoss = (avgLoss * (period - 1) - difference) / period;
    }
  }

  if (avgLoss === 0) return 100;

  const rs = avgGain / avgLoss;
  const rsi = 100 - (100 / (1 + rs));

  return rsi;
};

/**
 * Calculates Bollinger Bands.
 * @param data An array of numbers (e.g., closing prices).
 * @param period The period for the moving average (typically 20).
 * @param stdDev The number of standard deviations (typically 2).
 * @returns An object with upper, middle (SMA), and lower bands, or undefined if not enough data.
 */
const calculateBollingerBands = (data: number[], period: number = 20, stdDev: number = 2): { upper: number; middle: number; lower: number } | undefined => {
  if (data.length < period) return undefined;

  const slice = data.slice(-period);
  const middle = calculateSMA(data, period);
  if (middle === undefined) return undefined;

  const squaredDiffs = slice.map(val => Math.pow(val - middle, 2));
  const variance = squaredDiffs.reduce((acc, val) => acc + val, 0) / period;
  const standardDeviation = Math.sqrt(variance);

  const upper = middle + (standardDeviation * stdDev);
  const lower = middle - (standardDeviation * stdDev);

  return { upper, middle, lower };
};

/**
 * Calculates all technical indicators based on a series of closing prices.
 * @param closePrices An array of closing prices.
 * @returns An Indicators object.
 */
export const calculateAllIndicators = (closePrices: number[]): Indicators => {
  return {
    sma20: calculateSMA(closePrices, 20),
    sma50: calculateSMA(closePrices, 50),
    rsi14: calculateRSI(closePrices, 14),
    bollingerBands: calculateBollingerBands(closePrices, 20, 2),
  };
};