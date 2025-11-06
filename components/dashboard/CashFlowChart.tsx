import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Invoice, PurchaseInvoice } from '../../types';

interface CashFlowChartProps {
    invoices: Invoice[];
    purchaseInvoices: PurchaseInvoice[];
}

const formatCurrency = (value: number) => {
    return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const CashFlowChart: React.FC<CashFlowChartProps> = ({ invoices, purchaseInvoices }) => {

    const chartData = monthNames.map(month => ({ name: month, cash: 0 }));

    invoices.forEach(invoice => {
        const monthIndex = new Date(invoice.date).getMonth();
        chartData[monthIndex].cash += invoice.totalAmount;
    });
    
    const incomingTotal = invoices.reduce((acc, inv) => acc + inv.totalAmount, 0);
    const outgoingTotal = purchaseInvoices.reduce((acc, inv) => acc + inv.totalAmount, 0);
    const finalCash = incomingTotal - outgoingTotal;
    
    const hasData = invoices.length > 0 || purchaseInvoices.length > 0;

    return (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-sm text-gray-500 uppercase tracking-wider mb-4">Cash Flow</h3>
            {!hasData ? (
                 <div className="flex items-center justify-center h-80">
                    <p className="text-gray-500">No cash flow data to display. Create an invoice to get started.</p>
                </div>
            ) : (
                <div className="flex flex-col md:flex-row -mx-4">
                    <div className="w-full md:w-3/4 h-80 px-4">
                        <ResponsiveContainer>
                            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="cashflowGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8884d8" stopOpacity={0.1}/>
                                        <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
                                <YAxis tickFormatter={(value) => value > 100000 ? `${Number(value) / 100000}L` : `${Number(value) / 1000}K`} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#ffffff',
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '0.5rem',
                                    }}
                                    formatter={(value: number) => [formatCurrency(value), 'Income']}
                                />
                                <Area type="monotone" dataKey="cash" stroke="#333" strokeWidth={2} fillOpacity={1} fill="url(#cashflowGradient)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="w-full md:w-1/4 px-4 mt-6 md:mt-0 md:border-l border-gray-200 flex flex-col justify-center space-y-6">
                        <div>
                            <p className="text-xs text-gray-500">Opening Balance</p>
                            <p className="text-lg font-semibold text-gray-800">{formatCurrency(0)}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 text-green-600">INCOMING</p>
                            <p className="text-lg font-semibold text-gray-800">{formatCurrency(incomingTotal)}</p>
                        </div>
                         <div>
                            <p className="text-xs text-gray-500 text-red-600">OUTGOING</p>
                            <p className="text-lg font-semibold text-gray-800">{formatCurrency(outgoingTotal)}</p>
                        </div>
                         <div className="pt-4 border-t border-dashed">
                            <p className="text-xs text-gray-500">Closing Balance</p>
                            <p className="text-lg font-semibold text-gray-800">{formatCurrency(finalCash)}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CashFlowChart;