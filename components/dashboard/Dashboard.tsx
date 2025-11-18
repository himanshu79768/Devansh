import React, { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { SalesIcon, AccountingIcon, StockGroupIcon } from '../../constants';

interface InfoCardProps {
  value: number | string;
  label: string;
  icon: React.FC<{ className?: string }>;
  colors: {
    bg: string;
    text: string;
  };
  delay?: number;
}

const InfoCard: React.FC<InfoCardProps> = ({ value, label, icon: Icon, colors, delay = 0 }) => (
    <div 
        className="bg-white p-4 rounded-2xl shadow-md flex flex-col sm:flex-row items-center gap-4 h-full sm:p-5 transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1 animate-fade-in-up"
        style={{ animationDelay: `${delay}ms` }}
    >
      <div className={`rounded-full p-3 flex-shrink-0 ${colors.bg}`}>
        <Icon className={`w-7 h-7 ${colors.text}`} />
      </div>
      <div className="text-center sm:text-left">
        <p className="text-2xl sm:text-3xl font-bold text-gray-800 truncate">{value}</p>
        <p className="text-xs sm:text-sm text-gray-500">{label}</p>
      </div>
    </div>
);


const Dashboard: React.FC = () => {
    const { invoices, stockItems, customers, purchaseInvoices, userName } = useAppContext();
    const [isFirstLogin, setIsFirstLogin] = useState(false);

    useEffect(() => {
        try {
            const hasLoggedIn = localStorage.getItem('hasLoggedInBefore');
            if (!hasLoggedIn) {
                setIsFirstLogin(true);
                localStorage.setItem('hasLoggedInBefore', 'true');
            }
        } catch (error) {
            console.error("Could not access localStorage: ", error);
            setIsFirstLogin(false);
        }
    }, []);
    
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
                return b.id.localeCompare(a.id);
            })
            .slice(0, 5);
    }, [invoices, purchaseInvoices, customers]);


    const todaysSales = useMemo(() => {
        const today = new Date().toISOString().split('T')[0];
        return invoices
            .filter(invoice => invoice.date === today)
            .reduce((sum, invoice) => sum + invoice.totalAmount, 0);
    }, [invoices]);

    const totalSalesBills = useMemo(() => invoices.length, [invoices]);

    const totalStockGroups = useMemo(() => 
        new Set(stockItems.map(item => item.name?.trim()).filter(Boolean)).size, 
        [stockItems]
    );

    const totalLedgers = useMemo(() => 
        customers.length, 
        [customers]
    );
    
    const iconColors = ['bg-blue-100 text-blue-800', 'bg-green-100 text-green-800', 'bg-yellow-100 text-yellow-800', 'bg-pink-100 text-pink-800', 'bg-purple-100 text-purple-800'];


    return (
        <div className="space-y-6 min-h-full animate-page-load">
            <div className="animate-slide-in-left">
                <h1 className="text-3xl font-medium text-gray-900 font-serif">Hi, {userName}</h1>
                <p className="text-sm text-[#2b1f13]/80">{isFirstLogin ? 'Welcome' : 'Welcome back'}</p>
            </div>
            
            <div className="animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                <p className="text-sm text-[#2b1f13]/80">Today's Sales Amount (₹)</p>
                <p className="text-5xl font-medium text-[#2b1f13] mt-1">
                    {todaysSales.toLocaleString('en-IN', {
                        style: 'currency',
                        currency: 'INR',
                        minimumFractionDigits: 2,
                    })}
                </p>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
                <InfoCard 
                    value={totalSalesBills} 
                    label="Total Sales Bills" 
                    icon={SalesIcon} 
                    colors={{ bg: 'bg-blue-100', text: 'text-blue-600' }}
                    delay={200}
                />
                <InfoCard 
                    value={totalStockGroups} 
                    label="Stock Groups" 
                    icon={StockGroupIcon} 
                    colors={{ bg: 'bg-green-100', text: 'text-green-600' }}
                    delay={300}
                />
                <InfoCard 
                    value={totalLedgers} 
                    label="Total Ledgers" 
                    icon={AccountingIcon} 
                    colors={{ bg: 'bg-purple-100', text: 'text-purple-600' }}
                    delay={400}
                />
            </div>

            <div className="flex justify-start gap-3 animate-fade-in-up" style={{ animationDelay: '500ms' }}>
                <Link 
                    to="/sales/create-invoice" 
                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 text-center bg-blue-600 text-white font-semibold py-3 px-5 rounded-lg shadow-ios hover:bg-blue-700 transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-md active:scale-95 text-base"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    <span>New Sale</span>
                </Link>
                <Link 
                    to="/purchases/add-invoice" 
                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 text-center bg-gray-100 text-gray-800 font-semibold py-3 px-5 rounded-lg border border-gray-200 shadow-ios hover:bg-gray-200 transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-md active:scale-95 text-base"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                    <span>New Purchase</span>
                </Link>
            </div>

            <div className="space-y-4 animate-fade-in-up" style={{ animationDelay: '600ms' }}>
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
                            <div 
                                key={activity.id} 
                                className="bg-white p-3 rounded-xl shadow-subtle flex items-center justify-between transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 animate-fade-in-up"
                                style={{ animationDelay: `${700 + (index * 50)}ms` }}
                            >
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
