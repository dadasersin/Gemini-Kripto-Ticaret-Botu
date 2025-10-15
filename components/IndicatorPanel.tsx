
import React, { useMemo } from 'react';
import { Indicators } from '../types';
import { GaugeIcon, TrendUpIcon, TrendDownIcon, ArrowsUpDownIcon, MinusIcon, BarChartIcon } from './icons';

interface IndicatorPanelProps {
    indicators: Indicators | null;
    currentPrice: number;
}

// FIX: Changed value prop type from string to React.ReactNode to allow passing JSX.
const IndicatorRow: React.FC<{ icon: React.ReactNode; label: string; value: React.ReactNode; status?: React.ReactNode; }> = ({ icon, label, value, status }) => (
    <div className="flex items-center justify-between py-2 border-b border-gray-700/50 last:border-b-0">
        <div className="flex items-center text-sm text-gray-300">
            {icon}
            <span className="ml-2">{label}</span>
        </div>
        <div className="flex items-center text-sm">
            <span className="font-semibold mr-2">{value}</span>
            {status}
        </div>
    </div>
);

const IndicatorPanel: React.FC<IndicatorPanelProps> = ({ indicators, currentPrice }) => {

    const smaStatus = useMemo(() => {
        if (!indicators?.sma20 || !indicators?.sma50) return null;
        if (indicators.sma20 > indicators.sma50) {
            return <span className="flex items-center text-success text-xs"><TrendUpIcon /> <span className="ml-1">Boğa</span></span>;
        }
        if (indicators.sma20 < indicators.sma50) {
            return <span className="flex items-center text-danger text-xs"><TrendDownIcon /> <span className="ml-1">Ayı</span></span>;
        }
        return <span className="flex items-center text-gray-400 text-xs"><MinusIcon /> <span className="ml-1">Nötr</span></span>;
    }, [indicators]);

    const rsiStatus = useMemo(() => {
        if (!indicators?.rsi14) return null;
        const rsi = indicators.rsi14;
        if (rsi > 70) return <span className="font-bold text-danger">Aşırı Alım</span>;
        if (rsi < 30) return <span className="font-bold text-success">Aşırı Satım</span>;
        return <span className="text-gray-400">Nötr</span>;
    }, [indicators]);

    const bbStatus = useMemo(() => {
        if (!indicators?.bollingerBands || !currentPrice) return null;
        const { upper, lower } = indicators.bollingerBands;
        if (currentPrice > upper) return <span className="text-danger text-xs font-semibold">Üst Bant Kırılımı</span>;
        if (currentPrice < lower) return <span className="text-success text-xs font-semibold">Alt Bant Kırılımı</span>;
        if (currentPrice > upper * 0.98) return <span className="text-yellow-400 text-xs">Üst Banda Yakın</span>;
        if (currentPrice < lower * 1.02) return <span className="text-yellow-400 text-xs">Alt Banda Yakın</span>;
        return <span className="text-gray-400 text-xs">Orta Bölge</span>;

    }, [indicators, currentPrice]);

    const renderContent = () => {
        if (!indicators) {
            return <p className="text-gray-500 text-center py-4">Gösterge verileri için botu başlatın.</p>;
        }
        return (
            <div>
                <IndicatorRow 
                    icon={<ArrowsUpDownIcon/>} 
                    label="SMA (20/50)"
                    value={`$${indicators.sma20?.toFixed(2) ?? '-'} / $${indicators.sma50?.toFixed(2) ?? '-'}`}
                    status={smaStatus}
                />
                <IndicatorRow 
                    icon={<GaugeIcon/>} 
                    label="RSI (14)"
                    value={indicators.rsi14?.toFixed(2) ?? '-'}
                    status={rsiStatus}
                />
                <IndicatorRow 
                    icon={<BarChartIcon/>} 
                    label="Bollinger Bantları"
                    value={bbStatus}
                />
            </div>
        );
    }

    return (
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
            <h2 className="text-2xl font-bold mb-4 flex items-center text-primary">
                <GaugeIcon />
                <span className="ml-2">Teknik Göstergeler</span>
            </h2>
            {renderContent()}
        </div>
    );
};

export default IndicatorPanel;