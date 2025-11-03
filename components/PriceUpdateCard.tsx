
import React from 'react';
import { AnalysisData } from '../types';
import { ArrowUpIcon, ArrowDownIcon, PriceUpdateIcon } from './Icons';

interface PriceUpdateCardProps {
  data: AnalysisData;
  stockGainSinceEntry: number | null;
  optionsGainSinceEntry: number | null;
  progressToPT: number | null;
}

const PriceUpdateCard = React.forwardRef<HTMLDivElement, PriceUpdateCardProps>(({ data, stockGainSinceEntry, optionsGainSinceEntry, progressToPT }, ref) => {
  const { title, currentPrice, priceTarget, exactContracts } = data;

  const formatCurrency = (value: string) => {
    const num = parseFloat(value);
    return isNaN(num) ? 'N/A' : `$${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const isStockGain = stockGainSinceEntry !== null && stockGainSinceEntry >= 0;
  const stockGainColor = stockGainSinceEntry === null ? 'text-gray-400' : isStockGain ? 'text-green-400' : 'text-red-400';

  const isOptionsGain = optionsGainSinceEntry !== null && optionsGainSinceEntry >= 0;
  const optionsGainColor = optionsGainSinceEntry === null ? 'text-gray-400' : isOptionsGain ? 'text-green-400' : 'text-red-400';

  const dollarsToPT = !isNaN(parseFloat(priceTarget)) && !isNaN(parseFloat(currentPrice)) ? parseFloat(priceTarget) - parseFloat(currentPrice) : null;
  const clampedProgress = progressToPT !== null ? Math.max(0, Math.min(100, progressToPT)) : 0;

  return (
    <div ref={ref} className="bg-gray-800 rounded-xl border border-gray-700 shadow-2xl p-6 lg:p-8 flex flex-col gap-6">
      <header className="flex justify-between items-start gap-4">
        <div>
            <p className="text-sm font-bold text-cyan-400 uppercase tracking-widest mb-2">Trade Update</p>
            <h3 className="text-2xl font-extrabold text-white tracking-tight">{title || "Your Title Here"}</h3>
        </div>
        <div className="flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-green-500/10 text-green-400">
          <PriceUpdateIcon className="w-4 h-4" />
          <span>Update</span>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-4 text-center">
        <Metric title="Current Price" value={formatCurrency(currentPrice)} />
        <Metric title="Price Target" value={formatCurrency(priceTarget)} customColor="text-green-400" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-gray-900/50 p-4 rounded-lg text-center">
          <h4 className="text-sm font-medium text-gray-400">Gain Since Entry (Stock)</h4>
          {stockGainSinceEntry !== null ? (
            <div className={`flex items-center justify-center gap-2 text-xl font-bold mt-1 ${stockGainColor}`}>
              {isStockGain ? <ArrowUpIcon className="w-5 h-5" /> : <ArrowDownIcon className="w-5 h-5" />}
              <span>{stockGainSinceEntry.toFixed(2)}%</span>
            </div>
          ) : (
             <p className="text-xl font-bold text-gray-500 mt-1">N/A</p>
          )}
        </div>
        <div className="bg-gray-900/50 p-4 rounded-lg text-center">
            <h4 className="text-sm font-medium text-gray-400">Gain Since Entry (Options)</h4>
            {optionsGainSinceEntry !== null ? (
            <div className={`flex items-center justify-center gap-2 text-xl font-bold mt-1 ${optionsGainColor}`}>
                {isOptionsGain ? <ArrowUpIcon className="w-5 h-5" /> : <ArrowDownIcon className="w-5 h-5" />}
                <span>{optionsGainSinceEntry.toFixed(2)}%</span>
            </div>
            ) : (
            <p className="text-xl font-bold text-gray-500 mt-1">N/A</p>
            )}
        </div>
      </div>
      
       <div>
            <div className="flex justify-between items-center mb-1 text-sm">
                <span className="font-medium text-gray-300">Progress to Price Target</span>
                <span className={`font-bold ${dollarsToPT !== null && dollarsToPT <= 0 ? 'text-green-400' : 'text-gray-400'}`}>
                    {dollarsToPT !== null && dollarsToPT <= 0 ? 'Target Reached!' : `${formatCurrency(dollarsToPT?.toString() ?? '')} to go`}
                </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2.5">
                <div 
                    className="bg-cyan-500 h-2.5 rounded-full transition-all duration-500" 
                    style={{width: `${clampedProgress}%`}}
                ></div>
            </div>
            <div className="text-right text-xs text-gray-400 mt-1">{progressToPT !== null ? progressToPT.toFixed(1) : '0.0'}% of the way there</div>
       </div>

      {exactContracts && (
        <div className="bg-gray-900/50 p-4 rounded-lg">
            <span className="text-sm text-gray-400">My Exact Contracts</span>
            <p className="text-base font-medium text-white break-words mt-1">{exactContracts}</p>
        </div>
      )}
    </div>
  );
});

PriceUpdateCard.displayName = 'PriceUpdateCard';

interface MetricProps {
    title: string;
    value: string;
    customColor?: string;
}
const Metric: React.FC<MetricProps> = ({ title, value, customColor }) => (
    <div className="bg-gray-900/50 p-4 rounded-lg">
        <h4 className="text-sm font-medium text-gray-400">{title}</h4>
        <p className={`text-xl font-bold text-white mt-1 ${customColor || 'text-white'}`}>{value}</p>
    </div>
);

export default PriceUpdateCard;
