import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';

type FilterType = 'all' | 'sales' | 'purchase';

const TransactionsPage: React.FC = () => {
    const { invoices, purchaseInvoices } = useAppContext();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState<FilterType>('all');

    const allActivities = useMemo(() => {
        const salesActivities = invoices.map(inv => ({
            id: inv.id,
            type: 'Sales' as const,
            partyName: inv.customerName,
            amount: inv.totalAmount,
            date: inv.date,
            docNumber: inv.invoiceNumber,
            path: `/sales/invoice/view/${inv.id}`
        }));

        const purchaseActivities = purchaseInvoices.map(pInv => ({
            id: pInv.id,
            type: 'Purchase' as const,
            partyName: pInv.customerName || 'Unknown Ledger',
            amount: pInv.totalAmount,
            date: pInv.date,
            docNumber: pInv.entryNumber,
            path: `/purchases/invoice/view/${pInv.id}`
        }));

        return [...salesActivities, ...purchaseActivities]
            .sort((a, b) => {
                const dateComparison = b.date.localeCompare(a.date);
                if (dateComparison !== 0) return dateComparison;
                // a simple secondary sort for stability
                if (b.docNumber && a.docNumber) {
                    return b.docNumber.localeCompare(a.docNumber);
                }
                return b.id.localeCompare(a.id);
            });
    }, [invoices, purchaseInvoices]);

    const filteredActivities = useMemo(() => {
        return allActivities.filter(activity => {
            const typeMatch = filterType === 'all' || (filterType === 'sales' && activity.type === 'Sales') || (filterType === 'purchase' && activity.type === 'Purchase');
            
            if (!typeMatch) return false;

            if (!searchTerm) return true;
            
            const lowerCaseSearchTerm = searchTerm.toLowerCase();
            return (
                activity.partyName.toLowerCase().includes(lowerCaseSearchTerm) ||
                activity.docNumber.toLowerCase().includes(lowerCaseSearchTerm)
            );
        });
    }, [allActivities, searchTerm, filterType]);
    
    const FilterControl: React.FC = () => {
        const filterOptions: { id: FilterType, label: string }[] = [
            { id: 'all', label: 'All' },
            { id: 'sales', label: 'Sales' },
            { id: 'purchase', label: 'Purchase' }
        ];

        const buttonsRef = useRef<(HTMLButtonElement | null)[]>([]);
        const [pillStyle, setPillStyle] = useState({});

        useEffect(() => {
            const activeIndex = filterOptions.findIndex(opt => opt.id === filterType);
            const activeButton = buttonsRef.current[activeIndex];
            
            if (activeButton) {
                setPillStyle({
                    left: activeButton.offsetLeft,
                    width: activeButton.offsetWidth,
                    height: activeButton.offsetHeight,
                });
            }
        }, [filterType]);

        return (
            <div className="relative bg-gray-100 p-1 rounded-full flex items-center">
                {filterOptions.map((option, index) => (
                    <button
                        key={option.id}
                        ref={el => buttonsRef.current[index] = el}
                        onClick={() => setFilterType(option.id)}
                        className={`relative z-10 px-4 py-1.5 text-sm font-semibold rounded-full transition-colors duration-300 outline-none ${
                            filterType === option.id 
                            ? 'text-blue-600' 
                            : 'text-gray-600 hover:text-gray-800'
                        }`}
                    >
                        {option.label}
                    </button>
                ))}
                <div 
                    className="absolute bg-white rounded-full shadow-sm transition-all duration-300 ease-in-out"
                    style={pillStyle}
                />
            </div>
        );
    };

    return (
        <div className="bg-white pt-6 rounded-xl min-h-full flex flex-col animate-fade-in-up px-6">
            <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                    <h1 className="text-2xl font-bold text-gray-900">All Transactions</h1>
                </div>

                <div className="relative mb-4">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    </span>
                    <input
                        type="text"
                        placeholder="Search by ledger name or document number..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                
                <div className="flex items-center justify-between gap-2 py-2">
                     <span className="text-sm font-semibold text-gray-600">Filter By:</span>
                    <FilterControl />
                </div>
            </div>

            <div className="flex-grow overflow-auto mt-2 pb-6">
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full bg-white">
                            <thead className="bg-gray-50 sticky top-0 z-10">
                                <tr>
                                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ledger</th>
                                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doc No.</th>
                                    <th className="py-3 px-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                </tr>
                            </thead>
                            <tbody key={filterType + searchTerm} className="divide-y divide-gray-200">
                                {filteredActivities.map((activity, index) => (
                                    <tr 
                                        key={activity.id} 
                                        onClick={() => navigate(activity.path)} 
                                        className="hover:bg-gray-50 transition-colors cursor-pointer item-row-animation"
                                        style={{ animationDelay: `${index * 25}ms` }}
                                    >
                                        <td className="py-3 px-4 whitespace-nowrap text-sm text-gray-600">{new Date(activity.date + 'T00:00:00').toLocaleDateString('en-GB')}</td>
                                        <td className="py-3 px-4 whitespace-nowrap text-sm">
                                             <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${activity.type === 'Sales' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {activity.type}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 whitespace-nowrap text-sm text-gray-800 font-semibold">{activity.partyName}</td>
                                        <td className="py-3 px-4 whitespace-nowrap text-sm font-medium text-gray-800">{activity.docNumber}</td>
                                        <td className="py-3 px-4 whitespace-nowrap text-right text-sm font-bold text-gray-900">
                                            {activity.amount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredActivities.length === 0 && (
                            <div className="text-center py-16 px-6">
                                <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                                    <path vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <h3 className="mt-4 text-lg font-medium text-gray-800">No Transactions Found</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    {searchTerm ? `No results for "${searchTerm}". Try a different search.` : 'Your recent sales and purchases will appear here.'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TransactionsPage;