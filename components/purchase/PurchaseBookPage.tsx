import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import PurchaseCsvImportModal from './PurchaseCsvImportModal';
import ConfirmDeleteModal from '../shared/ConfirmDeleteModal';

const AddIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
    </svg>
);

const CsvIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);

type SortByType = 'date' | 'partyName' | 'station';

const PurchaseBookPage: React.FC = () => {
    const { purchaseInvoices, customers, deleteMultiplePurchaseInvoices } = useAppContext();
    const navigate = useNavigate();

    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState<SortByType>('date');
    const [printCounts, setPrintCounts] = useState<Record<string, number>>({});
    const [isCsvModalOpen, setCsvModalOpen] = useState(false);

    // State for multi-select
    const [isSelectionMode, setSelectionMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
    const longPressTimer = useRef<number>();

    useEffect(() => {
        try {
            const storedCounts = localStorage.getItem('purchasePrintCounts');
            if (storedCounts) {
                setPrintCounts(JSON.parse(storedCounts));
            }
        } catch (e) {
            console.error("Failed to load purchase print counts from localStorage", e);
        }
    }, []);

    const sortedInvoices = useMemo(() => {
        const customerMap = new Map(customers.map(c => [c.id, c]));
        const enrichedInvoices = purchaseInvoices.map(inv => ({
            ...inv,
            station: customerMap.get(inv.customerId)?.station || 'N/A'
        }));

        return [...enrichedInvoices].sort((a, b) => {
            switch(sortBy) {
                case 'partyName':
                    return a.customerName.localeCompare(b.customerName);
                case 'station':
                    return a.station.localeCompare(b.station);
                case 'date':
                default:
                    const dateComparison = b.date.localeCompare(a.date);
                    if (dateComparison !== 0) return dateComparison;
                    return (parseInt(b.entryNumber, 10) || 0) - (parseInt(a.entryNumber, 10) || 0);
            }
        });
    }, [purchaseInvoices, customers, sortBy]);

    const filteredInvoices = useMemo(() => {
        if (!searchTerm) return sortedInvoices;
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        return sortedInvoices.filter(inv =>
            inv.customerName.toLowerCase().includes(lowerCaseSearchTerm) ||
            inv.entryNumber.toLowerCase().includes(lowerCaseSearchTerm)
        );
    }, [sortedInvoices, searchTerm]);

     const handleTouchStart = (invoiceId: string) => {
        longPressTimer.current = window.setTimeout(() => {
            setSelectionMode(true);
            setSelectedIds([invoiceId]);
        }, 500);
    };

    const handleTouchEnd = () => {
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
        }
    };

    const handleRowClick = (invoiceId: string) => {
        if (isSelectionMode) {
            setSelectedIds(prev => 
                prev.includes(invoiceId) 
                ? prev.filter(id => id !== invoiceId) 
                : [...prev, invoiceId]
            );
        } else {
            navigate(`/purchases/invoice/view/${invoiceId}`);
        }
    };

    const cancelSelectionMode = () => {
        setSelectionMode(false);
        setSelectedIds([]);
    };
    
    const handleMultiDelete = () => {
        if (selectedIds.length > 0) {
            setDeleteModalOpen(true);
        }
    };

    const confirmMultiDelete = async () => {
        await deleteMultiplePurchaseInvoices(selectedIds);
        cancelSelectionMode();
    };

    useEffect(() => {
        if (isSelectionMode && selectedIds.length === 0) {
            cancelSelectionMode();
        }
    }, [selectedIds, isSelectionMode]);

    const SortControl: React.FC = () => {
        const sortOptions: { id: SortByType, label: string }[] = [
            { id: 'date', label: 'Date' },
            { id: 'partyName', label: 'Ledger' },
            { id: 'station', label: 'Station' }
        ];

        const buttonsRef = useRef<(HTMLButtonElement | null)[]>([]);
        const [pillStyle, setPillStyle] = useState({});

        useEffect(() => {
            const activeIndex = sortOptions.findIndex(opt => opt.id === sortBy);
            const activeButton = buttonsRef.current[activeIndex];
            
            if (activeButton) {
                setPillStyle({
                    left: activeButton.offsetLeft,
                    width: activeButton.offsetWidth,
                    height: activeButton.offsetHeight,
                });
            }
        }, [sortBy]);

        return (
            <div className="relative bg-gray-100 p-1 rounded-full flex items-center">
                {sortOptions.map((option, index) => (
                    <button
                        key={option.id}
                        ref={el => buttonsRef.current[index] = el}
                        onClick={() => setSortBy(option.id)}
                        className={`relative z-10 px-4 py-1.5 text-sm font-semibold rounded-full transition-colors duration-300 outline-none ${
                            sortBy === option.id 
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
        <div className="bg-white pt-6 rounded-xl min-h-full flex flex-col animate-fade-in-up">
            <div className="px-6">
                {isSelectionMode ? (
                     <div className="flex items-center justify-between gap-4 mb-4">
                        <div className="flex items-center gap-2">
                            <button onClick={cancelSelectionMode} className="p-2 text-gray-700 hover:text-gray-900 rounded-full hover:bg-gray-100 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                            <h1 className="text-xl font-bold text-gray-900">{selectedIds.length} selected</h1>
                        </div>
                        <button onClick={handleMultiDelete} className="flex items-center gap-2 text-red-600 font-semibold bg-red-100 rounded-lg hover:bg-red-200 transition-all px-4 py-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            Delete
                        </button>
                    </div>
                ) : (
                    <div className="flex items-center justify-between gap-4 mb-4">
                        <h1 className="text-2xl font-bold text-gray-900">Purchase Book</h1>
                        <div className="flex items-center gap-2">
                             <button
                                onClick={() => setCsvModalOpen(true)}
                                className="cursor-pointer border border-gray-300 text-gray-800 font-semibold bg-white rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center p-2 sm:px-4 sm:py-2"
                            >
                                <CsvIcon />
                                <span className="hidden sm:inline sm:ml-2">Import CSV</span>
                            </button>
                            <Link to="/purchases/add-invoice" className="flex items-center gap-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 active:scale-95 px-4 py-2">
                                <AddIcon />
                                <span className="hidden sm:inline">Add Purchase</span>
                            </Link>
                        </div>
                    </div>
                )}


                <div className="relative mb-2">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    </span>
                    <input
                        type="text"
                        placeholder="Search by ledger name or entry number..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={isSelectionMode}
                    />
                </div>
                
                <div className="flex items-center justify-between gap-2 py-2">
                    <span className="text-sm font-semibold text-gray-600">Sort By:</span>
                    <SortControl />
                </div>
            </div>

            <div className="flex-grow overflow-auto mt-2 px-6 pb-6">
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full bg-white">
                            <thead className="bg-gray-50 sticky top-0 z-10">
                                <tr>
                                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Entry No.</th>
                                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ledger</th>
                                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Station</th>
                                    <th className="py-3 px-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                    <th className="py-3 px-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Prints</th>
                                </tr>
                            </thead>
                            <tbody key={sortBy + searchTerm} className="divide-y divide-gray-200">
                                {filteredInvoices.map((invoice, index) => (
                                    <tr 
                                        key={invoice.id} 
                                        onClick={() => handleRowClick(invoice.id)} 
                                        onTouchStart={() => handleTouchStart(invoice.id)}
                                        onMouseDown={() => handleTouchStart(invoice.id)}
                                        onTouchEnd={handleTouchEnd}
                                        onMouseUp={handleTouchEnd}
                                        onMouseLeave={handleTouchEnd}
                                        onContextMenu={(e) => { e.preventDefault(); }}
                                        className={`transition-colors cursor-pointer ${isSelectionMode ? 'select-none' : 'hover:bg-gray-50'} ${selectedIds.includes(invoice.id) ? 'bg-blue-100 hover:bg-blue-200' : ''}`}
                                        style={{ animationDelay: `${index * 25}ms` }}
                                    >
                                        <td className="py-3 px-4 whitespace-nowrap text-sm text-gray-600">{new Date(invoice.date + 'T00:00:00').toLocaleDateString('en-GB')}</td>
                                        <td className="py-3 px-4 whitespace-nowrap text-sm font-medium text-gray-800">{invoice.entryNumber}</td>
                                        <td className="py-3 px-4 whitespace-nowrap text-sm text-gray-800 font-semibold">{invoice.customerName}</td>
                                        <td className="py-3 px-4 whitespace-nowrap text-sm text-gray-600">{invoice.station}</td>
                                        <td className="py-3 px-4 whitespace-nowrap text-right text-sm font-bold text-gray-900">
                                            {invoice.totalAmount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                                        </td>
                                        <td className="py-3 px-4 whitespace-nowrap text-center">
                                             {isSelectionMode ? (
                                                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mx-auto ${selectedIds.includes(invoice.id) ? 'bg-blue-600 border-blue-600' : 'border-gray-400'}`}>
                                                    {selectedIds.includes(invoice.id) && <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                                                </div>
                                            ) : (
                                                <span
                                                    className="inline-block w-8 text-center px-2 py-1 text-sm font-bold text-gray-700 bg-gray-100 rounded-full"
                                                    aria-label={`Prints: ${printCounts[invoice.id] || 0}`}
                                                >
                                                    {printCounts[invoice.id] || '-'}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredInvoices.length === 0 && (
                            <div className="text-center py-16 px-6">
                                <h3 className="text-lg font-medium text-gray-800">No Purchases Found</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    {searchTerm ? `No results for "${searchTerm}". Try a different search.` : 'Create a new purchase entry to see it here.'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
             <PurchaseCsvImportModal
                isOpen={isCsvModalOpen}
                onClose={() => setCsvModalOpen(false)}
            />
            <ConfirmDeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={confirmMultiDelete}
                title={`Delete ${selectedIds.length} Purchases?`}
                message={`This will also adjust stock quantities for the deleted entries. This action cannot be undone.`}
            />
        </div>
    );
};

export default PurchaseBookPage;
