
import React from 'react';
import { Settings, CryptoPair } from '../types';
import { RISK_LEVELS } from '../constants';
import { PowerIcon, CogIcon, DollarSignIcon, BarChartIcon, TargetIcon, ClipboardListIcon, DangerIcon } from './icons';

interface SettingsPanelProps {
  settings: Settings;
  onSettingsChange: (newSettings: Partial<Settings>) => void;
  onToggleBot: () => void;
  botActive: boolean;
  isLoading: boolean;
  availablePairs: CryptoPair[];
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onSettingsChange, onToggleBot, botActive, isLoading, availablePairs }) => {

  const handlePairChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedPair = availablePairs.find(p => p.base === e.target.value);
    if (selectedPair) {
      onSettingsChange({ cryptoPair: selectedPair });
    }
  };

  const Section: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="border-t border-gray-700 pt-4 mt-4 first:border-t-0 first:pt-0 first:mt-0">
        <h3 className="text-md font-semibold text-gray-300 mb-3 flex items-center">
            {icon}
            <span className="ml-2">{title}</span>
        </h3>
        {children}
    </div>
  );


  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
      <h2 className="text-2xl font-bold mb-6 flex items-center text-primary">
        <CogIcon />
        <span className="ml-2">Bot Kontrolleri</span>
      </h2>

      <div className="space-y-4">
        {/* Mode Selection */}
        <div className="flex items-center justify-between bg-gray-700 p-2 rounded-lg">
            <span className="font-bold text-sm">İşlem Modu:</span>
            <div className="flex rounded-md" role="group">
                <button type="button" onClick={() => onSettingsChange({ mode: 'Demo' })} disabled={botActive} className={`px-4 py-1.5 text-sm font-medium rounded-l-md transition-colors ${settings.mode === 'Demo' ? 'bg-primary text-white' : 'bg-gray-600 hover:bg-gray-500'} disabled:opacity-50`}>
                    Demo
                </button>
                <button type="button" onClick={() => onSettingsChange({ mode: 'Gerçek' })} disabled={botActive} className={`px-4 py-1.5 text-sm font-medium rounded-r-md transition-colors ${settings.mode === 'Gerçek' ? 'bg-danger text-white' : 'bg-gray-600 hover:bg-gray-500'} disabled:opacity-50`}>
                    Gerçek
                </button>
            </div>
        </div>

        {/* Investment Amount */}
        <Section title="Yatırım" icon={<DollarSignIcon />}>
          <label htmlFor="investment" className="block text-sm font-medium text-gray-400 mb-1">Başlangıç Yatırımı (USD)</label>
          <input
            type="number"
            id="investment"
            disabled={botActive}
            value={settings.initialInvestment}
            onChange={(e) => onSettingsChange({ initialInvestment: Number(e.target.value) })}
            className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
          />
        </Section>
        
        {/* Trading Pair & Strategy */}
        <Section title="Piyasa & Strateji" icon={<BarChartIcon />}>
            <label htmlFor="crypto-pair" className="block text-sm font-medium text-gray-400 mb-1">İşlem Çifti</label>
            <select
                id="crypto-pair"
                disabled={botActive}
                value={settings.cryptoPair.base}
                onChange={handlePairChange}
                className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 mb-4"
            >
                {availablePairs.map((pair) => (
                <option key={pair.base} value={pair.base}>
                    {pair.base}/{pair.quote}
                </option>
                ))}
            </select>

            <label className="block text-sm font-medium text-gray-400 mb-1">Ticaret Stratejisi</label>
            <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => onSettingsChange({ strategy: 'AI Destekli' })} disabled={botActive} className={`px-2 py-2 text-sm font-semibold rounded-md transition-all duration-200 text-center ${settings.strategy === 'AI Destekli' ? 'bg-primary text-white' : 'bg-gray-700 hover:bg-gray-600'} disabled:opacity-50`}>
                    AI Destekli
                </button>
                <button type="button" onClick={() => onSettingsChange({ strategy: 'Kural Tabanlı' })} disabled={botActive} className={`px-2 py-2 text-sm font-semibold rounded-md transition-all duration-200 text-center ${settings.strategy === 'Kural Tabanlı' ? 'bg-primary text-white' : 'bg-gray-700 hover:bg-gray-600'} disabled:opacity-50`}>
                    Kural Tabanlı
                </button>
            </div>
        </Section>

        {/* Strategy Specific Settings */}
        {settings.strategy === 'AI Destekli' && (
            <Section title="AI Ayarları" icon={<CogIcon/>}>
                <label className="block text-sm font-medium text-gray-400 mb-2">Risk Seviyesi</label>
                <div className="grid grid-cols-3 gap-2">
                    {RISK_LEVELS.map((level) => (
                    <button key={level} type="button" disabled={botActive} onClick={() => onSettingsChange({ riskLevel: level })} className={`px-4 py-2 text-sm font-semibold rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-primary disabled:opacity-50 ${settings.riskLevel === level ? 'bg-primary text-white' : 'bg-gray-700 hover:bg-gray-600'}`}>
                        {level}
                    </button>
                    ))}
                </div>
            </Section>
        )}
        
        {settings.strategy === 'Kural Tabanlı' && (
            <Section title="Kural Tabanlı Ayarlar" icon={<ClipboardListIcon/>}>
                 <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <label htmlFor="useSmaCrossover" className="text-sm text-gray-300">SMA 20/50 Kesişimini Kullan</label>
                        <button onClick={() => onSettingsChange({ useSmaCrossover: !settings.useSmaCrossover })} disabled={botActive} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors disabled:opacity-50 ${settings.useSmaCrossover ? 'bg-success' : 'bg-gray-600'}`}>
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.useSmaCrossover ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                    </div>
                    <div>
                        <label className="text-sm text-gray-300 mb-1 block">RSI Al/Sat Seviyeleri</label>
                        <div className="flex items-center space-x-2">
                           <input type="number" placeholder="Al <" value={settings.rsiBuyThreshold} onChange={(e) => onSettingsChange({ rsiBuyThreshold: Number(e.target.value) })} disabled={botActive} className="w-1/2 bg-gray-600 text-center rounded p-1 disabled:opacity-50" />
                           <input type="number" placeholder="Sat >" value={settings.rsiSellThreshold} onChange={(e) => onSettingsChange({ rsiSellThreshold: Number(e.target.value) })} disabled={botActive} className="w-1/2 bg-gray-600 text-center rounded p-1 disabled:opacity-50" />
                        </div>
                    </div>
                 </div>
            </Section>
        )}

        {/* Take Profit Percentage */}
        <Section title="Kâr Yönetimi" icon={<TargetIcon />}>
          <label htmlFor="take-profit" className="block text-sm font-medium text-gray-400 mb-1">Kâr Al Hedefi (%)</label>
          <div className="relative">
            <input type="number" id="take-profit" disabled={botActive} value={settings.takeProfitPercentage} onChange={(e) => onSettingsChange({ takeProfitPercentage: Number(e.target.value) })} className="w-full bg-gray-700 border border-gray-600 rounded-md pl-3 pr-8 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50" min="0" />
            <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 pointer-events-none">%</span>
          </div>
        </Section>


        {/* Start/Stop Button */}
        <button
          onClick={onToggleBot}
          className={`w-full flex items-center justify-center py-3 px-4 text-lg font-bold rounded-md transition-all duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 ${
            botActive
              ? 'bg-danger/80 hover:bg-danger text-white'
              : 'bg-success/80 hover:bg-success text-white'
          } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <PowerIcon />
          <span className="ml-2">{isLoading ? 'İşleniyor...' : (botActive ? 'Botu Durdur' : 'Botu Başlat')}</span>
        </button>
      </div>
    </div>
  );
};

export default SettingsPanel;