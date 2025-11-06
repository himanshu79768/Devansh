
import React from 'react';

interface MetricCardProps {
    title: string;
    value: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value }) => {
    return (
        <div className="bg-white p-6 rounded-xl border border-gray-200">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">{title}</h3>
            <p className="mt-2 text-3xl font-semibold text-gray-900">{value}</p>
        </div>
    );
};

export default MetricCard;
