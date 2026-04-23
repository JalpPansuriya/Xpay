import React, { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Activity, Flame } from 'lucide-react';
import { walletAPI } from '../api/api';

const MarketStrip = () => {
    const [rates, setRates] = useState({});

    useEffect(() => {
        const fetchRates = async () => {
            try {
                const res = await walletAPI.getRates();
                setRates(res.data);
            } catch {
                // fail silently
            }
        };
        fetchRates();
        const interval = setInterval(fetchRates, 30000);
        return () => clearInterval(interval);
    }, []);

    const btcPrice = rates.BTC?.USD || 0;
    const ethPrice = rates.ETH?.USD || 0;

    const totalMarketCap = 2.41;
    const volume24h = 98.5;
    const btcDom = 57.2;
    const ethDom = 17.1;

    const trending = [
        { symbol: 'SOL', change: '+5.8%', positive: true },
        { symbol: 'BNB', change: '+3.1%', positive: true },
        { symbol: 'DOGE', change: '-2.1%', positive: false },
    ];

    return (
        <div className="bg-[#F8FAFD] border-b border-[#EFF2F5]">
            <div className="max-w-screen-xl mx-auto px-4">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 h-auto min-h-[28px] py-1 text-[11px] leading-tight">
                    {/* Market Stats */}
                    <div className="flex items-center gap-1 whitespace-nowrap">
                        <span className="text-text-tertiary">Mkt Cap:</span>
                        <span className="text-text-primary font-semibold">${totalMarketCap}T</span>
                        <span className="text-up text-[10px]">▲1.2%</span>
                    </div>

                    <span className="text-[#E0E3EB] hidden sm:inline">|</span>

                    <div className="flex items-center gap-1 whitespace-nowrap">
                        <span className="text-text-tertiary">24h Vol:</span>
                        <span className="text-text-primary font-semibold">${volume24h}B</span>
                    </div>

                    <span className="text-[#E0E3EB] hidden sm:inline">|</span>

                    <div className="flex items-center gap-1 whitespace-nowrap">
                        <span className="text-text-tertiary">BTC:</span>
                        <span className="text-text-primary font-semibold">{btcDom}%</span>
                    </div>

                    <div className="flex items-center gap-1 whitespace-nowrap">
                        <span className="text-text-tertiary">ETH:</span>
                        <span className="text-text-primary font-semibold">{ethDom}%</span>
                    </div>

                    <span className="text-[#E0E3EB] hidden sm:inline">|</span>

                    {/* Live Prices */}
                    <div className="flex items-center gap-1 whitespace-nowrap">
                        <span className="text-text-secondary font-medium">BTC</span>
                        <span className="text-text-primary font-semibold tabular-nums">
                            {btcPrice ? `$${Number(btcPrice).toLocaleString()}` : '...'}
                        </span>
                        <span className="text-up flex items-center gap-0.5">
                            <TrendingUp className="w-2.5 h-2.5" />+2.4%
                        </span>
                    </div>

                    <div className="flex items-center gap-1 whitespace-nowrap">
                        <span className="text-text-secondary font-medium">ETH</span>
                        <span className="text-text-primary font-semibold tabular-nums">
                            {ethPrice ? `$${Number(ethPrice).toLocaleString()}` : '...'}
                        </span>
                        <span className="text-up flex items-center gap-0.5">
                            <TrendingUp className="w-2.5 h-2.5" />+1.8%
                        </span>
                    </div>

                    <span className="text-[#E0E3EB] hidden lg:inline">|</span>

                    {/* Trending - hidden on small screens */}
                    <div className="hidden lg:flex items-center gap-1 whitespace-nowrap">
                        <Flame className="w-2.5 h-2.5 text-amber-500" />
                        <span className="text-text-tertiary">Trending:</span>
                        {trending.map((t, i) => (
                            <span key={t.symbol} className="flex items-center gap-0.5">
                                {i > 0 && <span className="text-text-tertiary">,</span>}
                                <span className="text-text-primary font-medium">{t.symbol}</span>
                                <span className={t.positive ? 'text-up' : 'text-down'}>{t.change}</span>
                            </span>
                        ))}
                    </div>

                    {/* Status - pushed right */}
                    <div className="ml-auto flex items-center gap-1 whitespace-nowrap text-text-tertiary">
                        <Activity className="w-2.5 h-2.5" />
                        <span>Live</span>
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-up animate-pulse" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MarketStrip;
