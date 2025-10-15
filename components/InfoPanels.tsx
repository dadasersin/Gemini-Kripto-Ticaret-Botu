import React, { useState, useEffect, useMemo } from 'react';
import { LogEntry, CryptoPair, NewsItem, Trade } from '../types';
import { getNews } from '../services/geminiService';
import { InfoIcon, CheckCircleIcon, DangerIcon, WarningIcon, LinkIcon, NewspaperIcon, HistoryIcon, ClipboardListIcon } from './icons';

// --- Type definitions and styles for sub-components ---
const logTypeStyles = { info: 'text-blue-400', success: 'text-success', danger: 'text-danger', warning: 'text-yellow-400' };
const logTypeIcons = { info: <InfoIcon />, success: <CheckCircleIcon />, danger: <DangerIcon />, warning: <WarningIcon /> };
type ActiveTab = 'log' | 'news' | 'history';


// --- Activity Log Sub-Component ---
const ActivityLogContent: React.FC<{ logs: LogEntry[] }> = ({ logs }) => (
    <div className="overflow-y-auto h-96 flex flex-col-reverse pr-2">
        <ul className="space-y-3">
            {logs.map((log, index) => (
                <li key={index} className="flex items-start text-sm">
                    <span className={`mr-3 mt-0.5 ${logTypeStyles[log.type]}`}>{logTypeIcons[log.type]}</span>
                    <div className="flex-1">
                        <span className="font-mono text-gray-500 mr-2">{log.timestamp}</span>
                        <span className="text-gray-300">{log.message}</span>
                        {log.sources && log.sources.length > 0 && (
                            <div className="mt-1.5 ml-2 pl-2 border-l-2 border-gray-700">
                                <p className="text-xs text-gray-400 font-semibold mb-1">Kaynaklar:</p>
                                <ul className="space-y-1">
                                    {log.sources.map((source, i) => (
                                        <li key={i}>
                                            <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-xs text-primary/80 hover:text-primary hover:underline flex items-center transition-colors">
                                                <LinkIcon /><span className="ml-1.5 truncate">{source.title}</span>
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </li>
            ))}
        </ul>
    </div>
);


// --- News Panel Sub-Component ---
const NewsPanelContent: React.FC<{ cryptoPair: CryptoPair; botActive: boolean }> = ({ cryptoPair, botActive }) => {
    const [news, setNews] = useState<NewsItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchNews = async () => {
            if (!botActive) { setNews([]); return; }
            setIsLoading(true);
            setError(null);
            try {
                const { news: fetchedNews } = await getNews(cryptoPair);
                setNews(fetchedNews);
            } catch (e) {
                setError('Haberler alınamadı.');
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        };
        const timeoutId = setTimeout(fetchNews, 1000);
        return () => clearTimeout(timeoutId);
    }, [cryptoPair, botActive]);

    if (!botActive) return <p className="text-gray-500 text-center py-4">Haber akışı için botu başlatın.</p>;
    if (isLoading) return <div className="space-y-4 animate-pulse">{[...Array(3)].map((_, i) => (<div key={i} className="p-2"><div className="h-4 bg-gray-600 rounded w-3/4 mb-2"></div><div className="h-3 bg-gray-700 rounded w-full"></div><div className="h-3 bg-gray-700 rounded w-5/6 mt-1"></div></div>))}</div>;
    if (error) return <p className="text-danger text-center py-4">{error}</p>;
    if (news.length === 0) return <p className="text-gray-500 text-center py-4">İlgili haber bulunamadı.</p>;

    return (
        <div className="overflow-y-auto h-96 pr-2">
            <ul className="space-y-4">
                {news.map((item, index) => (
                    <li key={index} className="border-b border-gray-700/50 pb-3 last:border-b-0 last:pb-0">
                        <h4 className="font-bold text-gray-200 mb-1">{item.title}</h4>
                        <p className="text-sm text-gray-400 mb-2">{item.summary}</p>
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary/80 hover:text-primary hover:underline flex items-center transition-colors">
                            <LinkIcon /><span className="ml-1.5 truncate">{item.source}</span>
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
};


// --- Trade History Sub-Component ---
const TradeHistoryContent: React.FC<{ tradeHistory: Trade[] }> = ({ tradeHistory }) => {
    if (tradeHistory.length === 0) {
        return <p className="text-gray-500 text-center py-4">Henüz işlem yapılmadı.</p>;
    }
    return (
        <div className="overflow-y-auto h-96 pr-2">
            <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-400 uppercase sticky top-0 bg-gray-800">
                    <tr>
                        <th scope="col" className="px-2 py-3">Tip</th>
                        <th scope="col" className="px-2 py-3">Fiyat</th>
                        <th scope="col" className="px-2 py-3">Miktar</th>
                        <th scope="col" className="px-2 py-3">Toplam</th>
                        <th scope="col" className="px-2 py-3">Zaman</th>
                    </tr>
                </thead>
                <tbody>
                    {tradeHistory.map((trade, index) => (
                        <tr key={index} className="border-b border-gray-700 hover:bg-gray-700/50">
                            <td className={`px-2 py-3 font-bold ${trade.type === 'BUY' ? 'text-success' : 'text-danger'}`}>{trade.type}</td>
                            <td className="px-2 py-3">${trade.price.toFixed(2)}</td>
                            <td className="px-2 py-3">{trade.amountCrypto.toFixed(6)}</td>
                            <td className="px-2 py-3">${trade.totalValue.toFixed(2)}</td>
                            <td className="px-2 py-3 text-gray-500">{trade.timestamp}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};


// --- Main InfoPanels Component ---
interface InfoPanelsProps {
  logs: LogEntry[];
  cryptoPair: CryptoPair;
  botActive: boolean;
  tradeHistory: Trade[];
}

const InfoPanels: React.FC<InfoPanelsProps> = ({ logs, cryptoPair, botActive, tradeHistory }) => {
    const [activeTab, setActiveTab] = useState<ActiveTab>('log');

    const TABS: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
        { id: 'log', label: 'Aktivite Günlüğü', icon: <ClipboardListIcon /> },
        { id: 'history', label: 'İşlem Geçmişi', icon: <HistoryIcon /> },
        { id: 'news', label: 'Piyasa Haberleri', icon: <NewspaperIcon /> },
    ];

    const TabButton: React.FC<{ tab: typeof TABS[0] }> = ({ tab }) => (
        <button
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center p-3 text-sm font-bold border-b-2 transition-colors ${
                activeTab === tab.id
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
        >
            {tab.icon}
            <span className="ml-2 hidden sm:inline">{tab.label}</span>
        </button>
    );

    const renderContent = () => {
        switch (activeTab) {
            case 'log':
                return <ActivityLogContent logs={logs} />;
            case 'news':
                return <NewsPanelContent cryptoPair={cryptoPair} botActive={botActive} />;
            case 'history':
                return <TradeHistoryContent tradeHistory={tradeHistory} />;
            default:
                return null;
        }
    };

    return (
        <div className="bg-gray-800 rounded-lg shadow-lg border border-gray-700 flex-grow flex flex-col">
            <div className="flex border-b border-gray-700">
                {TABS.map(tab => <TabButton key={tab.id} tab={tab} />)}
            </div>
            <div className="p-6 flex-grow">
                {renderContent()}
            </div>
        </div>
    );
};

export default InfoPanels;
