export interface AnalysisData {
  title: string;
  description: string;
  currentPrice: string;
  priceTarget: string;
  screenshots: string[]; // Array of base64 data URLs
  trend: 'bullish' | 'bearish';
  isActivePosition: boolean;
  entryPrice: string;
  desiredEntry: string;
  stopLoss: string;
  averageContractPrice: string;
  delta: string;
  exactContracts: string;
  contractEntryPrice: string;
  currentContractPrice: string;
}