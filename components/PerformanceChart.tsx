
import React, { useState, useMemo } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { ChartDataPoint, CryptoPair } from '../types';

interface PerformanceChartProps {
  data: ChartDataPoint[];
  cryptoPair: CryptoPair;
}

type TimeRange = '1H' | '6H' | '1D' | '7D' | 'All';
const TIME_RANGES: TimeRange[] = ['1H', '6H', '1D', '7D', 'All'];

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-700/80 backdrop-blur-sm p-3 rounded-md border border-gray-600 shadow-lg">
          <p className="label text-sm text-gray-400">{`Zaman: ${new Date(label).toLocaleString('tr-TR')}`}</p>
          <p className="intro font-bold text-primary">{`Değer: $${payload[0].value.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</p>
        </div>
      );
    }
  
    return null;
  };

const PerformanceChart: React.FC<PerformanceChartProps> = ({ data, cryptoPair }) => {
  const [timeRange, setTimeRange] = useState<TimeRange>('All');

  const filteredData = useMemo(() => {
    if (timeRange === 'All' || data.length < 2) {
      return data;
    }

    const now = Date.now();
    let startTime = 0;

    switch (timeRange) {
      case '1H':
        startTime = now - 3600 * 1000;
        break;
      case '6H':
        startTime = now - 6 * 3600 * 1000;
        break;
      case '1D':
        startTime = now - 24 * 3600 * 1000;
        break;
      case '7D':
        startTime = now - 7 * 24 * 3600 * 1000;
        break;
    }
    
    const result = data.filter(point => point.time >= startTime);
    
    // FIX: Replace findLast with a more compatible equivalent (filter + pop)
    const lastPointBeforeRange = data.filter(p => p.time < startTime).pop();
    if (lastPointBeforeRange) {
        if (result.length === 0 || result[0].time !== lastPointBeforeRange.time) {
            return [lastPointBeforeRange, ...result];
        }
    }

    return result;
  }, [data, timeRange]);
  
  const formatXAxisTick = (timestamp: number) => {
    const date = new Date(timestamp);
    switch (timeRange) {
        case '1H':
        case '6H':
            return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
        case '1D':
            return date.toLocaleTimeString('tr-TR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        case '7D':
        case 'All':
            return date.toLocaleDateString('tr-TR', { month: 'short', day: 'numeric' });
        default:
            return date.toLocaleTimeString('tr-TR');
    }
  };


  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700 h-96 flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
        <h3 className="text-xl font-bold text-primary mb-2 sm:mb-0">Portföy Performansı ({cryptoPair.base}/{cryptoPair.quote})</h3>
        <div className="flex space-x-1 sm:space-x-2 bg-gray-700 p-1 rounded-md">
            {TIME_RANGES.map(range => (
                <button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    className={`px-3 py-1 text-xs sm:text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-gray-700 ${
                        timeRange === range
                        ? 'bg-primary text-white'
                        : 'bg-transparent text-gray-400 hover:bg-gray-600 hover:text-white'
                    }`}
                >
                    {range}
                </button>
            ))}
        </div>
      </div>
      <div className="flex-grow">
        {filteredData.length > 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={filteredData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="time" 
                stroke="#9ca3af" 
                tick={{ fontSize: 12 }} 
                tickFormatter={formatXAxisTick} 
                domain={['dataMin', 'dataMax']}
                type="number"
              />
              <YAxis 
                stroke="#9ca3af" 
                tick={{ fontSize: 12 }} 
                tickFormatter={(value) => `$${Number(value).toLocaleString('tr-TR', { maximumFractionDigits: 0 })}`}
                domain={['auto', 'auto']}
                allowDataOverflow={true}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="value" stroke="#00BFFF" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500">Grafiği göstermek için daha fazla veri bekleniyor...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PerformanceChart;