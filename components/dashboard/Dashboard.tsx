import React from 'react';
import SummaryCard from './SummaryCard';
import CashFlowChart from './CashFlowChart';
import { useAppContext } from '../../context/AppContext';

const Dashboard: React.FC = () => {
    const { invoices, purchaseInvoices } = useAppContext();

    // Calculate total receivables from sales invoices
    const totalReceivables = invoices.reduce((acc, invoice) => acc + invoice.totalAmount, 0);
    
    // Calculate total payables from purchase invoices
    const totalPayables = purchaseInvoices.reduce((acc, invoice) => acc + invoice.totalAmount, 0);
    
    const receivablesData = {
        title: "Total Receivables",
        total: totalReceivables,
        current: totalReceivables, // Simplified: all receivables are current
        overdue: 0,
        currency: "₹"
    };

    const payablesData = {
        title: "Total Payables",
        total: totalPayables,
        current: totalPayables, // Simplified: all payables are current
        overdue: 0,
        currency: "₹"
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SummaryCard {...receivablesData} />
                <SummaryCard {...payablesData} />
            </div>

            <CashFlowChart invoices={invoices} purchaseInvoices={purchaseInvoices} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-lg border border-gray-200 h-64">
                    <h3 className="text-sm text-gray-500 uppercase tracking-wider">Income and Expense</h3>
                    <div className="flex items-center justify-center h-full">
                         <p className="text-gray-400">No data available.</p>
                    </div>
                </div>
                 <div className="bg-white p-6 rounded-lg border border-gray-200 h-64">
                    <h3 className="text-sm text-gray-500 uppercase tracking-wider">Top Expenses</h3>
                    <div className="flex items-center justify-center h-full">
                        <p className="text-gray-400">No data available.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;