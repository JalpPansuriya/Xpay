import React, { useMemo } from 'react';
import DataTable from '../DataTable';
import SparklineChart, { generateSparklineData } from '../SparklineChart';

const ASSET_ICONS = { BTC: '₿', ETH: 'Ξ', USDT: '₮', INR: '₹' };
const ASSET_COLORS = { BTC: '#F7931A', ETH: '#627EEA', USDT: '#26A17B', INR: '#FF9933' };

const PortfolioTable = ({ balances = {}, rates = {}, showActions = false, onDeposit, onWithdraw }) => {
    const data = useMemo(() => {
        const assets = [
            { id: 1, symbol: 'BTC', name: 'Bitcoin', change24h: 2.45, sparkTrend: 'up' },
            { id: 2, symbol: 'ETH', name: 'Ethereum', change24h: -1.32, sparkTrend: 'down' },
            { id: 3, symbol: 'USDT', name: 'Tether', change24h: 0.02, sparkTrend: 'up' },
            { id: 4, symbol: 'INR', name: 'Indian Rupee', change24h: 0.0, sparkTrend: 'up' },
        ];
        return assets.map((asset) => {
            const price = rates[asset.symbol]?.USD || 0;
            const balance = balances[asset.symbol] || 0;
            return {
                ...asset,
                price,
                balance,
                totalValue: balance * price,
                sparkData: generateSparklineData(asset.sparkTrend),
            };
        });
    }, [balances, rates]);

    const columns = [
        {
            key: 'rank',
            label: '#',
            sortable: false,
            width: '40px',
            render: (_, __, idx) => <span className="text-[#9CA3AF] text-xs tabular-nums">{idx + 1}</span>,
        },
        {
            key: 'name',
            label: 'Asset',
            sortable: true,
            render: (_, row) => (
                <div className="flex items-center gap-3">
                    <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
                        style={{ backgroundColor: ASSET_COLORS[row.symbol] }}
                    >
                        {ASSET_ICONS[row.symbol]}
                    </div>
                    <div>
                        <span className="font-medium text-sm text-[#111827] dark:text-white">{row.name}</span>
                        <span className="text-[#9CA3AF] text-xs ml-2">{row.symbol}</span>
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
                <span className="text-sm font-medium text-[#111827] dark:text-white tabular-nums">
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
                <span className={`text-sm font-medium tabular-nums ${val >= 0 ? 'text-[#16C784]' : 'text-[#EA3943]'}`}>
                    {val >= 0 ? '▲' : '▼'} {Math.abs(val).toFixed(2)}%
                </span>
            ),
        },
        {
            key: 'balance',
            label: 'Balance',
            sortable: true,
            align: 'right',
            render: (val, row) => (
                <div className="text-right">
                    <span className="text-sm font-semibold text-[#111827] dark:text-white tabular-nums">
                        {Number(val).toLocaleString(undefined, { maximumFractionDigits: 8 })}
                    </span>
                    <span className="text-[#9CA3AF] text-xs ml-1.5">{row.symbol}</span>
                </div>
            ),
        },
        {
            key: 'totalValue',
            label: 'Total Value',
            sortable: true,
            align: 'right',
            render: (val) => (
                <span className="text-sm font-semibold text-[#111827] dark:text-white tabular-nums">
                    ${Number(val).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
            ),
        },
        {
            key: 'sparkData',
            label: '7D Chart',
            sortable: false,
            align: 'right',
            render: (_, row) => (
                <SparklineChart
                    data={row.sparkData}
                    color={row.change24h >= 0 ? '#16C784' : '#EA3943'}
                />
            ),
        },
        ...(showActions
            ? [
                {
                    key: 'actions',
                    label: '',
                    sortable: false,
                    align: 'right',
                    render: (_, row) => (
                        <div className="flex justify-end gap-2">
                            <button
                                onClick={(e) => { e.stopPropagation(); onDeposit?.(row.symbol); }}
                                className="px-3 py-1 rounded-md text-xs font-medium text-[#3861FB] hover:bg-[#3861FB]/5 transition-colors"
                            >
                                + Add
                            </button>
                            <button
                                onClick={(e) => { e.stopPropagation(); onWithdraw?.(row.symbol); }}
                                className="px-3 py-1 rounded-md text-xs font-medium text-[#EA3943] hover:bg-[#EA3943]/5 transition-colors"
                            >
                                Withdraw
                            </button>
                        </div>
                    ),
                },
            ]
            : []),
    ];

    return (
        <DataTable
            columns={columns}
            data={data}
            defaultSort="totalValue"
            defaultSortDir="desc"
            showPagination={false}
            compact
        />
    );
};

export default PortfolioTable;
