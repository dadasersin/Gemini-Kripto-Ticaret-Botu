
import React from 'react';
import { Portfolio, CryptoPair } from '../types';
import { TrendUpIcon, TrendDownIcon, WalletIcon, ReceiptIcon } from './icons';

interface PortfolioSummaryProps {
  portfolio: Portfolio;
  initialInvestment: number;
  cryptoPair: CryptoPair;
}

const StatCard: React.FC<{ title: string; value: string; children?: React.ReactNode; className?: string }> = ({ title, value, children, className = '' }) => (
    <div className={`bg-gray-700 p-4 rounded-md ${className}`}>
        <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">{title}</p>
            {children}
        </div>
        <p className="text-2xl font-semibold mt-1">{value}</p>
    </div>
);

const PortfolioSummary: React.FC<PortfolioSummaryProps> = ({ portfolio, initialInvestment, cryptoPair }) => {
  const totalPnl = portfolio.totalValue - initialInvestment;
  const totalPnlPercent = initialInvestment > 0 ? (totalPnl / initialInvestment) * 100 : 0;
  const isTotalProfit = totalPnl >= 0;

  const realizedPnl = portfolio.realizedPnL;
  const isRealizedProfit = realizedPnl >= 0;


  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
      <h2 className="text-2xl font-bold mb-6 flex items-center text-primary">
          <WalletIcon />
          <span className="ml-2">Portföy Özeti</span>
      </h2>
      <div className="grid grid-cols-2 gap-4">
        <StatCard title="Toplam Değer (USD)" value={`$${portfolio.totalValue.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} className="col-span-2"/>
        <StatCard title="Nakit (USD)" value={`$${portfolio.cash.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} />
        <StatCard title={`${cryptoPair.base} Varlıkları`} value={portfolio.crypto.toFixed(6)} />
        
        <StatCard title="Gerçekleşen K&Z (USD)" value={`${isRealizedProfit ? '+' : ''}$${realizedPnl.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}>
            <span className={`flex items-center text-sm font-bold ${isRealizedProfit ? 'text-success' : 'text-danger'}`}>
                <ReceiptIcon />
            </span>
        </StatCard>
        
        <StatCard title="Toplam K&Z (USD)" value={`${isTotalProfit ? '+' : ''}$${totalPnl.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}>
            <span className={`flex items-center text-sm font-bold ${isTotalProfit ? 'text-success' : 'text-danger'}`}>
                {isTotalProfit ? <TrendUpIcon /> : <TrendDownIcon />}
                <span className="ml-1">{totalPnlPercent.toFixed(2)}%</span>
            </span>
        </StatCard>
      </div>
    </div>
  );
};

export default PortfolioSummary;