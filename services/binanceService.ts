import { BinancePriceResponse, KLineRawData, KLineData, ExchangeInfoResponse, CryptoPair } from "../types";

const API_BASE_URL = 'https://api.binance.com/api/v3';

/**
 * Fetches the latest price for a given crypto pair from the Binance API.
 * @param baseAsset The base asset (e.g., 'BTC').
 * @param quoteAsset The quote asset (e.g., 'USDT').
 * @returns A promise that resolves to the latest price as a number.
 */
export const getLatestPrice = async (baseAsset: string, quoteAsset: string): Promise<number> => {
    const symbol = `${baseAsset}${quoteAsset}`;
    try {
        const response = await fetch(`${API_BASE_URL}/ticker/price?symbol=${symbol}`);
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.msg || `Ağ yanıtı ${symbol} sembolü için uygun değil`);
        }
        const data: BinancePriceResponse = await response.json();
        const price = parseFloat(data.price);
        
        if (isNaN(price)) {
            throw new Error(`Binance'ten ${symbol} için geçersiz fiyat formatı alındı`);
        }

        return price;
    } catch (error) {
        console.error(`Binance'ten ${symbol} için fiyat alınamadı:`, error);
        // Re-throw the error to be handled by the calling function.
        throw error;
    }
};

/**
 * Fetches all available USDT trading pairs from Binance.
 * @returns A promise that resolves to an array of CryptoPair objects.
 */
export const getAvailablePairs = async (): Promise<CryptoPair[]> => {
    try {
        const response = await fetch(`${API_BASE_URL}/exchangeInfo`);
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.msg || `Borsa bilgisi için ağ yanıtı uygun değil`);
        }
        const data: ExchangeInfoResponse = await response.json();
        
        const usdtPairs = data.symbols
            .filter(symbol => symbol.quoteAsset === 'USDT' && symbol.status === 'TRADING')
            .map(symbol => ({ base: symbol.baseAsset, quote: symbol.quoteAsset }));

        // Sort to bring popular coins to the top, then alphabetically
        const popular = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'DOGE', 'ADA', 'AVAX', 'SHIB', 'DOT', 'LINK', 'TRX', 'MATIC'];
        usdtPairs.sort((a, b) => {
            const aPopIndex = popular.indexOf(a.base);
            const bPopIndex = popular.indexOf(b.base);

            if (aPopIndex > -1 && bPopIndex > -1) {
                return aPopIndex - bPopIndex; // Both are popular, sort by predefined order
            }
            if (aPopIndex > -1) {
                return -1; // a is popular, b is not
            }
            if (bPopIndex > -1) {
                return 1; // b is popular, a is not
            }
            return a.base.localeCompare(b.base); // Neither is popular, sort alphabetically
        });

        return usdtPairs;
    } catch (error) {
        console.error(`Binance'ten mevcut çiftler alınamadı:`, error);
        throw new Error('Binance\'ten işlem çiftleri alınamadı.');
    }
};

/**
 * Fetches historical K-line (candlestick) data for a symbol.
 * @param baseAsset The base asset (e.g., 'BTC').
 * @param quoteAsset The quote asset (e.g., 'USDT').
 * @param interval The interval of k-lines, e.g., '1h', '4h', '1d'.
 * @param limit The number of data points to retrieve.
 * @returns A promise that resolves to an array of KLineData objects.
 */
export const getKLineData = async (
    baseAsset: string, 
    quoteAsset: string, 
    interval: string = '1h', 
    limit: number = 100
): Promise<KLineData[]> => {
    const symbol = `${baseAsset}${quoteAsset}`;
    try {
        const response = await fetch(`${API_BASE_URL}/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`);
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.msg || `Ağ yanıtı ${symbol} için K-line verilerinde uygun değil`);
        }
        const data: KLineRawData[] = await response.json();
        
        // Map raw data to a more usable format
        const formattedData: KLineData[] = data.map(kline => ({
            time: kline[0],
            open: parseFloat(kline[1]),
            high: parseFloat(kline[2]),
            low: parseFloat(kline[3]),
            close: parseFloat(kline[4]),
        }));

        return formattedData;
    } catch (error) {
        console.error(`Binance'ten ${symbol} için K-line verileri alınamadı:`, error);
        throw new Error(`Binance'ten ${symbol} için K-line verileri alınamadı.`);
    }
};