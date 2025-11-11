import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { Customer } from '../../types';
import CustomerFormModal from '../manage/CustomerFormModal';
import ConfirmDeleteModal from '../shared/ConfirmDeleteModal';

// --- Custom Dropdown Component ---
interface DropdownOption {
  value: string | number;
  label: string;
}

interface CustomDropdownProps {
  options: DropdownOption[];
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  searchable?: boolean;
  onAddNew?: () => void;
  addNewLabel?: string;
}

const CustomDropdown: React.FC<CustomDropdownProps> = ({ options, value, onChange, placeholder, className, disabled, searchable = true, onAddNew, addNewLabel = "Create New" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(opt => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const filteredOptions = searchable 
    ? options.filter(option => (option.label || '').toLowerCase().includes(searchTerm.toLowerCase()))
    : options;

  const handleSelect = (optionValue: string | number) => {
    onChange(String(optionValue));
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <div
        className={`w-full px-3 py-2 bg-gray-100 text-gray-900 border border-gray-300 rounded-lg flex justify-between items-center ${disabled ? 'cursor-not-allowed bg-gray-200' : 'cursor-pointer'}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        <span className={selectedOption ? 'text-gray-900' : 'text-gray-500'}>
          {selectedOption ? selectedOption.label : placeholder || 'Select...'}
        </span>
        <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      <div className={`absolute z-20 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg flex flex-col max-h-64 transition-all duration-200 ease-out origin-top ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
          {searchable && (
            <div className="p-2 border-b border-gray-200">
              <input
                type="text"
                placeholder="Search..."
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          )}
          <ul className="flex-1 overflow-y-auto">
            {filteredOptions.length > 0 ? (
              filteredOptions.map(option => (
                <li
                  key={option.value}
                  className={`px-4 py-2 cursor-pointer hover:bg-blue-50 text-gray-900 ${value === option.value ? 'bg-blue-100' : ''}`}
                  onMouseDown={(e) => { e.preventDefault(); handleSelect(option.value); }}
                >
                  {option.label}
                </li>
              ))
            ) : (
              <li className="px-4 py-2 text-gray-500">No options found</li>
            )}
          </ul>
          {onAddNew && (
            <div className="border-t border-gray-200">
              <div
                className="px-4 py-2 cursor-pointer text-blue-600 font-semibold hover:bg-blue-50 text-sm"
                onMouseDown={(e) => { e.preventDefault(); onAddNew(); setIsOpen(false); }}
              >
                + {addNewLabel}
              </div>
            </div>
          )}
        </div>
    </div>
  );
};


const AddIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
    </svg>
);

const FilterIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293.707L3.293 7.293A1 1 0 013 6.586V4z" />
    </svg>
);


type LedgerWithBalance = Customer & { balance: number };
type SortByType = 'name' | 'group' | 'balance' | 'station';
type SortDirection = 'asc' | 'desc';
interface SortConfig {
    key: SortByType;
    direction: SortDirection;
}
interface AmountFilter {
    condition: 'above' | 'below';
    value: number | '';
}
interface ActiveFilters {
    group: string[];
    station: string[];
    amount: AmountFilter | null;
}

const LedgersPage: React.FC = () => {
    const { customers, invoices, purchaseInvoices, deleteCustomer, showToast, stations, ledgerGroups, deleteMultipleCustomers } = useAppContext();
    const navigate = useNavigate();
    
    const [isFormModalOpen, setFormModalOpen] = useState(false);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'name', direction: 'asc' });
    const [activeFilters, setActiveFilters] = useState<ActiveFilters>({
        group: [],
        station: [],
        amount: { condition: 'above', value: '' }
    });
    const [isFilterPopoverOpen, setFilterPopoverOpen] = useState(false);
    const filterRef = useRef<HTMLDivElement>(null);

    // State for multi-select
    const [isSelectionMode, setSelectionMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const longPressTimer = useRef<number>();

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

        // Search term filter
        if (searchTerm) {
            const lowerCaseSearch = searchTerm.toLowerCase();
            filtered = filtered.filter(ledger =>
                ledger.name.toLowerCase().includes(lowerCaseSearch)
            );
        }

        // Advanced filters
        if (activeFilters.group.length > 0) {
            filtered = filtered.filter(ledger => ledger.group && activeFilters.group.includes(ledger.group));
        }
        if (activeFilters.station.length > 0) {
            filtered = filtered.filter(ledger => ledger.station && activeFilters.station.includes(ledger.station));
        }
        if (activeFilters.amount && activeFilters.amount.value !== '') {
            const { condition, value } = activeFilters.amount;
            const numericValue = Number(value);
            if (condition === 'above') {
                filtered = filtered.filter(ledger => ledger.balance > numericValue);
            } else {
                filtered = filtered.filter(ledger => ledger.balance < numericValue);
            }
        }

        // Sorting
        return filtered.sort((a, b) => {
            const { key, direction } = sortConfig;
            let comparison = 0;

            const valA = a[key as keyof LedgerWithBalance] || (key === 'balance' ? 0 : '');
            const valB = b[key as keyof LedgerWithBalance] || (key === 'balance' ? 0 : '');


            if (key === 'balance') {
                comparison = (a.balance || 0) - (b.balance || 0);
            } else {
                comparison = String(valA).localeCompare(String(valB));
            }

            return direction === 'asc' ? comparison : -comparison;
        });

    }, [ledgersWithBalance, searchTerm, activeFilters, sortConfig]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
                setFilterPopoverOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [filterRef]);
    
    useEffect(() => {
        if (isSelectionMode && selectedIds.length === 0) {
            cancelSelectionMode();
        }
    }, [selectedIds, isSelectionMode]);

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
            } catch (error) {
                showToast((error as Error).message, 'error');
            }
            setSelectedCustomer(null);
        }
    };

    const handleSort = (key: SortByType) => {
        setSortConfig(prev => {
            if (prev.key === key) {
                return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
            }
            return { key, direction: 'asc' };
        });
    };
    
    const handleTouchStart = (ledgerId: string) => {
        longPressTimer.current = window.setTimeout(() => {
            setSelectionMode(true);
            setSelectedIds([ledgerId]);
        }, 500);
    };

    const handleTouchEnd = () => {
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
        }
    };

    const handleRowClick = (ledger: LedgerWithBalance) => {
        if (isSelectionMode) {
            setSelectedIds(prev => 
                prev.includes(ledger.id) 
                ? prev.filter(id => id !== ledger.id) 
                : [...prev, ledger.id]
            );
        } else {
            navigate(`/ledgers/statement/${ledger.id}`);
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
        await deleteMultipleCustomers(selectedIds);
        cancelSelectionMode();
    };

    const formatBalance = (balance: number) => {
        return `₹${Math.abs(balance).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const getGroupColor = (group?: string) => {
        const colors: { [key: string]: string } = {
            'Sundry Debtors': 'bg-blue-100 text-blue-800',
            'Sundry Creditors': 'bg-green-100 text-green-800',
        };
        const defaultColor = 'bg-gray-100 text-gray-800';

        if (!group) return defaultColor;
        
        let hash = 0;
        for (let i = 0; i < group.length; i++) {
            hash = group.charCodeAt(i) + ((hash << 5) - hash);
        }
        
        const dynamicColors = [
            'bg-purple-100 text-purple-800', 'bg-pink-100 text-pink-800',
            'bg-yellow-100 text-yellow-800', 'bg-indigo-100 text-indigo-800',
        ];

        return colors[group] || dynamicColors[Math.abs(hash) % dynamicColors.length] || defaultColor;
    };

    const ThSortable: React.FC<{ sortKey: SortByType; label: string; className?: string }> = ({ sortKey, label, className }) => {
        const isSorting = sortConfig.key === sortKey;
        const Icon = sortConfig.direction === 'asc' ? 
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg> :
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>;
        
        return (
            <th className={`py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider ${className || ''}`}>
                <button onClick={() => handleSort(sortKey)} className="flex items-center hover:text-gray-800 transition-colors">
                    {label}
                    {isSorting && Icon}
                </button>
            </th>
        );
    };

    const FilterPopover: React.FC = () => {
        const [tempFilters, setTempFilters] = useState<ActiveFilters>(activeFilters);
        
        const handleGroupChange = (group: string) => {
            setTempFilters(prev => {
                const newGroups = prev.group.includes(group) ? prev.group.filter(g => g !== group) : [...prev.group, group];
                return { ...prev, group: newGroups };
            });
        };
        
        const handleStationChange = (station: string) => {
            setTempFilters(prev => {
                const newStations = prev.station.includes(station) ? prev.station.filter(s => s !== station) : [...prev.station, station];
                return { ...prev, station: newStations };
            });
        };
        
        const handleAmountConditionChange = (condition: string) => {
            setTempFilters(prev => ({
                ...prev,
                amount: {
                    ...(prev.amount!),
                    condition: condition as 'above' | 'below',
                }
            }));
        };

        const handleAmountValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const { value } = e.target;
            setTempFilters(prev => ({
                ...prev,
                amount: { 
                    ...(prev.amount!),
                    value: value === '' ? '' : Number(value)
                }
            }));
        };
        
        const applyFilters = () => {
            setActiveFilters(tempFilters);
            setFilterPopoverOpen(false);
        };
        
        const clearFilters = () => {
            const cleared = { group: [], station: [], amount: { condition: 'above', value: '' } };
            setTempFilters(cleared);
            setActiveFilters(cleared);
            setFilterPopoverOpen(false);
        };

        const amountConditionOptions = [
            { value: 'above', label: 'Above' },
            { value: 'below', label: 'Below' },
        ];

        return (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-xl border z-20 p-4 space-y-4">
                <h4 className="font-semibold text-gray-800">Filter Ledgers</h4>
                
                <div>
                    <label className="text-sm font-medium text-gray-700">Group</label>
                    <div className="flex flex-wrap gap-2 mt-1">
                        {ledgerGroups.map(group => (
                             <button key={group} onClick={() => handleGroupChange(group)} className={`px-2 py-1 text-xs rounded-full ${tempFilters.group.includes(group) ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800'}`}>{group}</button>
                        ))}
                    </div>
                </div>
                
                <div>
                    <label className="text-sm font-medium text-gray-700">Station</label>
                    <div className="flex flex-wrap gap-2 mt-1">
                        {stations.map(station => (
                             <button key={station} onClick={() => handleStationChange(station)} className={`px-2 py-1 text-xs rounded-full ${tempFilters.station.includes(station) ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800'}`}>{station}</button>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="text-sm font-medium text-gray-700">Balance</label>
                    <div className="flex items-center gap-2 mt-1">
                         <CustomDropdown
                            options={amountConditionOptions}
                            value={tempFilters.amount?.condition || 'above'}
                            onChange={handleAmountConditionChange}
                            searchable={false}
                            className="flex-shrink-0"
                        />
                        <input
                            type="number"
                            name="value"
                            value={tempFilters.amount?.value || ''}
                            onChange={handleAmountValueChange}
                            placeholder="Amount"
                            className="w-full px-3 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>

                <div className="flex justify-between items-center pt-2 border-t mt-4">
                    <button onClick={clearFilters} className="text-sm text-gray-600 hover:underline">Clear all</button>
                    <button onClick={applyFilters} className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg text-sm hover:bg-blue-700">Apply</button>
                </div>
            </div>
        );
    };

    const totalActiveFilters = activeFilters.group.length + activeFilters.station.length + (activeFilters.amount && activeFilters.amount.value !== '' ? 1 : 0);

    return (
        <div className="bg-white pt-6 rounded-xl min-h-full flex flex-col">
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
                    <h1 className="text-2xl font-bold text-gray-900">Ledger Book</h1>
                    <div className="flex items-center gap-2">
                        <div ref={filterRef} className="relative">
                            <button onClick={() => setFilterPopoverOpen(o => !o)} className="relative flex items-center gap-2 border border-gray-300 text-gray-800 font-semibold bg-white rounded-lg hover:bg-gray-50 transition-colors px-4 py-2">
                                <FilterIcon />
                                <span>Filter</span>
                                {totalActiveFilters > 0 && (
                                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-white text-xs font-bold">{totalActiveFilters}</span>
                                )}
                            </button>
                            {isFilterPopoverOpen && <FilterPopover />}
                        </div>
                        <button
                            onClick={handleAdd}
                            className="flex items-center gap-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 active:scale-95 px-4 py-2"
                        >
                            <AddIcon />
                            <span className="hidden sm:inline">Add Ledger</span>
                        </button>
                    </div>
                </div>
            )}


            <div className="relative mb-4">
                 <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </span>
                <input
                    type="text"
                    placeholder="Search ledgers by name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={isSelectionMode}
                />
            </div>

            <div className="flex-grow overflow-auto">
                 <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full bg-white">
                             <thead className="bg-gray-50">
                                <tr>
                                    <ThSortable sortKey="name" label="Name" className="text-left" />
                                    <ThSortable sortKey="group" label="Type" className="text-left" />
                                    <ThSortable sortKey="station" label="Station" className="text-left" />
                                    <ThSortable sortKey="balance" label="Amount" className="text-right" />
                                    <th className="py-3 px-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {sortedAndFilteredLedgers.map(ledger => (
                                     <tr 
                                        key={ledger.id} 
                                        onClick={() => handleRowClick(ledger)} 
                                        onTouchStart={() => handleTouchStart(ledger.id)}
                                        onMouseDown={() => handleTouchStart(ledger.id)}
                                        onTouchEnd={handleTouchEnd}
                                        onMouseUp={handleTouchEnd}
                                        onMouseLeave={handleTouchEnd}
                                        onContextMenu={(e) => { e.preventDefault(); }}
                                        className={`transition-colors cursor-pointer ${isSelectionMode ? 'select-none' : 'hover:bg-gray-50'} ${selectedIds.includes(ledger.id) ? 'bg-blue-100 hover:bg-blue-200' : ''}`}
                                    >
                                        <td className="py-3 px-4 whitespace-nowrap text-sm font-medium text-gray-900">{ledger.name}</td>
                                        <td className="py-3 px-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getGroupColor(ledger.group)}`}>
                                                {ledger.group || 'N/A'}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 whitespace-nowrap text-sm text-gray-600">{ledger.station || 'N/A'}</td>
                                        <td className={`py-3 px-4 whitespace-nowrap text-right font-bold text-sm ${ledger.balance > 0 ? 'text-green-600' : ledger.balance < 0 ? 'text-red-600' : 'text-gray-800'}`}>
                                            {formatBalance(ledger.balance)}
                                        </td>
                                        <td className="py-3 px-4 whitespace-nowrap text-right text-sm font-medium">
                                            {isSelectionMode ? (
                                                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ml-auto ${selectedIds.includes(ledger.id) ? 'bg-blue-600 border-blue-600' : 'border-gray-400'}`}>
                                                    {selectedIds.includes(ledger.id) && <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                                                </div>
                                            ) : (
                                                <div className="flex justify-end items-center gap-2 sm:gap-4">
                                                    <button onClick={(e) => { e.stopPropagation(); handleEdit(ledger); }} className="px-3 py-1 text-xs sm:text-sm font-semibold text-blue-700 bg-blue-100 rounded-full hover:bg-blue-200 transition-colors">Edit</button>
                                                    <button onClick={(e) => { e.stopPropagation(); handleDelete(ledger); }} className="px-3 py-1 text-xs sm:text-sm font-semibold text-red-700 bg-red-100 rounded-full hover:bg-red-200 transition-colors">Delete</button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                         {sortedAndFilteredLedgers.length === 0 && (
                            <div className="text-center py-16 px-6">
                                <h3 className="text-lg font-medium text-gray-800">No Ledgers Found</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    {searchTerm || totalActiveFilters > 0 ? `No results match your criteria.` : 'Click "Add Ledger" to create your first one.'}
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
                onClose={() => { setDeleteModalOpen(false); setSelectedCustomer(null); }}
                onConfirm={isSelectionMode ? confirmMultiDelete : confirmDelete}
                title={isSelectionMode ? `Delete ${selectedIds.length} Ledgers?` : "Delete Ledger"}
                message={isSelectionMode 
                    ? `This will also delete all associated sales and purchase invoices for the selected ledgers. This action cannot be undone.` 
                    : `Are you sure you want to delete "${selectedCustomer?.name}"? This will also delete all their invoices.`}
            />
        </div>
    );
};

export default LedgersPage;
