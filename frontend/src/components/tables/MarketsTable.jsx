import React, { useMemo } from 'react';
import DataTable from '../DataTable';
import SparklineChart, { generateSparklineData } from '../SparklineChart';

const MOCK_MARKETS = [
    { id: 1, symbol: 'BTC', name: 'Bitcoin', price: 97245.32, change24h: 2.45, marketCap: 1920000000000, volume: 48200000000, supply: '19.8M BTC', icon: '₿', color: '#F7931A', trend: 'up' },
    { id: 2, symbol: 'ETH', name: 'Ethereum', price: 3412.18, change24h: -1.32, marketCap: 410000000000, volume: 22100000000, supply: '120.2M ETH', icon: 'Ξ', color: '#627EEA', trend: 'down' },
    { id: 3, symbol: 'USDT', name: 'Tether', price: 1.00, change24h: 0.02, marketCap: 95000000000, volume: 65400000000, supply: '95B USDT', icon: '₮', color: '#26A17B', trend: 'up' },
    { id: 4, symbol: 'BNB', name: 'BNB', price: 628.45, change24h: 3.12, marketCap: 94000000000, volume: 2100000000, supply: '149.5M BNB', icon: 'B', color: '#F3BA2F', trend: 'up' },
    { id: 5, symbol: 'SOL', name: 'Solana', price: 194.67, change24h: 5.88, marketCap: 89000000000, volume: 4800000000, supply: '457.5M SOL', icon: 'S', color: '#9945FF', trend: 'up' },
    { id: 6, symbol: 'XRP', name: 'XRP', price: 2.34, change24h: -0.87, marketCap: 85000000000, volume: 3200000000, supply: '56.3B XRP', icon: 'X', color: '#23292F', trend: 'down' },
    { id: 7, symbol: 'ADA', name: 'Cardano', price: 0.78, change24h: 1.45, marketCap: 28000000000, volume: 890000000, supply: '35.6B ADA', icon: 'A', color: '#0033AD', trend: 'up' },
    { id: 8, symbol: 'DOGE', name: 'Dogecoin', price: 0.32, change24h: -2.15, marketCap: 24000000000, volume: 2100000000, supply: '143.8B DOGE', icon: 'Ð', color: '#C2A633', trend: 'down' },
    { id: 9, symbol: 'AVAX', name: 'Avalanche', price: 38.92, change24h: 4.23, marketCap: 16000000000, volume: 720000000, supply: '404.7M AVAX', icon: 'A', color: '#E84142', trend: 'up' },
    { id: 10, symbol: 'DOT', name: 'Polkadot', price: 7.85, change24h: -0.56, marketCap: 11000000000, volume: 450000000, supply: '1.4B DOT', icon: '●', color: '#E6007A', trend: 'down' },
];

const formatCompact = (num) => {
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    return `$${num.toLocaleString()}`;
};

const MarketsTable = ({ onRowClick }) => {
    const data = useMemo(() =>
        MOCK_MARKETS.map((m) => ({
            ...m,
            sparkData: generateSparklineData(m.trend),
        })),
        []);

    const columns = [
        {
            key: 'id',
            label: '#',
            sortable: true,
            width: '40px',
            render: (val) => <span className="text-text-secondary text-xs">{val}</span>,
        },
        {
            key: 'name',
            label: 'Name',
            sortable: true,
            render: (_, row) => (
                <div className="flex items-center gap-2.5">
                    <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                        style={{ backgroundColor: row.color }}
                    >
                        {row.icon}
                    </div>
                    <div>
                        <span className="font-semibold text-text-primary">{row.name}</span>
                        <span className="text-text-tertiary text-xs ml-1.5">{row.symbol}</span>
                    </div>
                </div>
            ),
        },
        {
            key: 'price',
            label: 'Price',
            sortable: true,
            align: 'right',
            render: (val) => (
                <span className="font-medium text-text-primary">
                    ${Number(val).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
            ),
        },
        {
            key: 'change24h',
            label: '24h %',
            sortable: true,
            align: 'right',
            render: (val) => (
                <span className={`font-medium ${val >= 0 ? 'text-up' : 'text-down'}`}>
                    {val >= 0 ? '▲' : '▼'} {Math.abs(val).toFixed(2)}%
                </span>
            ),
        },
        {
            key: 'marketCap',
            label: 'Market Cap',
            sortable: true,
            align: 'right',
            render: (val) => <span className="text-text-primary">{formatCompact(val)}</span>,
        },
        {
            key: 'volume',
            label: 'Volume (24h)',
            sortable: true,
            align: 'right',
            render: (val) => <span className="text-text-secondary">{formatCompact(val)}</span>,
        },
        {
            key: 'supply',
            label: 'Circulating Supply',
            sortable: false,
            align: 'right',
            render: (val) => <span className="text-text-secondary text-xs">{val}</span>,
        },
        {
            key: 'sparkData',
            label: 'Last 7 Days',
            sortable: false,
            align: 'right',
            render: (_, row) => (
                <SparklineChart
                    data={row.sparkData}
                    color={row.change24h >= 0 ? '#16C784' : '#EA3943'}
                />
            ),
        },
    ];

    return (
        <DataTable
            columns={columns}
            data={data}
            defaultSort="id"
            defaultSortDir="asc"
            pageSize={10}
            showPagination={true}
            onRowClick={onRowClick}
        />
    );
};

export default MarketsTable;
