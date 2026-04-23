import React, { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, TrendingUp, TrendingDown, Globe, BarChart3, Coins, Target } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import DashboardLayout from '../components/DashboardLayout';

const ASSETS = {
    BTC: { name: 'Bitcoin', icon: '₿', color: '#F7931A', price: 97245.32, change24h: 2.45, marketCap: 1920000000000, volume: 48200000000, supply: '19.8M', maxSupply: '21M', ath: 108135, rank: 1 },
    ETH: { name: 'Ethereum', icon: 'Ξ', color: '#627EEA', price: 3412.18, change24h: -1.32, marketCap: 410000000000, volume: 22100000000, supply: '120.2M', maxSupply: '∞', ath: 4891, rank: 2 },
    USDT: { name: 'Tether', icon: '₮', color: '#26A17B', price: 1.00, change24h: 0.02, marketCap: 95000000000, volume: 65400000000, supply: '95B', maxSupply: '—', ath: 1.22, rank: 3 },
    BNB: { name: 'BNB', icon: 'B', color: '#F3BA2F', price: 628.45, change24h: 3.12, marketCap: 94000000000, volume: 2100000000, supply: '149.5M', maxSupply: '200M', ath: 793, rank: 4 },
    SOL: { name: 'Solana', icon: 'S', color: '#9945FF', price: 194.67, change24h: 5.88, marketCap: 89000000000, volume: 4800000000, supply: '457.5M', maxSupply: '—', ath: 294, rank: 5 },
    XRP: { name: 'XRP', icon: 'X', color: '#23292F', price: 2.34, change24h: -0.87, marketCap: 85000000000, volume: 3200000000, supply: '56.3B', maxSupply: '100B', ath: 3.84, rank: 6 },
    ADA: { name: 'Cardano', icon: 'A', color: '#0033AD', price: 0.78, change24h: 1.45, marketCap: 28000000000, volume: 890000000, supply: '35.6B', maxSupply: '45B', ath: 3.10, rank: 7 },
    DOGE: { name: 'Dogecoin', icon: 'Ð', color: '#C2A633', price: 0.32, change24h: -2.15, marketCap: 24000000000, volume: 2100000000, supply: '143.8B', maxSupply: '∞', ath: 0.7376, rank: 8 },
    AVAX: { name: 'Avalanche', icon: 'A', color: '#E84142', price: 38.92, change24h: 4.23, marketCap: 16000000000, volume: 720000000, supply: '404.7M', maxSupply: '720M', ath: 146, rank: 9 },
    DOT: { name: 'Polkadot', icon: '●', color: '#E6007A', price: 7.85, change24h: -0.56, marketCap: 11000000000, volume: 450000000, supply: '1.4B', maxSupply: '—', ath: 55, rank: 10 },
};

const formatCompact = (num) => {
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    return `$${num.toLocaleString()}`;
};

const generatePriceHistory = (currentPrice, change, days = 30) => {
    const data = [];
    let price = currentPrice * (1 - change / 100 * 3);
    for (let i = 0; i < days; i++) {
        price += (Math.random() - 0.45) * currentPrice * 0.03;
        price = Math.max(currentPrice * 0.7, Math.min(currentPrice * 1.3, price));
        const d = new Date();
        d.setDate(d.getDate() - (days - i));
        data.push({
            date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            price: Math.round(price * 100) / 100,
        });
    }
    data.push({ date: 'Today', price: currentPrice });
    return data;
};

const AssetDetail = () => {
    const { symbol } = useParams();
    const asset = ASSETS[symbol?.toUpperCase()];

    const priceData = useMemo(() => {
        if (!asset) return [];
        return generatePriceHistory(asset.price, asset.change24h);
    }, [asset]);

    if (!asset) {
        return (
            <DashboardLayout>
                <div className="text-center py-20">
                    <p className="text-lg text-text-secondary">Asset not found</p>
                    <Link to="/markets" className="text-primary-500 hover:text-primary-600 font-medium mt-2 inline-block">
                        ← Back to Markets
                    </Link>
                </div>
            </DashboardLayout>
        );
    }

    const positive = asset.change24h >= 0;

    const stats = [
        { label: 'Market Cap', value: formatCompact(asset.marketCap), icon: Globe },
        { label: '24h Volume', value: formatCompact(asset.volume), icon: BarChart3 },
        { label: 'Circulating Supply', value: asset.supply, icon: Coins },
        { label: 'All-Time High', value: `$${asset.ath.toLocaleString()}`, icon: Target },
    ];

    return (
        <DashboardLayout>
            {/* Breadcrumb */}
            <Link to="/markets" className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-primary-500 mb-4 transition-colors">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Markets
            </Link>

            {/* Asset Header */}
            <div className="flex items-center gap-4 mb-6">
                <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl font-bold"
                    style={{ backgroundColor: asset.color }}
                >
                    {asset.icon}
                </div>
                <div>
                    <div className="flex items-center gap-2">
                        <h1 className="text-2xl font-bold text-text-primary">{asset.name}</h1>
                        <span className="text-sm text-text-tertiary font-medium bg-gray-100 px-1.5 py-0.5 rounded">{symbol?.toUpperCase()}</span>
                        <span className="text-xs text-text-tertiary bg-gray-100 px-1.5 py-0.5 rounded">Rank #{asset.rank}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                        <span className="text-3xl font-bold text-text-primary tabular-nums">
                            ${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                        <span className={`flex items-center gap-1 text-sm font-semibold px-2 py-1 rounded-lg ${positive ? 'text-up bg-up-light' : 'text-down bg-down-light'
                            }`}>
                            {positive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                            {positive ? '▲' : '▼'} {Math.abs(asset.change24h).toFixed(2)}%
                        </span>
                    </div>
                </div>
            </div>

            {/* Price Chart */}
            <div className="card mb-6">
                <h3 className="text-base font-semibold text-text-primary mb-4">{asset.name} Price Chart (30D)</h3>
                <ResponsiveContainer width="100%" height={320}>
                    <AreaChart data={priceData}>
                        <defs>
                            <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={positive ? '#16C784' : '#EA3943'} stopOpacity={0.15} />
                                <stop offset="95%" stopColor={positive ? '#16C784' : '#EA3943'} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#EFF2F5" />
                        <XAxis dataKey="date" stroke="#A1A7BB" tick={{ fontSize: 11 }} />
                        <YAxis
                            stroke="#A1A7BB"
                            tick={{ fontSize: 11 }}
                            domain={['auto', 'auto']}
                            tickFormatter={(v) => asset.price > 100 ? `$${(v / 1000).toFixed(1)}k` : `$${v}`}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#FFFFFF',
                                border: '1px solid #EFF2F5',
                                borderRadius: '8px',
                                fontSize: '13px',
                            }}
                            formatter={(value) => [`$${Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 })}`, 'Price']}
                        />
                        <Area
                            type="monotone"
                            dataKey="price"
                            stroke={positive ? '#16C784' : '#EA3943'}
                            strokeWidth={2}
                            fill="url(#priceGradient)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Stats Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {stats.map((stat) => (
                    <div key={stat.label} className="card">
                        <div className="flex items-center gap-2 mb-2">
                            <stat.icon className="w-4 h-4 text-text-tertiary" />
                            <span className="text-xs text-text-secondary font-medium">{stat.label}</span>
                        </div>
                        <p className="text-lg font-bold text-text-primary tabular-nums">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Info */}
            <div className="card">
                <h3 className="text-base font-semibold text-text-primary mb-3">About {asset.name}</h3>
                <div className="grid sm:grid-cols-2 gap-3 text-sm">
                    <div className="flex justify-between py-2 border-b border-[#EFF2F5]">
                        <span className="text-text-secondary">Symbol</span>
                        <span className="font-semibold text-text-primary">{symbol?.toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-[#EFF2F5]">
                        <span className="text-text-secondary">Max Supply</span>
                        <span className="font-semibold text-text-primary">{asset.maxSupply}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-[#EFF2F5]">
                        <span className="text-text-secondary">Circulating Supply</span>
                        <span className="font-semibold text-text-primary">{asset.supply}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-[#EFF2F5]">
                        <span className="text-text-secondary">All-Time High</span>
                        <span className="font-semibold text-text-primary">${asset.ath.toLocaleString()}</span>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AssetDetail;
