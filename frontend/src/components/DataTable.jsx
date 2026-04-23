import React, { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown, ChevronLeft, ChevronRight } from 'lucide-react';

const DataTable = ({
    columns,
    data,
    defaultSort = null,
    defaultSortDir = 'asc',
    pageSize: initialPageSize = 10,
    pageSizeOptions = [10, 25, 50],
    showPagination = true,
    compact = false,
    onRowClick = null,
}) => {
    const [sortKey, setSortKey] = useState(defaultSort);
    const [sortDir, setSortDir] = useState(defaultSortDir);
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(initialPageSize);

    const handleSort = (key) => {
        if (sortKey === key) {
            setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            setSortDir('asc');
        }
        setPage(0);
    };

    const sortedData = useMemo(() => {
        if (!sortKey) return data;
        const col = columns.find((c) => c.key === sortKey);
        return [...data].sort((a, b) => {
            let aVal = col?.sortValue ? col.sortValue(a) : a[sortKey];
            let bVal = col?.sortValue ? col.sortValue(b) : b[sortKey];
            if (aVal == null) return 1;
            if (bVal == null) return -1;
            if (typeof aVal === 'string') {
                aVal = aVal.toLowerCase();
                bVal = (bVal || '').toLowerCase();
            }
            if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
            return 0;
        });
    }, [data, sortKey, sortDir, columns]);

    const totalPages = Math.ceil(sortedData.length / pageSize);
    const paginatedData = showPagination
        ? sortedData.slice(page * pageSize, (page + 1) * pageSize)
        : sortedData;

    const SortIcon = ({ colKey }) => {
        if (sortKey !== colKey) return <ChevronsUpDown className="w-3.5 h-3.5 text-gray-300" />;
        return sortDir === 'asc'
            ? <ChevronUp className="w-3.5 h-3.5 text-primary-500" />
            : <ChevronDown className="w-3.5 h-3.5 text-primary-500" />;
    };

    const cellPadding = compact ? 'py-2 px-3' : 'py-3 px-4';
    const headerPadding = compact ? 'py-2 px-3' : 'py-3 px-4';

    return (
        <div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr>
                            {columns.map((col) => (
                                <th
                                    key={col.key}
                                    className={`${headerPadding} text-xs font-medium text-text-secondary uppercase tracking-wider border-b border-[#EFF2F5] whitespace-nowrap ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                                        } ${col.sortable ? 'cursor-pointer select-none hover:text-text-primary transition-colors' : ''} ${col.headerClassName || ''}`}
                                    onClick={() => col.sortable && handleSort(col.key)}
                                    style={col.width ? { width: col.width } : undefined}
                                >
                                    <span className="inline-flex items-center gap-1">
                                        {col.label}
                                        {col.sortable && <SortIcon colKey={col.key} />}
                                    </span>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedData.map((row, rowIdx) => (
                            <tr
                                key={row._id || row.id || rowIdx}
                                className={`border-b border-[#EFF2F5] dark:border-[#1F2937] last:border-b-0 hover:bg-[#F8FAFD] dark:hover:bg-[#111827] transition-all duration-150 ease-out ${onRowClick ? 'cursor-pointer' : ''
                                    }`}
                                style={{ willChange: 'background-color' }}
                                onClick={() => onRowClick && onRowClick(row)}
                            >
                                {columns.map((col) => (
                                    <td
                                        key={col.key}
                                        className={`${cellPadding} tabular-nums whitespace-nowrap ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                                            } ${col.className || ''}`}
                                    >
                                        {col.render ? col.render(row[col.key], row, rowIdx) : row[col.key]}
                                    </td>
                                ))}
                            </tr>
                        ))}
                        {paginatedData.length === 0 && (
                            <tr>
                                <td colSpan={columns.length} className="py-12 text-center text-text-secondary">
                                    No data available
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {showPagination && totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-[#EFF2F5]">
                    <div className="flex items-center gap-2 text-xs text-text-secondary">
                        <span>Rows per page:</span>
                        <select
                            value={pageSize}
                            onChange={(e) => { setPageSize(Number(e.target.value)); setPage(0); }}
                            className="border border-[#EFF2F5] rounded px-2 py-1 text-xs bg-white text-text-primary focus:outline-none focus:ring-1 focus:ring-primary-500"
                        >
                            {pageSizeOptions.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                        <span className="ml-2">
                            {page * pageSize + 1}–{Math.min((page + 1) * pageSize, sortedData.length)} of {sortedData.length}
                        </span>
                    </div>
                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => setPage(Math.max(0, page - 1))}
                            disabled={page === 0}
                            className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft className="w-4 h-4 text-text-secondary" />
                        </button>
                        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                            let pageNum;
                            if (totalPages <= 5) {
                                pageNum = i;
                            } else if (page < 3) {
                                pageNum = i;
                            } else if (page > totalPages - 4) {
                                pageNum = totalPages - 5 + i;
                            } else {
                                pageNum = page - 2 + i;
                            }
                            return (
                                <button
                                    key={pageNum}
                                    onClick={() => setPage(pageNum)}
                                    className={`w-8 h-8 rounded text-xs font-medium transition-colors ${page === pageNum
                                        ? 'bg-primary-500 text-white'
                                        : 'text-text-secondary hover:bg-gray-100'
                                        }`}
                                >
                                    {pageNum + 1}
                                </button>
                            );
                        })}
                        <button
                            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                            disabled={page >= totalPages - 1}
                            className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronRight className="w-4 h-4 text-text-secondary" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DataTable;
