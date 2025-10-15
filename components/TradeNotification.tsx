import React from 'react';
import { TradeNotificationData, CryptoPair } from '../types';
import { TrendUpIcon, TrendDownIcon } from './icons';

interface TradeNotificationProps {
  notification: TradeNotificationData | null;
  cryptoPair: CryptoPair;
}

const TradeNotification: React.FC<TradeNotificationProps> = ({ notification, cryptoPair }) => {
  if (!notification) {
    return null;
  }

  const isBuy = notification.type === 'BUY';
  const bgColor = isBuy ? 'bg-success' : 'bg-danger';
  const icon = isBuy ? <TrendUpIcon /> : <TrendDownIcon />;
  const title = isBuy ? 'Alım Emri Gerçekleşti' : 'Satım Emri Gerçekleşti';

  return (
    <div
      className={`fixed top-4 left-1/2 -translate-x-1/2 w-full max-w-md p-4 rounded-lg shadow-2xl text-white ${bgColor} z-50 animate-slide-down-in`}
      role="alert"
    >
      <div className="flex items-center">
        <div className="flex-shrink-0 text-2xl">
          {icon}
        </div>
        <div className="ml-4">
          <p className="font-bold text-lg">{title}</p>
          <p className="text-sm">
            {notification.amountCrypto.toFixed(6)} {cryptoPair.base} @ ${notification.price.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
      </div>
    </div>
  );
};

export default TradeNotification;
