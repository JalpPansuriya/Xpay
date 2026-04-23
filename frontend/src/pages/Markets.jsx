import React from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import MarketsTable from '../components/tables/MarketsTable';

const Markets = () => {
    const navigate = useNavigate();

    return (
        <DashboardLayout>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-text-primary">Today's Cryptocurrency Prices by Market Cap</h1>
                <p className="text-sm text-text-secondary mt-1">
                    The global crypto market cap is <span className="font-semibold text-text-primary">$2.41T</span>,
                    a <span className="text-up font-medium">1.2%</span> increase over the last day.
                </p>
            </div>

            <div className="card !p-0 overflow-hidden">
                <MarketsTable onRowClick={(row) => navigate(`/markets/${row.symbol}`)} />
            </div>
        </DashboardLayout>
    );
};

export default Markets;
