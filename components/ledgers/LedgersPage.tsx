import React, { useState, useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Customer } from '../../types';
import CustomerFormModal from '../manage/CustomerFormModal';
import ConfirmDeleteModal from '../shared/ConfirmDeleteModal';

const AddIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
    </svg>
);

type LedgerWithBalance = Customer & { balance: number };
type SortByType = 'name' | 'type' | 'amount';

const LedgersPage: React.FC = () => {
    const { customers, invoices, purchaseInvoices, deleteCustomer, showToast } = useAppContext();
    
    const [isFormModalOpen, setFormModalOpen] = useState(false);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState<SortByType>('name');

    const ledgersWithBalance = useMemo((): LedgerWithBalance[] => {
        return customers.map(customer => {
            const salesTotal = invoices
                .filter(inv => inv.customerId === customer.id)
                .reduce((sum, inv) => sum + inv.totalAmount, 0);

            const purchaseTotal = purchaseInvoices
                .filter(inv => inv.customerId === customer.id)
                .reduce((sum, inv) => sum + inv.totalAmount, 0);

            const balance = (customer.openingBalance || 0) + salesTotal - purchaseTotal;
            
            return {
                ...customer,
                balance,
            };
        });
    }, [customers, invoices, purchaseInvoices]);

    const sortedAndFilteredLedgers = useMemo(() => {
        let filtered = ledgersWithBalance;

        if (searchTerm) {
            const lowerCaseSearch = searchTerm.toLowerCase();
            filtered = filtered.filter(ledger => 
                ledger.name.toLowerCase().includes(lowerCaseSearch) ||
                (ledger.group || '').toLowerCase().includes(lowerCaseSearch)
            );
        }

        return filtered.sort((a, b) => {
            switch(sortBy) {
                case 'type':
                    return (a.group || '').localeCompare(b.group || '');
                case 'amount':
                    return b.balance - a.balance;
                case 'name':
                default:
                    return a.name.localeCompare(b.name);
            }
        });
    }, [ledgersWithBalance, searchTerm, sortBy]);
    
    const handleAdd = () => {
        setSelectedCustomer(null);
        setFormModalOpen(true);
    };
    
    const handleEdit = (customer: Customer) => {
        setSelectedCustomer(customer);
        setFormModalOpen(true);
    };

    const handleDelete = (customer: Customer) => {
        setSelectedCustomer(customer);
        setDeleteModalOpen(true);
    };
    
    const confirmDelete = async () => {
        if (selectedCustomer) {
            try {
                await deleteCustomer(selectedCustomer.id);
                showToast(`Ledger "${selectedCustomer.name}" deleted.`, 'success');
            } catch (error) {
                showToast((error as Error).message, 'error');
            }
            setSelectedCustomer(null);
        }
    };

    const formatBalance = (balance: number) => {
        if (balance === 0) return '₹0.00';
        const formatted = `₹${Math.abs(balance).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        return balance > 0 ? `${formatted} Dr.` : `${formatted} Cr.`;
    };

    return (
        <div className="bg-white pt-6 px-6 rounded-xl min-h-full flex flex-col">
            <div className="flex items-center justify-between gap-4 mb-4">
                <h1 className="text-2xl font-bold text-gray-900">Ledger Book</h1>
                <button
                    onClick={handleAdd}
                    className="flex items-center gap-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 active:scale-95 px-4 py-2"
                >
                    <AddIcon />
                    <span className="hidden sm:inline">Add Ledger</span>
                </button>
            </div>

            <div className="relative mb-4">
                 <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </span>
                <input
                    type="text"
                    placeholder="Search ledgers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>
            {/* Add Sort controls if needed */}
            <div className="flex-grow overflow-auto">
                 <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full bg-white">
                             <thead className="bg-gray-50">
                                <tr>
                                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                    <th className="py-3 px-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                    <th className="py-3 px-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {sortedAndFilteredLedgers.map(ledger => (
                                     <tr key={ledger.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="py-4 px-4 whitespace-nowrap font-medium text-gray-900">{ledger.name}</td>
                                        <td className="py-4 px-4 whitespace-nowrap text-gray-600">{ledger.group}</td>
                                        <td className={`py-4 px-4 whitespace-nowrap text-right font-semibold ${ledger.balance > 0 ? 'text-red-600' : ledger.balance < 0 ? 'text-green-600' : 'text-gray-800'}`}>
                                            {formatBalance(ledger.balance)}
                                        </td>
                                        <td className="py-4 px-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end items-center gap-2 sm:gap-4">
                                                <button onClick={() => handleEdit(ledger)} className="px-3 py-1 text-xs sm:text-sm font-semibold text-blue-700 bg-blue-100 rounded-full hover:bg-blue-200 transition-colors">Edit</button>
                                                <button onClick={() => handleDelete(ledger)} className="px-3 py-1 text-xs sm:text-sm font-semibold text-red-700 bg-red-100 rounded-full hover:bg-red-200 transition-colors">Delete</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                         {sortedAndFilteredLedgers.length === 0 && (
                            <div className="text-center py-16 px-6">
                                <h3 className="text-lg font-medium text-gray-800">No Ledgers Found</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    {searchTerm ? `No results for "${searchTerm}".` : 'Click "Add Ledger" to create your first one.'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <CustomerFormModal
                isOpen={isFormModalOpen}
                onClose={() => setFormModalOpen(false)}
                customer={selectedCustomer}
                isFullScreen
            />
             <ConfirmDeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete Ledger"
                message={`Are you sure you want to delete "${selectedCustomer?.name}"? This action cannot be undone.`}
            />
        </div>
    );
};

export default LedgersPage;