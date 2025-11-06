import React from 'react';

interface SummaryCardProps {
    title: string;
    total: number;
    current: number;
    overdue: number;
    currency: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ title, total, current, overdue, currency }) => {
    const totalValue = current + overdue;
    const currentPercent = totalValue > 0 ? (current / totalValue) * 100 : 0;
    const overduePercent = totalValue > 0 ? (overdue / totalValue) * 100 : 0;

    const formatCurrency = (value: number) => {
        return `${currency} ${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    return (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-sm text-gray-500 uppercase tracking-wider">{title}</h3>
            <p className="text-2xl font-semibold text-gray-800 my-2">{formatCurrency(total)}</p>
            <div className="flex w-full h-1.5 rounded-full overflow-hidden bg-gray-200">
                <div className="bg-blue-500" style={{ width: `${currentPercent}%` }}></div>
                <div className="bg-yellow-400" style={{ width: `${overduePercent}%` }}></div>
            </div>
            <div className="flex justify-between mt-4">
                <div>
                    <div className="flex items-center">
                        <span className="h-2 w-2 rounded-full bg-blue-500 mr-2"></span>
                        <span className="text-sm text-gray-500">Current</span>
                    </div>
                    <p className="font-semibold text-gray-700 mt-1">{formatCurrency(current)}</p>
                </div>
                <div className="text-right">
                    <div className="flex items-center justify-end">
                        <span className="h-2 w-2 rounded-full bg-yellow-400 mr-2"></span>
                        <span className="text-sm text-gray-500">Overdue</span>
                    </div>
                    <p className="font-semibold text-gray-700 mt-1">{formatCurrency(overdue)}</p>
                </div>
            </div>
        </div>
    );
};

export default SummaryCard;