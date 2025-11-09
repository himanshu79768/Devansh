import React, { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';

// Helper to get current financial year dates (April 1 - March 31)
const getCurrentFinancialYear = () => {
    const today = new Date();
    const currentMonth = today.getMonth(); // 0-11
    const currentYear = today.getFullYear();
    let startYear;

    if (currentMonth >= 3) { // April or later
        startYear = currentYear;
    } else { // Jan, Feb, March
        startYear = currentYear - 1;
    }

    const fromDate = new Date(startYear, 3, 1).toISOString().split('T')[0];
    const toDate = new Date(startYear + 1, 2, 31).toISOString().split('T')[0];
    
    return { fromDate, toDate };
};


const LedgerStatementPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { customers, invoices, purchaseInvoices } = useAppContext();
    
    const [dateRange, setDateRange] = useState(getCurrentFinancialYear());
    const defaultDateRange = useMemo(() => getCurrentFinancialYear(), []);

    const isDateFilterDirty = dateRange.fromDate !== defaultDateRange.fromDate || dateRange.toDate !== defaultDateRange.toDate;

    const customer = useMemo(() => customers.find(c => c.id === id), [customers, id]);

    const statementData = useMemo(() => {
        if (!customer) return null;

        // Calculate opening balance for the selected period by summing all transactions before the start date
        let openingBalanceForPeriod = customer.openingBalance || 0;

        // User Request: Sales are Debit (increase balance), Purchases are Credit (decrease balance)
        invoices.forEach(inv => {
            if (inv.customerId === id && inv.date < dateRange.fromDate) {
                openingBalanceForPeriod += inv.totalAmount; 
            }
        });
        purchaseInvoices.forEach(pInv => {
            if (pInv.customerId === id && pInv.date < dateRange.fromDate) {
                openingBalanceForPeriod -= pInv.totalAmount;
            }
        });

        // Get transactions within the period
        const salesTransactions = invoices
            .filter(inv => inv.customerId === id && inv.date >= dateRange.fromDate && inv.date <= dateRange.toDate)
            .map(inv => ({
                date: inv.date,
                particulars: `Sales - #${inv.invoiceNumber}`,
                docNumber: inv.invoiceNumber,
                debit: inv.totalAmount, // Sales are Debit
                credit: 0,
                id: inv.id,
                path: `/sales/invoice/view/${inv.id}`
            }));

        const purchaseTransactions = purchaseInvoices
            .filter(pInv => pInv.customerId === id && pInv.date >= dateRange.fromDate && pInv.date <= dateRange.toDate)
            .map(pInv => ({
                date: pInv.date,
                particulars: `Purchase - #${pInv.entryNumber}`,
                docNumber: pInv.entryNumber,
                debit: 0,
                credit: pInv.totalAmount, // Purchases are Credit
                id: pInv.id,
                path: `/purchases/invoice/view/${pInv.id}`
            }));
        
        const allTransactions = [...salesTransactions, ...purchaseTransactions]
            .sort((a, b) => a.date.localeCompare(b.date));

        let runningBalance = openingBalanceForPeriod;
        const entries: any[] = [];

        entries.push({
            date: dateRange.fromDate, 
            particulars: 'Opening Balance',
            debit: 0,
            credit: 0,
            balance: runningBalance
        });

        let totalDebit = 0;
        let totalCredit = 0;

        for (const tx of allTransactions) {
            runningBalance += tx.debit - tx.credit;
            totalDebit += tx.debit;
            totalCredit += tx.credit;
            entries.push({
                ...tx,
                balance: runningBalance
            });
        }
        
        return { entries, openingBalance: openingBalanceForPeriod, totalDebit, totalCredit, closingBalance: runningBalance };

    }, [customer, invoices, purchaseInvoices, id, dateRange]);
    
    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setDateRange(prev => ({ ...prev, [name]: value }));
    };

    const handleClearFilter = () => {
        setDateRange(getCurrentFinancialYear());
    };

    if (!customer || !statementData) {
        return (
            <div className="bg-white pt-6 px-6 rounded-xl min-h-full flex items-center justify-center">
                <p>Ledger not found.</p>
            </div>
        );
    }
    
    const formatCurrency = (amount: number) => {
        return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const formatBalance = (balance: number) => {
        const formatted = `₹${Math.abs(balance).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        if (balance === 0) return formatted;
        // A positive balance means Dr > Cr, so it's a Debit balance (receivable).
        // A negative balance means Cr > Dr, so it's a Credit balance (payable).
        return balance > 0 ? `${formatted} Dr` : `${formatted} Cr`;
    };

    return (
        <div className="bg-white pt-6 rounded-xl min-h-full flex flex-col">
            <header className="px-6 mb-4">
                 <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                         <button onClick={() => navigate(-1)} className="p-2 text-gray-700 hover:text-gray-900 rounded-full hover:bg-gray-100 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">{customer.name}</h1>
                            <p className="text-sm text-gray-500">{customer.station || 'No Station'}</p>
                        </div>
                    </div>
                    <div className="hidden md:flex items-center gap-2 text-sm">
                        <label htmlFor="fromDate" className="font-semibold text-gray-600">From</label>
                        <input type="date" id="fromDate" name="fromDate" value={dateRange.fromDate} onChange={handleDateChange} className="bg-gray-100 text-gray-900 border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                        <label htmlFor="toDate" className="font-semibold text-gray-600">To</label>
                        <input type="date" id="toDate" name="toDate" value={dateRange.toDate} onChange={handleDateChange} className="bg-gray-100 text-gray-900 border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                        <button 
                            onClick={handleClearFilter} 
                            disabled={!isDateFilterDirty}
                            className="ml-2 px-3 py-1 text-xs font-semibold rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed enabled:hover:bg-blue-200 bg-blue-100 text-blue-700"
                        >
                            Reset
                        </button>
                    </div>
                </div>
                {/* Date inputs for mobile */}
                <div className="md:hidden flex flex-col gap-2 mt-4">
                    <div className="flex items-center justify-between gap-4 text-sm">
                        <div className="flex-1 flex items-center gap-2">
                            <label htmlFor="fromDateMobile" className="font-semibold text-gray-600">From</label>
                            <input type="date" id="fromDateMobile" name="fromDate" value={dateRange.fromDate} onChange={handleDateChange} className="w-full bg-gray-100 text-gray-900 border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                        </div>
                        <div className="flex-1 flex items-center gap-2">
                            <label htmlFor="toDateMobile" className="font-semibold text-gray-600">To</label>
                            <input type="date" id="toDateMobile" name="toDate" value={dateRange.toDate} onChange={handleDateChange} className="w-full bg-gray-100 text-gray-900 border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <button 
                            onClick={handleClearFilter}
                            disabled={!isDateFilterDirty}
                            className="px-3 py-1 text-xs font-semibold rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed enabled:hover:bg-blue-200 bg-blue-100 text-blue-700"
                        >
                            Reset to Financial Year
                        </button>
                    </div>
                </div>
            </header>

            <div className="px-6 mb-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-xs text-gray-500 font-semibold">Opening</p>
                    <p className="text-lg font-bold text-gray-800">{formatBalance(statementData.openingBalance)}</p>
                </div>
                 <div className="bg-green-50 p-3 rounded-lg">
                    <p className="text-xs text-green-600 font-semibold">Total Debit</p>
                    <p className="text-lg font-bold text-green-800">{formatCurrency(statementData.totalDebit)}</p>
                </div>
                <div className="bg-red-50 p-3 rounded-lg">
                    <p className="text-xs text-red-600 font-semibold">Total Credit</p>
                    <p className="text-lg font-bold text-red-800">{formatCurrency(statementData.totalCredit)}</p>
                </div>
                 <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-xs text-gray-500 font-semibold">Closing</p>
                    <p className="text-lg font-bold text-gray-800">{formatBalance(statementData.closingBalance)}</p>
                </div>
            </div>

            <div className="flex-grow overflow-auto px-6 pb-6">
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full bg-white">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Particulars</th>
                                    <th className="py-3 px-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Debit</th>
                                    <th className="py-3 px-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Credit</th>
                                    <th className="py-3 px-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Balance</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {statementData.entries.map((entry, index) => (
                                    <tr 
                                        key={entry.id || `entry-${index}`} 
                                        onClick={() => entry.path && navigate(entry.path)} 
                                        className={`${entry.path ? 'hover:bg-gray-50 cursor-pointer' : ''} transition-colors`}
                                    >
                                        <td className="py-3 px-4 whitespace-nowrap text-sm text-gray-600">{entry.date ? new Date(entry.date + 'T00:00:00').toLocaleDateString('en-GB') : ''}</td>
                                        <td className="py-3 px-4 whitespace-nowrap text-sm font-medium text-gray-800">{entry.particulars}</td>
                                        <td className="py-3 px-4 whitespace-nowrap text-right text-sm text-green-600">{entry.debit > 0 ? formatCurrency(entry.debit) : '-'}</td>
                                        <td className="py-3 px-4 whitespace-nowrap text-right text-sm text-red-600">{entry.credit > 0 ? formatCurrency(entry.credit) : '-'}</td>
                                        <td className={`py-3 px-4 whitespace-nowrap text-right text-sm font-semibold ${entry.balance > 0 ? 'text-green-700' : entry.balance < 0 ? 'text-red-700' : 'text-gray-800'}`}>
                                            {formatBalance(entry.balance)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LedgerStatementPage;