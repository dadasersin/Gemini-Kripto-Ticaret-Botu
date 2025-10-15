import React, { useState, useEffect, useRef, useCallback } from 'react';

import SettingsPanel from './components/SettingsPanel';
import PortfolioSummary from './components/PortfolioSummary';
import PerformanceChart from './components/PerformanceChart';
import InfoPanels from './components/InfoPanels';
import IndicatorPanel from './components/IndicatorPanel';
import TradeAnalytics from './components/TradeAnalytics';
import Chatbot from './components/Chatbot';
import ModeBanner from './components/ModeBanner';
import TradeNotification from './components/TradeNotification';
import { ChatBubbleIcon } from './components/icons';

import { getLatestPrice, getAvailablePairs, getKLineData } from './services/binanceService';
import { getTradeDecision } from './services/geminiService';
import { calculateAllIndicators } from './services/indicatorService';

import { INITIAL_SETTINGS, INITIAL_PORTFOLIO, REFRESH_INTERVAL_MS, DEFAULT_CRYPTO_PAIRS } from './constants';
import { Settings, Portfolio, LogEntry, LogType, ChartDataPoint, CryptoPair, KLineData, Indicators, GroundingSource, Trade, TradeDecision, TradeNotificationData } from './types';

const App: React.FC = () => {
    // State
    const [settings, setSettings] = useState<Settings>(INITIAL_SETTINGS);
    const [portfolio, setPortfolio] = useState<Portfolio>(INITIAL_PORTFOLIO);
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [botActive, setBotActive] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
    const [currentPrice, setCurrentPrice] = useState<number>(0);
    const [indicators, setIndicators] = useState<Indicators | null>(null);
    const [availablePairs, setAvailablePairs] = useState<CryptoPair[]>(DEFAULT_CRYPTO_PAIRS);
    const [isChatbotOpen, setIsChatbotOpen] = useState(false);
    const [tradeHistory, setTradeHistory] = useState<Trade[]>([]);
    const [tradeNotification, setTradeNotification] = useState<TradeNotificationData | null>(null);
    
    // Refs for intervals
    const botIntervalRef = useRef<number | null>(null);

    // Fetch available pairs on mount
    useEffect(() => {
        const fetchPairs = async () => {
            try {
                const pairs = await getAvailablePairs();
                setAvailablePairs(pairs);
            } catch (error) {
                addLog(`Kripto çiftleri alınamadı: ${error instanceof Error ? error.message : 'Bilinmeyen Hata'}`, 'danger');
            }
        };
        fetchPairs();
    }, []);

    // Function to add a new log entry
    const addLog = useCallback((message: string, type: LogType, sources?: GroundingSource[]) => {
        const timestamp = new Date().toLocaleTimeString('tr-TR');
        setLogs(prevLogs => [{ timestamp, message, type, sources }, ...prevLogs]);
    }, []);
    
    // Function to get trade decision based on selected strategy
    const getDecision = async (
        currentIndicators: Indicators,
        price: number,
        klineData: KLineData[]
    ): Promise<{ decision: TradeDecision; reason: string }> => {
        if (settings.strategy === 'Kural Tabanlı') {
            const { rsi14, sma20, sma50 } = currentIndicators;
            const { rsiBuyThreshold, rsiSellThreshold, useSmaCrossover } = settings;
            
            // SMA Crossover Logic
            if (useSmaCrossover && sma20 && sma50) {
                if (sma20 > sma50 && (klineData[klineData.length-2] && calculateAllIndicators(klineData.slice(0, -1).map(d=>d.close)).sma20! <= calculateAllIndicators(klineData.slice(0, -1).map(d=>d.close)).sma50!)) {
                    return { decision: 'BUY', reason: `Kural: SMA 20 (${sma20.toFixed(2)}), SMA 50'yi (${sma50.toFixed(2)}) yukarı kesti.` };
                }
                if (sma20 < sma50 && (klineData[klineData.length-2] && calculateAllIndicators(klineData.slice(0, -1).map(d=>d.close)).sma20! >= calculateAllIndicators(klineData.slice(0, -1).map(d=>d.close)).sma50!)) {
                    return { decision: 'SELL', reason: `Kural: SMA 20 (${sma20.toFixed(2)}), SMA 50'yi (${sma50.toFixed(2)}) aşağı kesti.` };
                }
            }

            // RSI Logic
            if (rsi14) {
                if (rsi14 < rsiBuyThreshold) {
                    return { decision: 'BUY', reason: `Kural: RSI (${rsi14.toFixed(2)}) alım eşiğinin (< ${rsiBuyThreshold}) altında.` };
                }
                if (rsi14 > rsiSellThreshold) {
                    return { decision: 'SELL', reason: `Kural: RSI (${rsi14.toFixed(2)}) satış eşiğinin (> ${rsiSellThreshold}) üzerinde.` };
                }
            }
            
            return { decision: 'HOLD', reason: 'Kural tabanlı koşullar karşılanmadı.' };

        } else { // AI-Assisted
            return getTradeDecision(settings, klineData, currentIndicators, price);
        }
    };


    // Bot's main logic loop
    const runBotLogic = useCallback(async () => {
        try {
            const price = await getLatestPrice(settings.cryptoPair.base, settings.cryptoPair.quote);
            setCurrentPrice(price);
            const klineData: KLineData[] = await getKLineData(settings.cryptoPair.base, settings.cryptoPair.quote, '1h', 100);
            const closePrices = klineData.map(d => d.close);
            const currentIndicators = calculateAllIndicators(closePrices);
            setIndicators(currentIndicators);
            const newTotalValue = portfolio.cash + portfolio.crypto * price;
            setPortfolio(prev => ({ ...prev, totalValue: newTotalValue }));
            setChartData(prev => [...prev, { time: Date.now(), value: newTotalValue }]);

            const initialInvestment = settings.initialInvestment;
            const profitPercentage = initialInvestment > 0 ? (newTotalValue - initialInvestment) / initialInvestment * 100 : 0;
            if (settings.takeProfitPercentage > 0 && profitPercentage >= settings.takeProfitPercentage && portfolio.crypto > 0) {
                const currentPortfolio = portfolio;
                addLog(`Kâr al hedefine ulaşıldı (%${settings.takeProfitPercentage}). Tüm ${settings.cryptoPair.base} satılıyor.`, 'success');
                const saleValue = currentPortfolio.crypto * price;
                const soldAmount = currentPortfolio.crypto;
                const costOfSoldCrypto = soldAmount * currentPortfolio.avgCryptoCost;
                const tradePnL = saleValue - costOfSoldCrypto;

                setPortfolio({
                    ...currentPortfolio,
                    cash: currentPortfolio.cash + saleValue,
                    crypto: 0,
                    totalValue: currentPortfolio.cash + saleValue,
                    realizedPnL: currentPortfolio.realizedPnL + tradePnL,
                    avgCryptoCost: 0
                });

                setTradeHistory(prev => [...prev, { timestamp: new Date().toLocaleTimeString('tr-TR'), type: 'SELL', price, amountCrypto: soldAmount, totalValue: saleValue, pnl: tradePnL }]);
                setTradeNotification({ type: 'SELL', amountCrypto: soldAmount, price });

                if (botIntervalRef.current) {
                    clearInterval(botIntervalRef.current);
                    botIntervalRef.current = null;
                }
                setBotActive(false);
                addLog(`Bot kâr alımı sonrası otomatik olarak durduruldu. Gerçekleşen K/Z: ${tradePnL.toFixed(2)}$`, 'success');
                return;
            }

            const { decision, reason } = await getDecision(currentIndicators, price, klineData);
            addLog(`${settings.strategy} Kararı: ${decision} - ${reason}`, 'info');

            switch (decision) {
                case 'BUY':
                    if (portfolio.cash > 10) {
                        const amountToInvest = portfolio.cash * 0.5;
                        const cryptoToBuy = amountToInvest / price;
                        
                        const newTotalCrypto = portfolio.crypto + cryptoToBuy;
                        const newTotalCost = (portfolio.crypto * portfolio.avgCryptoCost) + amountToInvest;
                        const newAvgCost = newTotalCrypto > 0 ? newTotalCost / newTotalCrypto : 0;

                        setPortfolio(prev => ({ 
                            ...prev, 
                            cash: prev.cash - amountToInvest, 
                            crypto: newTotalCrypto,
                            avgCryptoCost: newAvgCost
                        }));

                        addLog(`${amountToInvest.toFixed(2)} $ değerinde ${cryptoToBuy.toFixed(6)} ${settings.cryptoPair.base} alındı.`, 'success');
                        setTradeHistory(prev => [...prev, { timestamp: new Date().toLocaleTimeString('tr-TR'), type: 'BUY', price, amountCrypto: cryptoToBuy, totalValue: amountToInvest }]);
                        setTradeNotification({ type: 'BUY', amountCrypto: cryptoToBuy, price });
                    }
                    break;
                case 'SELL':
                    if (portfolio.crypto > 0) {
                        const amountToSell = portfolio.crypto * 0.5;
                        const saleValue = amountToSell * price;
                        
                        const costOfSoldCrypto = amountToSell * portfolio.avgCryptoCost;
                        const tradePnL = saleValue - costOfSoldCrypto;

                        setPortfolio(prev => ({ 
                            ...prev, 
                            cash: prev.cash + saleValue, 
                            crypto: prev.crypto - amountToSell,
                            realizedPnL: prev.realizedPnL + tradePnL
                        }));
                        addLog(`${amountToSell.toFixed(6)} ${settings.cryptoPair.base} satıldı, ${saleValue.toFixed(2)} $ elde edildi. Gerçekleşen K/Z: ${tradePnL.toFixed(2)}$`, 'danger');
                        setTradeHistory(prev => [...prev, { timestamp: new Date().toLocaleTimeString('tr-TR'), type: 'SELL', price, amountCrypto: amountToSell, totalValue: saleValue, pnl: tradePnL }]);
                        setTradeNotification({ type: 'SELL', amountCrypto: amountToSell, price });
                    }
                    break;
                case 'HOLD':
                    break;
            }
        } catch (error) {
            addLog(`Bot döngüsünde hata: ${error instanceof Error ? error.message : 'Bilinmeyen Hata'}`, 'danger');
        }
    }, [settings, portfolio, addLog]);

    const toggleBot = useCallback(() => {
        setIsLoading(true);
        setBotActive(prev => {
            const nextState = !prev;
            if (nextState) {
                addLog(`${settings.mode} modunda bot başlatılıyor...`, 'info');
                const initialPortfolio: Portfolio = { 
                    cash: settings.initialInvestment, 
                    crypto: 0, 
                    totalValue: settings.initialInvestment,
                    realizedPnL: 0,
                    avgCryptoCost: 0,
                 };
                setPortfolio(initialPortfolio);
                setChartData([{ time: Date.now(), value: settings.initialInvestment }]);
                setLogs([]);
                setIndicators(null);
                setTradeHistory([]);
                runBotLogic();
                botIntervalRef.current = window.setInterval(runBotLogic, REFRESH_INTERVAL_MS);
                addLog('Bot başarıyla başlatıldı.', 'success');
            } else {
                if (botIntervalRef.current) {
                    clearInterval(botIntervalRef.current);
                    botIntervalRef.current = null;
                }
                addLog('Bot durduruldu.', 'warning');
            }
            setIsLoading(false);
            return nextState;
        });
    }, [addLog, settings, runBotLogic]);

    const handleSettingsChange = (newSettings: Partial<Settings>) => {
        if (!botActive) {
            setSettings(prev => ({ ...prev, ...newSettings }));
        }
    };
    
    useEffect(() => {
        if (!botActive) {
            setPortfolio(prev => ({ ...prev, cash: settings.initialInvestment, totalValue: settings.initialInvestment + (prev.crypto * currentPrice) }));
        }
    }, [settings.initialInvestment, botActive, currentPrice]);

    // Effect to clear the trade notification after a delay
    useEffect(() => {
        if (tradeNotification) {
            const timer = setTimeout(() => {
                setTradeNotification(null);
            }, 4000); // 4 seconds
            return () => clearTimeout(timer);
        }
    }, [tradeNotification]);

    return (
        <div className="bg-gray-900 text-white min-h-screen font-sans">
            <TradeNotification notification={tradeNotification} cryptoPair={settings.cryptoPair} />
            {settings.mode === 'Gerçek' && <ModeBanner />}
            <header className="bg-gray-800/50 backdrop-blur-sm p-4 sticky top-0 z-10 border-b border-gray-700">
                <div className="container mx-auto flex justify-between items-center">
                    <h1 className="text-2xl sm:text-3xl font-bold text-primary">Gemini AI Kripto Ticaret Botu</h1>
                    <button onClick={() => setIsChatbotOpen(prev => !prev)} className="p-2 rounded-full bg-primary/20 text-primary hover:bg-primary/40 transition-colors" aria-label="AI Asistanını Aç">
                        <ChatBubbleIcon />
                    </button>
                </div>
            </header>

            <main className="container mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-6 flex flex-col">
                    <SettingsPanel settings={settings} onSettingsChange={handleSettingsChange} onToggleBot={toggleBot} botActive={botActive} isLoading={isLoading} availablePairs={availablePairs} />
                    <PortfolioSummary portfolio={portfolio} initialInvestment={settings.initialInvestment} cryptoPair={settings.cryptoPair} />
                    <IndicatorPanel indicators={indicators} currentPrice={currentPrice} />
                    <TradeAnalytics tradeHistory={tradeHistory} />
                </div>

                <div className="lg:col-span-2 space-y-6 flex flex-col">
                    <PerformanceChart data={chartData} cryptoPair={settings.cryptoPair} />
                    <InfoPanels 
                        logs={logs} 
                        cryptoPair={settings.cryptoPair} 
                        botActive={botActive}
                        tradeHistory={tradeHistory}
                    />
                </div>
            </main>
            {isChatbotOpen && <Chatbot onClose={() => setIsChatbotOpen(false)} />}
        </div>
    );
}

export default App;