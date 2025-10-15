import React from 'react';
import { Trade } from '../types';
import { CalculatorIcon } from './icons';

interface TradeAnalyticsProps {
  tradeHistory: Trade[];
}

const Stat: React.FC<{ label: string; value: string | number; valueClassName?: string }> = ({ label, value, valueClassName = 'text-white' }) => (
    <div className={`flex justify-between items-center text-sm py-1.5`}>
        <span className="text-gray-400">{label}</span>
        <span className={`font-bold ${valueClassName}`}>{value}</span>
    </div>
);

const TradeAnalytics: React.FC<TradeAnalyticsProps> = ({ tradeHistory }) => {
    const sellTrades = tradeHistory.filter(t => t.type === 'SELL' && t.pnl !== undefined);
    
    const winningTrades = sellTrades.filter(t => t.pnl! > 0);
    const losingTrades = sellTrades.filter(t => t.pnl! < 0);

    const winRate = sellTrades.length > 0 ? (winningTrades.length / sellTrades.length) * 100 : 0;
    
    const totalProfit = winningTrades.reduce((acc, t) => acc + t.pnl!, 0);
    const totalLoss = losingTrades.reduce((acc, t) => acc + t.pnl!, 0);

    const profitFactor = totalLoss !== 0 ? Math.abs(totalProfit / totalLoss) : (totalProfit > 0 ? Infinity : 0);
    
    const avgWin = winningTrades.length > 0 ? totalProfit / winningTrades.length : 0;
    const avgLoss = losingTrades.length > 0 ? totalLoss / losingTrades.length : 0;


    return (
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
            <h2 className="text-2xl font-bold mb-4 flex items-center text-primary">
                <CalculatorIcon />
                <span className="ml-2">İşlem Analizi</span>
            </h2>
            {sellTrades.length === 0 ? (
                <p className="text-gray-500 text-center py-4">Analiz için tamamlanmış satış işlemi bekleniyor.</p>
            ) : (
                <div className="space-y-1">
                    <Stat label="Toplam Satış İşlemi" value={sellTrades.length} />
                    <Stat label="Kazanan İşlemler" value={winningTrades.length} valueClassName="text-success" />
                    <Stat label="Kaybeden İşlemler" value={losingTrades.length} valueClassName="text-danger" />
                    <Stat label="Kazanma Oranı" value={`${winRate.toFixed(2)}%`} />
                    <Stat label="Profit Faktörü" value={profitFactor === Infinity ? '∞' : profitFactor.toFixed(2)} />
                    <hr className="border-gray-700 my-2" />
                    <Stat label="Ort. Kazanç/İşlem" value={`$${avgWin.toFixed(2)}`} valueClassName="text-success" />
                    <Stat label="Ort. Kayıp/İşlem" value={`$${Math.abs(avgLoss).toFixed(2)}`} valueClassName="text-danger" />
                </div>
            )}
        </div>
    );
};

export default TradeAnalytics;
