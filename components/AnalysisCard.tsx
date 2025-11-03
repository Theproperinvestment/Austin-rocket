
import React from 'react';
import { AnalysisData } from '../types';
import { ArrowUpIcon, ArrowDownIcon, BullishIcon, BearishIcon } from './Icons';

interface AnalysisCardProps {
  data: AnalysisData;
  gainPercentage: number | null;
  optionsGainPercentage: number | null;
}

const AnalysisCard = React.forwardRef<HTMLDivElement, AnalysisCardProps>(({ data, gainPercentage, optionsGainPercentage }, ref) => {
  const { title, description, currentPrice, priceTarget, screenshots, trend, isActivePosition, entryPrice, desiredEntry, stopLoss, exactContracts, contractEntryPrice } = data;

  const isGain = gainPercentage !== null && gainPercentage >= 0;
  const isLoss = gainPercentage !== null && gainPercentage < 0;
  const gainColorClass = isGain ? 'text-green-400' : isLoss ? 'text-red-400' : 'text-gray-400';

  const isOptionsGain = optionsGainPercentage !== null && optionsGainPercentage >= 0;
  const isOptionsLoss = optionsGainPercentage !== null && optionsGainPercentage < 0;
  const optionsGainColorClass = isOptionsGain ? 'text-green-400' : isOptionsLoss ? 'text-red-400' : 'text-gray-400';

  const formatCurrency = (value: string) => {
    const num = parseFloat(value);
    return isNaN(num) ? 'N/A' : `$${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  
  return (
    <div ref={ref} className="bg-gray-800 rounded-xl border border-gray-700 shadow-2xl p-6 lg:p-8 flex flex-col gap-6">
      <header>
        <p className="text-sm font-bold text-cyan-400 uppercase tracking-widest mb-2">Premium Swing Trades</p>
        <div className="flex justify-between items-start gap-4">
            <h3 className="text-2xl font-extrabold text-white tracking-tight">{title || "Your Title Here"}</h3>
            <div className={`flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                trend === 'bullish' 
                ? 'bg-green-500/10 text-green-400' 
                : 'bg-red-500/10 text-red-400'
            }`}>
                {trend === 'bullish' ? <BullishIcon className="w-4 h-4" /> : <BearishIcon className="w-4 h-4" />}
                <span>{trend}</span>
            </div>
        </div>
        <p className="mt-2 text-gray-300 whitespace-pre-wrap">{description || "Your description will appear here..."}</p>
      </header>

      {isActivePosition ? (
        <div className="bg-cyan-900/50 border border-cyan-700 p-4 rounded-lg space-y-3">
            <div>
                <h4 className="font-semibold text-white">Austin's Active Position</h4>
                <p className="text-sm text-gray-300">This is a tracked, active trade.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-cyan-800">
                <div>
                    <span className="text-sm text-gray-400">Stock Entry Price</span>
                    <p className="text-lg font-bold text-white">{formatCurrency(entryPrice)}</p>
                </div>
                {contractEntryPrice && (
                    <div>
                        <span className="text-sm text-gray-400">Contract Entry Price</span>
                        <p className="text-lg font-bold text-white">{formatCurrency(contractEntryPrice)}</p>
                    </div>
                )}
                {exactContracts && (
                    <div className="sm:col-span-2">
                        <span className="text-sm text-gray-400">My Exact Contracts</span>
                        <p className="text-base font-medium text-white break-words">{exactContracts}</p>
                    </div>
                )}
            </div>
        </div>
      ) : (
        <div className="bg-red-900/50 border border-red-700 p-4 rounded-lg">
            <h4 className="font-semibold text-white">Not in an Active Position</h4>
            <p className="text-sm text-gray-300">This trade is being monitored for a potential entry.</p>
        </div>
      )}
      
      <div className="grid grid-cols-2 gap-4 text-center">
        <Metric title="Current Price" value={formatCurrency(currentPrice)} />
        <Metric title="Desired Entry" value={formatCurrency(desiredEntry)} />
        <Metric title="Price Target" value={formatCurrency(priceTarget)} customColor="text-green-400" />
        <Metric title="Stop Loss" value={formatCurrency(stopLoss)} customColor="text-red-400" />
        <div className="bg-gray-900/50 p-4 rounded-lg col-span-2">
          <h4 className="text-sm font-medium text-gray-400">Potential Gain</h4>
          {gainPercentage !== null ? (
            <div className={`flex items-center justify-center gap-2 text-xl font-bold mt-1 ${gainColorClass}`}>
              {isGain ? <ArrowUpIcon className="w-5 h-5" /> : <ArrowDownIcon className="w-5 h-5" />}
              <span>{gainPercentage.toFixed(2)}%</span>
            </div>
          ) : (
             <p className="text-xl font-bold text-gray-500 mt-1">N/A</p>
          )}
        </div>
        <div className="bg-gray-900/50 p-4 rounded-lg col-span-2">
            <h4 className="text-sm font-medium text-gray-400">Potential Gain on Options</h4>
            {optionsGainPercentage !== null ? (
            <div className={`flex items-center justify-center gap-2 text-xl font-bold mt-1 ${optionsGainColorClass}`}>
                {isOptionsGain ? <ArrowUpIcon className="w-5 h-5" /> : <ArrowDownIcon className="w-5 h-5" />}
                <span>{optionsGainPercentage.toFixed(2)}%</span>
            </div>
            ) : (
            <p className="text-xl font-bold text-gray-500 mt-1">N/A</p>
            )}
        </div>
      </div>
      
      {screenshots.length > 0 && (
         <div>
            <h4 className="text-sm font-medium text-gray-300 mb-3">Charts & Evidence</h4>
            <div className="grid grid-cols-1 gap-4">
            {screenshots.map((src, index) => (
                <a key={index} href={src} target="_blank" rel="noopener noreferrer" className="block rounded-lg overflow-hidden border-2 border-gray-700 hover:border-cyan-500 transition-all">
                    <img src={src} alt={`Screenshot ${index + 1}`} className="w-full h-auto object-contain" />
                </a>
            ))}
            </div>
        </div>
      )}
    </div>
  );
});

AnalysisCard.displayName = 'AnalysisCard';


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


export default AnalysisCard;