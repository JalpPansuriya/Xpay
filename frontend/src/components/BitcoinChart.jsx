import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp, TrendingDown } from 'lucide-react';

const TIME_FILTERS = [
    { key: '1D', days: 1, points: 24 },
    { key: '7D', days: 7, points: 28 },
    { key: '1M', days: 30, points: 30 },
    { key: '3M', days: 90, points: 45 },
    { key: '1Y', days: 365, points: 52 },
    { key: 'ALL', days: 1825, points: 60 },
];

const generateBTCData = (days, points, basePrice = 97245) => {
    const data = [];
    const volatility = days <= 1 ? 0.003 : days <= 7 ? 0.01 : days <= 30 ? 0.025 : 0.05;
    let price = basePrice * (1 - volatility * 5);

    for (let i = 0; i < points; i++) {
        price += (Math.random() - 0.47) * basePrice * volatility;
        price = Math.max(basePrice * 0.5, Math.min(basePrice * 1.5, price));
        const d = new Date();
        d.setMinutes(d.getMinutes() - ((points - i) * (days * 24 * 60) / points));

        let label;
        if (days <= 1) label = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        else if (days <= 30) label = d.toLocaleDateString([], { month: 'short', day: 'numeric' });
        else label = d.toLocaleDateString([], { month: 'short', year: '2-digit' });

        data.push({ date: label, price: Math.round(price * 100) / 100 });
    }
    data.push({ date: 'Now', price: basePrice });
    return data;
};

const BitcoinChart = ({ btcPrice = 97245 }) => {
    const [activeFilter, setActiveFilter] = useState('7D');
    const [loading, setLoading] = useState(false);

    const filterConfig = TIME_FILTERS.find(f => f.key === activeFilter);
    const chartData = useMemo(() => {
        return generateBTCData(filterConfig.days, filterConfig.points, btcPrice);
    }, [activeFilter, btcPrice]);

    const startPrice = chartData[0]?.price || 0;
    const endPrice = chartData[chartData.length - 1]?.price || 0;
    const change = ((endPrice - startPrice) / startPrice) * 100;
    const positive = change >= 0;
    const chartColor = positive ? '#16C784' : '#EA3943';

    const handleFilterChange = (key) => {
        setLoading(true);
        setActiveFilter(key);
        setTimeout(() => setLoading(false), 300);
    };

    return (
        <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] rounded-lg p-6 h-full">
            {/* Header */}
            <div className="flex items-start justify-between mb-5">
                <div>
                    <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-[#F7931A] flex items-center justify-center text-white text-xs font-semibold">₿</div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-base font-semibold text-[#111827] dark:text-white">Bitcoin</h3>
                                <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF] bg-[#F3F4F6] dark:bg-[#1F2937] px-1.5 py-0.5 rounded font-medium">BTC</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2.5 mt-2">
                        <span className="text-2xl font-semibold text-[#111827] dark:text-white tabular-nums">
                            ${btcPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </span>
                        <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${positive
                                ? 'text-[#16C784] bg-[#16C784]/10'
                                : 'text-[#EA3943] bg-[#EA3943]/10'
                            }`}>
                            {positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            {positive ? '+' : ''}{change.toFixed(2)}%
                        </span>
                        <span className="text-xs text-[#9CA3AF]">{activeFilter}</span>
                    </div>
                </div>

                {/* Time Filters */}
                <div className="flex gap-0.5 bg-[#F3F4F6] dark:bg-[#1F2937] rounded-lg p-0.5">
                    {TIME_FILTERS.map(f => (
                        <button
                            key={f.key}
                            onClick={() => handleFilterChange(f.key)}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all duration-150 ${activeFilter === f.key
                                    ? 'bg-white dark:bg-[#374151] text-[#3861FB] shadow-sm'
                                    : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white'
                                }`}
                        >
                            {f.key}
                        </button>
                    ))}
                </div>
            </div>

            {/* Chart */}
            {loading ? (
                <div className="h-[220px] bg-[#F9FAFB] dark:bg-[#1F2937] rounded-lg animate-pulse flex items-center justify-center">
                    <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : (
                <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                        <defs>
                            <linearGradient id="btcGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={chartColor} stopOpacity={0.08} />
                                <stop offset="95%" stopColor={chartColor} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#E5E7EB" strokeDasharray="3 3" vertical={false} opacity={0.5} />
                        <XAxis
                            dataKey="date"
                            stroke="#9CA3AF"
                            tick={{ fontSize: 10, fill: '#9CA3AF' }}
                            tickLine={false}
                            axisLine={false}
                            interval="preserveStartEnd"
                        />
                        <YAxis
                            stroke="#9CA3AF"
                            tick={{ fontSize: 10, fill: '#9CA3AF' }}
                            tickLine={false}
                            axisLine={false}
                            domain={['auto', 'auto']}
                            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                            width={48}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#FFFFFF',
                                border: '1px solid #E5E7EB',
                                borderRadius: '8px',
                                fontSize: '12px',
                                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                                padding: '8px 12px',
                            }}
                            formatter={(value) => [`$${Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 })}`, 'Price']}
                            labelStyle={{ color: '#9CA3AF', fontSize: '11px', marginBottom: '2px' }}
                        />
                        <Area
                            type="monotone"
                            dataKey="price"
                            stroke={chartColor}
                            strokeWidth={1.5}
                            fill="url(#btcGradient)"
                            dot={false}
                            activeDot={{ r: 3, fill: chartColor, stroke: '#fff', strokeWidth: 2 }}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            )}
        </div>
    );
};

export default BitcoinChart;
