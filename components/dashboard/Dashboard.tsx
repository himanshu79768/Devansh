import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';

// Updated InfoCard to be smaller and more compact.
const InfoCard: React.FC<{ value: number | string; label: string; bgStyle: React.CSSProperties }> = ({ value, label, bgStyle }) => (
    <div style={bgStyle} className={`py-6 px-4 rounded-2xl text-center flex flex-col justify-center`}>
      <p className="text-3xl sm:text-4xl font-bold text-gray-100 truncate">{value}</p>
      <p className="text-xs sm:text-sm text-gray-300/90 mt-2">{label}</p>
    </div>
);


const Dashboard: React.FC = () => {
    const { invoices, stockItems, customers, purchaseInvoices } = useAppContext();
    
    const recentActivities = useMemo(() => {
        const salesActivities = invoices.map(inv => ({
            id: inv.id,
            type: 'Sales' as const,
            partyName: inv.customerName,
            amount: inv.totalAmount,
            date: inv.date
        }));

        const purchaseActivities = purchaseInvoices.map(pInv => ({
            id: pInv.id,
            type: 'Purchase' as const,
            partyName: pInv.customerName || 'Unknown Ledger',
            amount: pInv.totalAmount,
            date: pInv.date,
        }));

        return [...salesActivities, ...purchaseActivities]
            .sort((a, b) => {
                const dateComparison = b.date.localeCompare(a.date);
                if (dateComparison !== 0) return dateComparison;
                return b.id.localeCompare(a.id); // Secondary sort for stability
            })
            .slice(0, 5);
    }, [invoices, purchaseInvoices, customers]);


    const todaysSales = useMemo(() => {
        const today = new Date().toISOString().split('T')[0];
        return invoices
            .filter(invoice => invoice.date === today)
            .reduce((sum, invoice) => sum + invoice.totalAmount, 0);
    }, [invoices]);

    const totalStockQuantity = useMemo(() => 
        stockItems.reduce((sum, item) => sum + item.quantity, 0), 
        [stockItems]
    );

    const totalStockGroups = useMemo(() => 
        // FIX: Property 'stockGroup' does not exist on type 'StockItem'.
        // In this app, "Stock Group" refers to the `name` of a stock item, which groups variants.
        new Set(stockItems.map(item => item.name)).size, 
        [stockItems]
    );

    const totalLedgers = useMemo(() => 
        customers.length, 
        [customers]
    );

    const cardBgStyle = {
      backgroundImage: `linear-gradient(rgba(26, 26, 26, 0.7), rgba(26, 26, 26, 0.7)), url('Icons/logo.jpg')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
    
    const iconColors = ['bg-blue-100 text-blue-800', 'bg-green-100 text-green-800', 'bg-yellow-100 text-yellow-800', 'bg-pink-100 text-pink-800', 'bg-purple-100 text-purple-800'];


    return (
        <div className="space-y-6 min-h-full">
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            
            <div>
                <p className="text-sm text-[#2b1f13]/80">Today's Sales Amount (₹)</p>
                <p className="text-5xl font-medium text-[#2b1f13] mt-1">
                    {todaysSales.toLocaleString('en-IN', {
                        style: 'currency',
                        currency: 'INR',
                        minimumFractionDigits: 2,
                    })}
                </p>
            </div>
            
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
                <InfoCard value={totalStockQuantity} label="Stock Items" bgStyle={cardBgStyle} />
                <InfoCard value={totalStockGroups} label="Stock Groups" bgStyle={cardBgStyle} />
                <InfoCard value={totalLedgers} label="Total Ledgers" bgStyle={cardBgStyle} />
            </div>

            <div className="flex justify-start gap-4">
                <Link 
                    to="/sales/create-invoice" 
                    className="text-center bg-[#154712] text-white font-bold py-3 px-6 rounded-full transition-transform transform hover:scale-105 text-sm"
                    style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.2)' }}
                >
                    Sales Invoice
                </Link>
                <Link 
                    to="/purchases/add-invoice" 
                    className="text-center bg-[#b3f077] text-[#154712] font-bold py-3 px-6 rounded-full transition-transform transform hover:scale-105 text-sm"
                >
                    Inward Entry
                </Link>
            </div>

            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-[#2b1f13]/90">
                        Recent Activity
                    </h2>
                    <Link to="/ledgers/transactions" className="group flex items-center text-sm font-semibold text-[#154712] hover:underline">
                        See Details
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                    </Link>
                </div>
                
                {recentActivities.length > 0 ? (
                    <div className="space-y-3">
                        {recentActivities.map((activity, index) => (
                            <div key={activity.id} className="bg-white p-3 rounded-xl shadow-subtle flex items-center justify-between transition-shadow hover:shadow-md">
                                <div className="flex items-center gap-4">
                                    <div className={`h-12 w-12 rounded-full flex-shrink-0 flex items-center justify-center ${iconColors[index % iconColors.length]}`}>
                                        <span className="text-xl font-bold">{activity.partyName.charAt(0).toUpperCase()}</span>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-800 text-base">{activity.partyName}</p>
                                        <p className="text-xs text-gray-500">
                                            {new Date(activity.date + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-lg text-gray-900">
                                        {activity.amount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                                    </p>
                                     <span className={`mt-1 inline-block px-2 py-1 text-xs font-semibold rounded-full ${activity.type === 'Sales' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {activity.type}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 px-6 bg-white rounded-xl">
                        <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                            <path vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <h3 className="mt-4 text-lg font-medium text-gray-800">No Recent Activity</h3>
                        <p className="mt-1 text-sm text-gray-500">Your recent sales and purchases will appear here.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;