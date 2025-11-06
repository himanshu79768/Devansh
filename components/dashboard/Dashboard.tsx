import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { PurchaseInvoice } from '../../types';

// Updated InfoCard to use a style object for the background and has light text.
const InfoCard: React.FC<{ value: number | string; label: string; bgStyle: React.CSSProperties }> = ({ value, label, bgStyle }) => (
    <div style={bgStyle} className={`py-8 px-4 rounded-2xl text-center flex flex-col justify-center`}>
      <p className="text-4xl sm:text-5xl font-bold text-gray-100 truncate">{value}</p>
      <p className="text-sm sm:text-base text-gray-300/90 mt-2">{label}</p>
    </div>
);


const Dashboard: React.FC = () => {
    const { invoices, stockItems, customers, suppliers, purchaseInvoices } = useAppContext();
    const [userName, setUserName] = useState('User');
    const [welcomeMessage, setWelcomeMessage] = useState('');

    useEffect(() => {
        try {
            const storedName = localStorage.getItem('userName');
            if (storedName) {
                setUserName(storedName);
            }

            const dashboardVisited = localStorage.getItem('dashboardVisited');
            if (!dashboardVisited) {
                setWelcomeMessage('Welcome');
                localStorage.setItem('dashboardVisited', 'true');
            } else {
                setWelcomeMessage('Welcome back');
            }
        } catch (error) {
            console.error("Could not access localStorage: ", error);
            setWelcomeMessage('Welcome to your dashboard.');
        }
    }, []);
    
    const recentActivities = useMemo(() => {
        const salesActivities = invoices.map(inv => ({
            id: inv.id,
            type: 'Sales' as const,
            partyName: inv.customerName,
            amount: inv.totalAmount,
            timestamp: parseInt(inv.id.replace('INV', ''), 10)
        }));

        const purchaseActivities = purchaseInvoices.map(pInv => ({
            id: pInv.id,
            type: 'Purchase' as const,
            partyName: suppliers.find(s => s.id === pInv.supplierId)?.name || 'Unknown Supplier',
            amount: pInv.totalAmount,
            timestamp: parseInt(pInv.id.replace('PI', ''), 10)
        }));

        return [...salesActivities, ...purchaseActivities]
            .sort((a, b) => b.timestamp - a.timestamp)
            .slice(0, 5);
    }, [invoices, purchaseInvoices, suppliers]);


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
        new Set(stockItems.map(item => item.stockGroup)).size, 
        [stockItems]
    );

    const totalParties = useMemo(() => 
        customers.length + suppliers.length, 
        [customers, suppliers]
    );

    const cardBgStyle = {
      backgroundImage: `linear-gradient(rgba(26, 26, 26, 0.7), rgba(26, 26, 26, 0.7)), url('Icons/logo.jpg')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
    
    const iconColors = ['bg-blue-100 text-blue-800', 'bg-green-100 text-green-800', 'bg-yellow-100 text-yellow-800', 'bg-pink-100 text-pink-800', 'bg-purple-100 text-purple-800'];


    return (
        <div className="space-y-10 pt-16 md:pt-8">
            <img src="Icons/logo.jpg" alt="logo" className="absolute top-6 right-4 md:right-6 lg:right-10 h-12 w-12 object-cover rounded-md" />
            
            <div>
                <div>
                    <h1 className="text-2xl font-bold text-[#2b1f13]">Hi, {userName}</h1>
                    <p className="text-base text-[#2b1f13]/80 mt-2">{welcomeMessage}</p>
                </div>
                
                <div className="mt-8">
                    <p className="text-base text-[#2b1f13]/80">Today's Sales Amount (₹)</p>
                    <p className="text-6xl font-medium text-[#2b1f13] mt-1">
                        {todaysSales.toLocaleString('en-IN', {
                            style: 'currency',
                            currency: 'INR',
                            minimumFractionDigits: 2,
                        })}
                    </p>
                </div>
            </div>
            
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
                <InfoCard value={totalStockQuantity} label="Stock Items" bgStyle={cardBgStyle} />
                <InfoCard value={totalStockGroups} label="Stock Groups" bgStyle={cardBgStyle} />
                <InfoCard value={totalParties} label="Total Parties" bgStyle={cardBgStyle} />
            </div>

            <div className="flex justify-start gap-4">
                <Link 
                    to="/billing/credit" 
                    className="text-center bg-[#154712] text-white font-bold py-4 px-8 rounded-full transition-transform transform hover:scale-105 text-base"
                    style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.2)' }}
                >
                    Sales Invoice
                </Link>
                <Link 
                    to="/purchase" 
                    className="text-center bg-[#b3f077] text-[#154712] font-bold py-4 px-8 rounded-full transition-transform transform hover:scale-105 text-base"
                >
                    Inward Entry
                </Link>
            </div>

            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h2 className="text-base font-semibold text-[#2b1f13]/90">
                        Recent Activity
                    </h2>
                    <Link to="#" className="group flex items-center text-lg font-semibold text-[#154712] hover:underline">
                        See Details
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                    </Link>
                </div>
                
                {recentActivities.length > 0 ? (
                    <div className="space-y-3">
                        {recentActivities.map((activity, index) => (
                            <div key={activity.id} className="bg-white p-4 rounded-xl shadow-subtle border border-gray-100 flex items-center justify-between transition-shadow hover:shadow-md">
                                <div className="flex items-center gap-4">
                                    <div className={`h-14 w-14 rounded-full flex-shrink-0 flex items-center justify-center ${iconColors[index % iconColors.length]}`}>
                                        <span className="text-2xl font-bold">{activity.partyName.charAt(0).toUpperCase()}</span>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-800 text-lg">{activity.partyName}</p>
                                        <p className="text-sm text-gray-500">
                                            {new Date(activity.timestamp).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-xl text-gray-900">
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
                    <div className="text-center py-16 px-6 bg-white rounded-xl border border-gray-100">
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