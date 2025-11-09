import React, { useMemo, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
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


// Summary Card Component
const InfoCard: React.FC<{ value: number; label: string; className?: string }> = ({ value, label, className }) => (
    <div className={`p-4 rounded-lg ${className}`}>
        <p className="text-xs font-semibold uppercase">{label}</p>
        <p className="text-2xl font-bold truncate">{value.toLocaleString('en-IN')}</p>
    </div>
);

const StockGroupRegisterPage: React.FC = () => {
    const { name } = useParams<{ name: string }>();
    const navigate = useNavigate();
    const location = useLocation();
    const { stockItems, invoices, purchaseInvoices } = useAppContext();

    const decodedName = name ? decodeURIComponent(name) : '';
    
    const initialDateRange = (location.state?.dateRange as { from: string; to: string; } | undefined) || getCurrentFinancialYear();
    const [dateRange, setDateRange] = useState(initialDateRange);
    const { fromDate, toDate } = dateRange;

    const registerData = useMemo(() => {
        if (!decodedName || !fromDate || !toDate) return null;

        const itemsInGroup = stockItems.filter(item => item.name === decodedName);
        const itemIdsInGroup = new Set(itemsInGroup.map(item => item.id));

        // 1. Calculate Opening Stock for the period
        let openingStock = 0;
        purchaseInvoices.forEach(pInv => {
            if (pInv.date < fromDate) {
                pInv.items.forEach(item => {
                    if (itemIdsInGroup.has(item.stockItemId)) {
                        openingStock += item.quantity;
                    }
                });
            }
        });
        invoices.forEach(inv => {
            if (inv.date < fromDate) {
                inv.items.forEach(item => {
                    if (itemIdsInGroup.has(item.stockItemId)) {
                        openingStock -= item.quantity;
                    }
                });
            }
        });

        // 2. Gather transactions within the period
        const transactionsInPeriod: any[] = [];
        purchaseInvoices.forEach(pInv => {
            if (pInv.date >= fromDate && pInv.date <= toDate) {
                pInv.items.forEach(item => {
                    if (itemIdsInGroup.has(item.stockItemId)) {
                        transactionsInPeriod.push({
                            id: `${pInv.id}-${item.stockItemId}`,
                            date: pInv.date,
                            particulars: `Purchase #${pInv.entryNumber} (${item.size})`,
                            inQty: item.quantity,
                            outQty: 0,
                            path: `/purchases/invoice/view/${pInv.id}`
                        });
                    }
                });
            }
        });
        invoices.forEach(inv => {
            if (inv.date >= fromDate && inv.date <= toDate) {
                inv.items.forEach(item => {
                    if (itemIdsInGroup.has(item.stockItemId)) {
                        transactionsInPeriod.push({
                            id: `${inv.id}-${item.stockItemId}`,
                            date: inv.date,
                            particulars: `Sales #${inv.invoiceNumber} (${item.size})`,
                            inQty: 0,
                            outQty: item.quantity,
                            path: `/sales/invoice/view/${inv.id}`
                        });
                    }
                });
            }
        });
        
        transactionsInPeriod.sort((a, b) => a.date.localeCompare(b.date));
        
        // 3. Create register entries with running balance
        const entries: any[] = [];
        let runningBalance = openingStock;

        entries.push({
            id: 'opening',
            date: fromDate,
            particulars: 'Opening Stock',
            inQty: 0,
            outQty: 0,
            balance: runningBalance
        });
        
        let totalIn = 0;
        let totalOut = 0;

        transactionsInPeriod.forEach(tx => {
            runningBalance += tx.inQty - tx.outQty;
            totalIn += tx.inQty;
            totalOut += tx.outQty;
            entries.push({
                ...tx,
                balance: runningBalance
            });
        });
        
        return { entries, openingStock, totalIn, totalOut, closingStock: runningBalance };

    }, [decodedName, fromDate, toDate, stockItems, invoices, purchaseInvoices]);
    
    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setDateRange(prev => ({ ...prev, [name]: value }));
    };

    if (!registerData) {
        return (
             <div className="bg-white pt-6 px-6 rounded-xl min-h-full flex flex-col items-center justify-center">
                <p>Loading register data or invalid parameters provided...</p>
                 <button onClick={() => navigate(-1)} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg">Go Back</button>
            </div>
        );
    }
    
    return (
        <div className="bg-white pt-6 rounded-xl min-h-full flex flex-col">
            <header className="px-6 mb-4">
                 <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                         <button onClick={() => navigate(-1)} className="p-2 text-gray-700 hover:text-gray-900 rounded-full hover:bg-gray-100 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Stock Group Register</h1>
                            <p className="text-sm text-gray-500">{decodedName}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                        <label htmlFor="fromDate" className="font-semibold text-gray-600">From</label>
                        <input type="date" id="fromDate" name="fromDate" value={fromDate} onChange={handleDateChange} className="bg-gray-100 text-gray-900 border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                        <label htmlFor="toDate" className="font-semibold text-gray-600">To</label>
                        <input type="date" id="toDate" name="toDate" value={toDate} onChange={handleDateChange} className="bg-gray-100 text-gray-900 border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                    </div>
                </div>
            </header>

            <div className="flex-shrink-0 px-6 mb-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                <InfoCard value={registerData.openingStock} label="Opening Stock" className="bg-gray-100 text-gray-800" />
                <InfoCard value={registerData.totalIn} label="Total In" className="bg-green-100 text-green-800" />
                <InfoCard value={registerData.totalOut} label="Total Out" className="bg-red-100 text-red-800" />
                <InfoCard value={registerData.closingStock} label="Closing Stock" className="bg-blue-100 text-blue-800" />
            </div>

            <div className="flex-grow overflow-auto px-6 pb-6">
                <div className="border border-gray-200 rounded-lg overflow-hidden h-full flex flex-col">
                    <div className="flex-grow overflow-y-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-gray-100 sticky top-0">
                                <tr>
                                    <th className="py-2 px-3 text-left font-semibold text-gray-600">Date</th>
                                    <th className="py-2 px-3 text-left font-semibold text-gray-600">Particulars</th>
                                    <th className="py-2 px-3 text-right font-semibold text-gray-600">In</th>
                                    <th className="py-2 px-3 text-right font-semibold text-gray-600">Out</th>
                                    <th className="py-2 px-3 text-right font-semibold text-gray-600">Balance</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {registerData.entries.map(entry => (
                                    <tr key={entry.id} onClick={() => entry.path && navigate(entry.path)} className={`${entry.path ? 'hover:bg-gray-50 cursor-pointer' : ''} transition-colors`}>
                                        <td className="py-2 px-3 whitespace-nowrap">{new Date(entry.date + 'T00:00:00').toLocaleDateString('en-GB')}</td>
                                        <td className="py-2 px-3 font-medium text-gray-800">{entry.particulars}</td>
                                        <td className="py-2 px-3 text-right text-green-600">{entry.inQty > 0 ? entry.inQty.toLocaleString('en-IN') : ''}</td>
                                        <td className="py-2 px-3 text-right text-red-600">{entry.outQty > 0 ? entry.outQty.toLocaleString('en-IN') : ''}</td>
                                        <td className="py-2 px-3 text-right font-bold text-gray-900">{entry.balance.toLocaleString('en-IN')}</td>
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

export default StockGroupRegisterPage;
