import React from 'react';
import { ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import DataTable from '../DataTable';

const TransactionsTable = ({ transactions = [], userEmail = '', showPagination = true, pageSize = 10 }) => {
    const isOutgoing = (tx) => {
        if (tx.type === 'send' || tx.type === 'withdraw') return true;
        return false;
    };

    const columns = [
        {
            key: 'createdAt',
            label: 'Date',
            sortable: true,
            sortValue: (row) => new Date(row.createdAt).getTime(),
            render: (val) => {
                const d = new Date(val);
                return (
                    <div>
                        <span className="text-text-primary text-xs">{d.toLocaleDateString()}</span>
                        <br />
                        <span className="text-text-tertiary text-[10px]">{d.toLocaleTimeString()}</span>
                    </div>
                );
            },
        },
        {
            key: 'type',
            label: 'Type',
            sortable: true,
            render: (val, row) => {
                const outgoing = isOutgoing(row);
                return (
                    <div className="flex items-center gap-2">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${outgoing ? 'bg-down-light' : 'bg-up-light'}`}>
                            {outgoing
                                ? <ArrowUpRight className="w-3 h-3 text-down" />
                                : <ArrowDownLeft className="w-3 h-3 text-up" />}
                        </div>
                        <span className="font-medium text-text-primary capitalize text-xs">{val}</span>
                    </div>
                );
            },
        },
        {
            key: 'currency',
            label: 'Asset',
            sortable: true,
            render: (val) => <span className="font-semibold text-text-primary text-xs">{val}</span>,
        },
        {
            key: 'amount',
            label: 'Amount',
            sortable: true,
            align: 'right',
            render: (val, row) => {
                const outgoing = isOutgoing(row);
                return (
                    <span className={`font-semibold ${outgoing ? 'text-down' : 'text-up'}`}>
                        {outgoing ? '-' : '+'}{Number(val).toLocaleString(undefined, { maximumFractionDigits: 8 })}
                    </span>
                );
            },
        },
        {
            key: 'status',
            label: 'Status',
            sortable: true,
            align: 'center',
            render: (val) => {
                const cls = val === 'confirmed' ? 'badge-success' : val === 'pending' ? 'badge-warning' : 'badge-danger';
                return <span className={cls}>{val}</span>;
            },
        },
        {
            key: 'txId',
            label: 'TxID',
            sortable: false,
            render: (val) => (
                <code className="text-[10px] text-text-tertiary font-mono bg-gray-50 px-1.5 py-0.5 rounded">
                    {val ? val.substring(0, 10) + '…' : '—'}
                </code>
            ),
        },
        {
            key: 'fromTo',
            label: 'From / To',
            sortable: false,
            render: (_, row) => {
                const outgoing = isOutgoing(row);
                const target = outgoing ? row.toEmail : row.fromEmail;
                return (
                    <span className="text-text-secondary text-xs truncate max-w-[140px] block">
                        {target || 'External'}
                    </span>
                );
            },
        },
    ];

    return (
        <DataTable
            columns={columns}
            data={transactions}
            defaultSort="createdAt"
            defaultSortDir="desc"
            showPagination={showPagination}
            pageSize={pageSize}
            compact
        />
    );
};

export default TransactionsTable;
