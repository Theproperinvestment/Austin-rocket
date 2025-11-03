
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AnalysisData } from './types';
import InputControl from './components/InputControl';
import ScreenshotPasteBox from './components/ScreenshotPasteBox';
import AnalysisCard from './components/AnalysisCard';
import PriceUpdateCard from './components/PriceUpdateCard';
import { LogoIcon, BullishIcon, BearishIcon, DiscordIcon } from './components/Icons';

declare const html2canvas: any;

const App: React.FC = () => {
  const [analysisData, setAnalysisData] = useState<AnalysisData>({
    title: 'Example: Long on AAPL',
    description: 'This is a sample analysis. Apple is showing strong bullish signals based on recent earnings reports and technical indicators. The current price provides a good entry point with a favorable risk/reward ratio. See attached charts for key levels.',
    currentPrice: '190.50',
    priceTarget: '230.00',
    desiredEntry: '188.00',
    stopLoss: '180.00',
    screenshots: [],
    trend: 'bullish',
    isActivePosition: true,
    entryPrice: '185.75',
    averageContractPrice: '5.50',
    delta: '0.70',
    exactContracts: 'NVDA - $190 Calls - Exp: 12/20/24',
    contractEntryPrice: '5.65',
    currentContractPrice: '8.25',
  });
  const [gainPercentage, setGainPercentage] = useState<number | null>(null);
  const [optionsGainPercentage, setOptionsGainPercentage] = useState<number | null>(null);
  
  const [isPriceUpdate, setIsPriceUpdate] = useState<boolean>(false);
  const [stockGainSinceEntry, setStockGainSinceEntry] = useState<number | null>(null);
  const [optionsGainSinceEntry, setOptionsGainSinceEntry] = useState<number | null>(null);
  const [progressToPT, setProgressToPT] = useState<number | null>(null);

  const [webhookUrl] = useState<string>('https://discord.com/api/webhooks/1432413101835423875/FP0K-Cs4AP7etHKcJpy74BF8zexdKfFStfB1Y0UYmDZPCoB-JIG_ACtsBou6F6h7yZuu');
  const [postStatus, setPostStatus] = useState<'idle' | 'posting' | 'success' | 'error'>('idle');
  const [postError, setPostError] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);


  const handleDataChange = useCallback((field: keyof AnalysisData, value: string | string[] | boolean) => {
    setAnalysisData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleReset = () => {
    setAnalysisData({
        title: '',
        description: '',
        currentPrice: '',
        priceTarget: '',
        desiredEntry: '',
        stopLoss: '',
        screenshots: [],
        trend: 'bullish',
        isActivePosition: false,
        entryPrice: '',
        averageContractPrice: '',
        delta: '',
        exactContracts: '',
        contractEntryPrice: '',
        currentContractPrice: '',
    });
    setPostStatus('idle');
    setPostError(null);
    setIsPriceUpdate(false);
  }

  const handlePostToDiscord = async () => {
    if (!webhookUrl) {
      setPostError('The integrated Discord webhook URL is missing.');
      setPostStatus('error');
      return;
    }
     if (!cardRef.current) {
      setPostError('Preview card is not available to capture.');
      setPostStatus('error');
      return;
    }
    setPostStatus('posting');
    setPostError(null);

    try {
        const canvas = await html2canvas(cardRef.current, {
            backgroundColor: '#1f2937', // bg-gray-800
            scale: 2, // For higher resolution
        });
        const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
        
        if (!blob) {
            throw new Error('Failed to capture card image.');
        }

        const formData = new FormData();
        
        const roleMention = "<@&1377095539606294598>";
        const messageTitle = analysisData.title 
          ? (isPriceUpdate ? `Update: **${analysisData.title}**` : `New Analysis: **${analysisData.title}**`) 
          : (isPriceUpdate ? 'Trade Update' : 'New Trade Analysis');
        
        const messageContent = `${roleMention} ${messageTitle}`;
        
        const payload = {
            content: messageContent,
        };
        formData.append('payload_json', JSON.stringify(payload));
        formData.append('file1', blob, 'trade-analysis.png');
        
        const response = await fetch(webhookUrl, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Discord API Error: ${response.status} ${response.statusText}. ${errorText}`);
        }

        setPostStatus('success');
        setTimeout(() => setPostStatus('idle'), 3000);
    } catch (error) {
        console.error('Failed to post to Discord:', error);
        setPostStatus('error');
        // @ts-ignore
        setPostError(error.message || 'An unknown error occurred.');
        setTimeout(() => setPostStatus('idle'), 5000);
    }
  };

  // Potential Gain from Current Price to Price Target
  useEffect(() => {
    const current = parseFloat(analysisData.currentPrice);
    const target = parseFloat(analysisData.priceTarget);

    if (!isNaN(current) && !isNaN(target) && current > 0) {
      const percentage = ((target - current) / current) * 100;
      setGainPercentage(percentage);
    } else {
      setGainPercentage(null);
    }
  }, [analysisData.currentPrice, analysisData.priceTarget]);

  useEffect(() => {
    const current = parseFloat(analysisData.currentPrice);
    const target = parseFloat(analysisData.priceTarget);
    const contractPrice = parseFloat(analysisData.averageContractPrice);
    const delta = parseFloat(analysisData.delta);

    if (!isNaN(current) && !isNaN(target) && !isNaN(contractPrice) && !isNaN(delta) && contractPrice > 0) {
        const underlyingPriceChange = target - current;
        const optionPremiumChange = underlyingPriceChange * delta;
        const percentage = (optionPremiumChange / contractPrice) * 100;
        setOptionsGainPercentage(percentage);
    } else {
        setOptionsGainPercentage(null);
    }
}, [analysisData.currentPrice, analysisData.priceTarget, analysisData.averageContractPrice, analysisData.delta]);

  // --- Price Update Calculations ---
  useEffect(() => {
    const current = parseFloat(analysisData.currentPrice);
    const entry = parseFloat(analysisData.entryPrice);
    if (!isNaN(current) && !isNaN(entry) && entry !== 0) {
      const percentage = ((current - entry) / entry) * 100;
      setStockGainSinceEntry(percentage);
    } else {
      setStockGainSinceEntry(null);
    }
  }, [analysisData.currentPrice, analysisData.entryPrice]);

  useEffect(() => {
    const currentContract = parseFloat(analysisData.currentContractPrice);
    const entryContract = parseFloat(analysisData.contractEntryPrice);

    if (!isNaN(currentContract) && !isNaN(entryContract) && entryContract > 0) {
      const percentage = ((currentContract - entryContract) / entryContract) * 100;
      setOptionsGainSinceEntry(percentage);
    } else {
      setOptionsGainSinceEntry(null);
    }
  }, [analysisData.currentContractPrice, analysisData.contractEntryPrice]);

  useEffect(() => {
    const current = parseFloat(analysisData.currentPrice);
    const entry = parseFloat(analysisData.entryPrice);
    const target = parseFloat(analysisData.priceTarget);

    if (!isNaN(current) && !isNaN(entry) && !isNaN(target) && target > entry) {
      const totalMove = target - entry;
      const currentMove = current - entry;
      const percentage = (currentMove / totalMove) * 100;
      setProgressToPT(percentage);
    } else {
      setProgressToPT(null);
    }
  }, [analysisData.currentPrice, analysisData.entryPrice, analysisData.priceTarget]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
                <LogoIcon className="h-8 w-8 text-cyan-400" />
                <h1 className="text-2xl font-bold tracking-tight text-white">
                    TheProperInvestment Swing Trades
                </h1>
            </div>
            <button
                onClick={handleReset}
                className="px-4 py-2 text-sm font-semibold text-white bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"
            >
                Clear All
            </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 space-y-6">
            <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                <div className="flex items-center">
                    <input
                        id="isPriceUpdate"
                        name="isPriceUpdate"
                        type="checkbox"
                        checked={isPriceUpdate}
                        onChange={(e) => setIsPriceUpdate(e.target.checked)}
                        className="h-4 w-4 rounded border-gray-600 bg-gray-700 text-cyan-500 focus:ring-cyan-600"
                    />
                    <label htmlFor="isPriceUpdate" className="ml-3 block text-sm font-medium text-gray-300">
                        Create a Price Update Alert
                    </label>
                </div>
            </div>

            {isPriceUpdate ? (
                <div className="space-y-6">
                    <h2 className="text-xl font-semibold text-white">Price Update Data</h2>
                    <p className="text-sm text-gray-400 -mt-4">
                        Fill in the details for the active trade you want to update.
                    </p>
                    <InputControl
                        label="Trade Title"
                        value={analysisData.title}
                        onChange={(e) => handleDataChange('title', e.target.value)}
                        placeholder="e.g. Long on MSFT"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <InputControl
                            label="Current Price"
                            type="number"
                            value={analysisData.currentPrice}
                            onChange={(e) => handleDataChange('currentPrice', e.target.value)}
                            placeholder="e.g. 150.25"
                        />
                        <InputControl
                            label="Price Target (PT)"
                            type="number"
                            value={analysisData.priceTarget}
                            onChange={(e) => handleDataChange('priceTarget', e.target.value)}
                            placeholder="e.g. 200.00"
                        />
                    </div>

                    <div className="bg-gray-900/50 p-4 rounded-lg space-y-4 border border-gray-700">
                        <h3 className="text-base font-semibold text-gray-200">Original Position Details</h3>
                        <InputControl
                            label="Stock Entry Price"
                            type="number"
                            value={analysisData.entryPrice}
                            onChange={(e) => handleDataChange('entryPrice', e.target.value)}
                            placeholder="e.g. 185.75"
                        />
                         <InputControl
                            label="Contract Entry Price"
                            type="number"
                            value={analysisData.contractEntryPrice}
                            onChange={(e) => handleDataChange('contractEntryPrice', e.target.value)}
                            placeholder="e.g. 5.65"
                            step="0.01"
                        />
                        <InputControl
                            label="My Exact Contracts"
                            value={analysisData.exactContracts}
                            onChange={(e) => handleDataChange('exactContracts', e.target.value)}
                            placeholder="e.g. NVDA - $235 Calls - Exp: 1/16/26"
                        />
                    </div>
                    
                    <div className="bg-gray-900/50 p-4 rounded-lg space-y-4 border border-gray-700">
                        <h3 className="text-base font-semibold text-gray-200">Current Options Price</h3>
                        <InputControl
                            label="Current Contract Price"
                            type="number"
                            value={analysisData.currentContractPrice}
                            onChange={(e) => handleDataChange('currentContractPrice', e.target.value)}
                            placeholder="e.g. 8.50"
                            step="0.01"
                        />
                    </div>
                </div>
            ) : (
                <>
                    <h2 className="text-xl font-semibold text-white">Input Data</h2>
                    <InputControl
                    label="Title"
                    value={analysisData.title}
                    onChange={(e) => handleDataChange('title', e.target.value)}
                    placeholder="e.g. Long on MSFT"
                    />
                    <InputControl
                    label="Description / Thesis"
                    as="textarea"
                    value={analysisData.description}
                    onChange={(e) => handleDataChange('description', e.target.value)}
                    placeholder="Your investment thesis, key points, etc."
                    rows={4}
                    />
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1.5">Trend</label>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => handleDataChange('trend', 'bullish')}
                                className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors flex items-center justify-center gap-2 ${
                                    analysisData.trend === 'bullish'
                                    ? 'bg-green-500 text-white shadow-lg'
                                    : 'bg-gray-700 hover:bg-gray-600'
                                }`}
                                >
                                <BullishIcon className="w-5 h-5" />
                                <span>Bullish</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => handleDataChange('trend', 'bearish')}
                                className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors flex items-center justify-center gap-2 ${
                                    analysisData.trend === 'bearish'
                                    ? 'bg-red-500 text-white shadow-lg'
                                    : 'bg-gray-700 hover:bg-gray-600'
                                }`}
                                >
                                <BearishIcon className="w-5 h-5" />
                                <span>Bearish</span>
                            </button>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputControl
                        label="Current Price"
                        type="number"
                        value={analysisData.currentPrice}
                        onChange={(e) => handleDataChange('currentPrice', e.target.value)}
                        placeholder="e.g. 150.25"
                    />
                    <InputControl
                        label="Desired Entry"
                        type="number"
                        value={analysisData.desiredEntry}
                        onChange={(e) => handleDataChange('desiredEntry', e.target.value)}
                        placeholder="e.g. 148.00"
                    />
                    <InputControl
                        label="Price Target (PT)"
                        type="number"
                        value={analysisData.priceTarget}
                        onChange={(e) => handleDataChange('priceTarget', e.target.value)}
                        placeholder="e.g. 200.00"
                    />
                    <InputControl
                        label="Stop Loss (SL)"
                        type="number"
                        value={analysisData.stopLoss}
                        onChange={(e) => handleDataChange('stopLoss', e.target.value)}
                        placeholder="e.g. 145.00"
                    />
                    </div>
                    <div className="bg-gray-900/50 p-4 rounded-lg space-y-4 border border-gray-700">
                        <div className="flex items-center">
                            <input
                                id="isActivePosition"
                                name="isActivePosition"
                                type="checkbox"
                                checked={analysisData.isActivePosition}
                                onChange={(e) => handleDataChange('isActivePosition', e.target.checked)}
                                className="h-4 w-4 rounded border-gray-600 bg-gray-700 text-cyan-500 focus:ring-cyan-600"
                            />
                            <label htmlFor="isActivePosition" className="ml-3 block text-sm font-medium text-gray-300">
                                Austin is in an Active Position
                            </label>
                        </div>
                        {analysisData.isActivePosition && (
                            <div className="pl-7 space-y-4">
                                <InputControl
                                    label="Stock Entry Price"
                                    type="number"
                                    value={analysisData.entryPrice}
                                    onChange={(e) => handleDataChange('entryPrice', e.target.value)}
                                    placeholder="e.g. 185.75"
                                />
                                <InputControl
                                    label="Contract Entry Price"
                                    type="number"
                                    value={analysisData.contractEntryPrice}
                                    onChange={(e) => handleDataChange('contractEntryPrice', e.target.value)}
                                    placeholder="e.g. 5.65"
                                    step="0.01"
                                />
                                <InputControl
                                    label="My Exact Contracts"
                                    value={analysisData.exactContracts}
                                    onChange={(e) => handleDataChange('exactContracts', e.target.value)}
                                    placeholder="e.g. NVDA - $235 Calls - Exp: 1/16/26"
                                />
                            </div>
                        )}
                    </div>
                    <div className="bg-gray-900/50 p-4 rounded-lg space-y-4 border border-gray-700">
                        <h3 className="text-base font-semibold text-gray-200">Options Analysis (Optional)</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <InputControl
                                label="Avg. Contract Price"
                                type="number"
                                value={analysisData.averageContractPrice}
                                onChange={(e) => handleDataChange('averageContractPrice', e.target.value)}
                                placeholder="e.g. 2.50"
                                step="0.01"
                            />
                            <InputControl
                                label="Delta"
                                type="number"
                                value={analysisData.delta}
                                onChange={(e) => handleDataChange('delta', e.target.value)}
                                placeholder="e.g. 0.65"
                                step="0.01"
                            />
                        </div>
                    </div>
                    <ScreenshotPasteBox
                    screenshots={analysisData.screenshots}
                    onScreenshotsChange={(newScreenshots) => handleDataChange('screenshots', newScreenshots)}
                    />
                </>
            )}

          </div>

          {/* Output Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-white">Live Preview</h2>
            {isPriceUpdate ? (
                <PriceUpdateCard 
                    ref={cardRef} 
                    data={analysisData}
                    stockGainSinceEntry={stockGainSinceEntry}
                    optionsGainSinceEntry={optionsGainSinceEntry}
                    progressToPT={progressToPT}
                />
            ) : (
                <AnalysisCard ref={cardRef} data={analysisData} gainPercentage={gainPercentage} optionsGainPercentage={optionsGainPercentage} />
            )}
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 space-y-4">
                <h2 className="text-xl font-semibold text-white">Post to Discord</h2>
                <div className="flex flex-col items-start gap-2">
                    <button
                        onClick={handlePostToDiscord}
                        disabled={postStatus === 'posting'}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
                    >
                        <DiscordIcon className="w-5 h-5" />
                        {postStatus === 'posting' && 'Posting...'}
                        {postStatus === 'idle' && 'Post to Discord'}
                        {postStatus === 'success' && 'Posted Successfully!'}
                        {postStatus === 'error' && 'Retry Post'}
                    </button>
                    {postStatus === 'error' && <p className="text-sm text-red-400">{postError}</p>}
                    {postStatus === 'success' && <p className="text-sm text-green-400">Card sent to your Discord channel!</p>}
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
