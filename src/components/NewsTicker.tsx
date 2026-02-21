import React from 'react';
import { StockUpdate } from '../services/newsService';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface NewsTickerProps {
  stocks: StockUpdate[];
}

export const NewsTicker: React.FC<NewsTickerProps> = ({ stocks }) => {
  return (
    <div className="fixed bottom-0 left-0 w-full bg-black/80 backdrop-blur-md border-t border-white/10 h-10 flex items-center overflow-hidden z-50">
      <div className="bg-red-600 px-4 h-full flex items-center font-bold text-white text-xs uppercase tracking-widest shrink-0 z-10">
        Live Markets
      </div>
      <div className="flex animate-marquee whitespace-nowrap items-center gap-8 px-4">
        {stocks.concat(stocks).map((stock, i) => (
          <div key={i} className="flex items-center gap-2 text-sm font-mono">
            <span className="text-white/60">{stock.symbol}</span>
            <span className="text-white font-bold">{stock.price}</span>
            <span className={`flex items-center gap-1 ${stock.isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
              {stock.isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              {stock.change}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
