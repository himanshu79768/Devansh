import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { PurchaseInvoiceItem, PurchaseInvoice, Customer, StockItem } from '../../types';
import { generatePurchasePDF } from './PurchaseInvoicePDF';
import CustomerFormModal from '../manage/CustomerFormModal';
import UnitFormModal from '../manage/UnitFormModal';
import { numberToWords } from '../../services/numberToWords';
import StockGroupFormModal from '../inventory/StockGroupFormModal';
import ItemSelectionBottomSheet from '../shared/ItemSelectionBottomSheet';
import ConfirmDeleteModal from '../shared/ConfirmDeleteModal';


// A custom, searchable dropdown component to replace native selects.
interface DropdownOption {
  value: string;
  label: string;
}

interface CustomDropdownProps {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  searchable?: boolean;
  onAddNew?: () => void;
  addNewLabel?: string;
}

const CustomDropdown: React.FC<CustomDropdownProps> = ({ options, value, onChange, placeholder, className, disabled, searchable = true, onAddNew, addNewLabel = "Create New Stock Group" }) => {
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
  
  const filteredOptions = options.filter(option =>
    (option.label || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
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
        <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0_0_24_24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      <div className={`absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg flex flex-col max-h-64 transition-all duration-200 ease-out origin-top ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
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
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelect(option.value);
                  }}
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
                onMouseDown={(e) => {
                    e.preventDefault();
                    onAddNew();
                    setIsOpen(false);
                }}
              >
                + {addNewLabel}
              </div>
            </div>
          )}
        </div>
    </div>
  );
};

interface FormDiscount {
  value: number | '';
  type: 'percentage' | 'amount';
}

type FormPurchaseItem = Omit<PurchaseInvoiceItem, 'quantity' | 'purchasePrice' | 'mrp' | 'discount'> & {
  unit: string;
  quantity: number | '';
  purchasePrice: number | '';
  rateA: number | '';
  mrp?: number | '';
  discount: FormDiscount;
  hsnCode: string;
};

const initialItemsState: FormPurchaseItem[] = [{ stockItemId: '', description: '', size: '', unit: '', quantity: '', purchasePrice: '', rateA: '', gstPercentage: 18, mrp: '', discount: { value: '', type: 'percentage' }, hsnCode: '' }];

const PurchaseInvoiceForm: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const location = useLocation();
    const { customers, stockItems, addPurchaseInvoice, purchaseInvoices, showToast, deletePurchaseInvoice, entityDetails, units, addStockItem, nextPurchaseEntryNumber, isPurchaseEntryNumberTaken, updateStockItem, appSettings, updatePurchaseInvoice } = useAppContext();
    const [mode, setMode] = useState<'create' | 'view' | 'edit'>('create');
    const [viewedInvoice, setViewedInvoice] = useState<PurchaseInvoice | null>(null);
    const [currentIndex, setCurrentIndex] = useState(-1);
    const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isCustomerModalOpen, setCustomerModalOpen] = useState(false);
    const [isUnitModalOpen, setUnitModalOpen] = useState(false);
    const [isStockGroupModalOpen, setStockGroupModalOpen] = useState(false);
    const [isItemSheetOpen, setItemSheetOpen] = useState(false);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
    const [currentItemIndex, setCurrentItemIndex] = useState<number | null>(null);
    const [currentItemIndexForCreation, setCurrentItemIndexForCreation] = useState<number | null>(null);
    const [printCounts, setPrintCounts] = useState<Record<string, number>>({});
    const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
    
    const [customerId, setCustomerId] = useState('');
    const [entryNumber, setEntryNumber] = useState('');
    const [entryNumberError, setEntryNumberError] = useState('');
    const [invoiceNumber, setInvoiceNumber] = useState('');
    const [billDate, setBillDate] = useState(new Date().toISOString().split('T')[0]);
    const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0]);
    const [items, setItems] = useState<FormPurchaseItem[]>(initialItemsState);
    const [totals, setTotals] = useState({ subTotal: 0, totalDiscount: 0, cgst: 0, sgst: 0, igst: 0, roundingOff: 0, totalAmount: 0 });

    const [dragOffset, setDragOffset] = useState(0);
    const mobileMenuRef = useRef<HTMLDivElement>(null);
    const touchStartY = useRef(0);
    
    const uniqueItemNames = useMemo(() => {
      return [...new Set(stockItems.map(i => i.name))].sort().map(name => ({ value: name, label: name }));
    }, [stockItems]);

    const selectedLedger = useMemo(() => customers.find(s => s.id === customerId), [customers, customerId]);

    const resetForm = useCallback(() => {
        setCustomerId('');
        setEntryNumber(nextPurchaseEntryNumber);
        setEntryNumberError('');
        setInvoiceNumber('');
        setBillDate(new Date().toISOString().split('T')[0]);
        setEntryDate(new Date().toISOString().split('T')[0]);
        setItems(initialItemsState);
    }, [nextPurchaseEntryNumber]);

    const populateForm = useCallback((invoice: PurchaseInvoice) => {
        setViewedInvoice(invoice);
        setCustomerId(invoice.customerId);
        setEntryNumber(invoice.entryNumber);
        setEntryNumberError('');
        setInvoiceNumber(invoice.invoiceNumber);
        setBillDate(invoice.billDate || invoice.date);
        setEntryDate(invoice.date);
        setItems(invoice.items.map(item => {
            const stockItem = stockItems.find(si => si.id === item.stockItemId);
            return {
                ...item,
                quantity: item.quantity,
                purchasePrice: item.purchasePrice,
                rateA: stockItem?.rateA || '',
                mrp: item.mrp,
                discount: {...item.discount, value: item.discount.value },
                hsnCode: stockItem?.hsnCode || ''
            };
        }));
    }, [stockItems]);

    useEffect(() => {
        if (id) {
            const passedInvoice = location.state?.invoice as PurchaseInvoice | undefined;
            const invoiceToView = (passedInvoice && passedInvoice.id === id)
                ? passedInvoice
                : purchaseInvoices.find(inv => inv.id === id);

            if (invoiceToView) {
                populateForm(invoiceToView);
                setMode('view');
                const index = purchaseInvoices.findIndex(inv => inv.id === id);
                setCurrentIndex(index);
            } else {
                showToast('Purchase invoice not found.', 'error');
                navigate('/purchases');
            }
        } else {
            setMode('create');
            setViewedInvoice(null);
            resetForm();
            setCurrentIndex(-1);
        }
    }, [id, purchaseInvoices, navigate, resetForm, showToast, populateForm, location.state]);

    useEffect(() => {
        if (mode === 'view' && viewedInvoice) {
            setPdfBlob(null); // Invalidate old blob
            const generateBlob = () => {
                const ledger = customers.find(c => c.id === viewedInvoice.customerId);
                if (ledger) {
                    try {
                        const blob = generatePurchasePDF(viewedInvoice, ledger, entityDetails, appSettings.print, 'blob') as Blob;
                        setPdfBlob(blob);
                    } catch (error) {
                        console.error("Failed to pre-generate purchase PDF blob:", error);
                    }
                }
            };
            generateBlob();
        } else {
            setPdfBlob(null);
        }
    }, [mode, viewedInvoice, customers, entityDetails, appSettings.print]);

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
    
     useEffect(() => {
      const handleEsc = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && (mode === 'view' || mode === 'edit')) {
          navigate('/purchases/add-invoice');
        }
      };
      window.addEventListener('keydown', handleEsc);
      return () => {
        window.removeEventListener('keydown', handleEsc);
      };
    }, [mode, navigate]);

    const calculateTotals = useCallback(() => {
        let subTotal = 0;
        let totalDiscount = 0;
        let totalTax = 0;

        items.forEach(item => {
            const quantity = parseFloat(String(item.quantity)) || 0;
            const price = parseFloat(String(item.purchasePrice)) || 0;
            const discountValue = parseFloat(String(item.discount.value)) || 0;

            const grossAmount = quantity * price;
            const discountAmount = item.discount.type === 'percentage'
                ? grossAmount * (discountValue / 100)
                : discountValue;
            
            const taxableAmount = grossAmount - discountAmount;
            const gstAmount = taxableAmount * (item.gstPercentage / 100);

            subTotal += grossAmount;
            totalDiscount += discountAmount;
            totalTax += gstAmount;
        });
        
        const ledgerState = selectedLedger?.state;
        const isInterState = ledgerState && entityDetails.state && ledgerState !== entityDetails.state;

        const unroundedTotal = subTotal - totalDiscount + totalTax;
        const totalAmount = Math.round(unroundedTotal);
        const roundingOff = totalAmount - unroundedTotal;

        let cgst = 0;
        let sgst = 0;
        let igst = 0;
        
        if (isInterState) {
            igst = totalTax;
        } else {
            cgst = totalTax / 2;
            sgst = totalTax / 2;
        }

        setTotals({ subTotal, totalDiscount, cgst, sgst, igst, roundingOff, totalAmount });
    }, [items, selectedLedger, entityDetails.state]);

    useEffect(() => {
        calculateTotals();
    }, [items, calculateTotals]);


    const handleItemFieldChange = (index: number, field: keyof FormPurchaseItem, value: any) => {
        const newItems = [...items];
        const currentItem = { ...newItems[index], [field]: value };
    
        // If item name changes, reset variant-specific fields
        if (field === 'description' && value !== newItems[index].description) {
            currentItem.size = '';
            currentItem.mrp = '';
            currentItem.stockItemId = '';
            currentItem.unit = '';
            currentItem.purchasePrice = '';
            currentItem.rateA = '';
            currentItem.gstPercentage = 18;
            currentItem.hsnCode = '';
        }
        
        newItems[index] = currentItem;
    
        // Auto-fill logic when name, size, or MRP are present/changed
        if (currentItem.description && currentItem.size && (currentItem.mrp || currentItem.mrp === 0)) {
            const matchedItem = stockItems.find(si =>
                si.name === currentItem.description &&
                si.size === currentItem.size &&
                si.mrp === parseFloat(String(currentItem.mrp))
            );
    
            if (matchedItem) {
                // Exact match found, fill all details and set stockItemId
                newItems[index] = {
                    ...currentItem,
                    stockItemId: matchedItem.id,
                    unit: matchedItem.unit,
                    purchasePrice: matchedItem.purchaseRate || currentItem.purchasePrice, // Keep entered price if exists
                    rateA: matchedItem.rateA || '',
                    gstPercentage: matchedItem.gstPercentage || 18,
                    hsnCode: matchedItem.hsnCode || ''
                };
            } else {
                // New variant, try to fill from a representative item
                const representativeItem = stockItems.find(si => si.name === currentItem.description);
                newItems[index] = {
                    ...currentItem,
                    stockItemId: '', // Explicitly clear stockItemId for new variants
                    unit: representativeItem?.unit || currentItem.unit,
                    gstPercentage: representativeItem?.gstPercentage || currentItem.gstPercentage,
                    hsnCode: representativeItem?.hsnCode || ''
                };
            }
        } else if (field === 'description') {
            // Just the name changed, pre-fill some defaults if a representative exists
            const representativeItem = stockItems.find(si => si.name === currentItem.description);
            if (representativeItem) {
                newItems[index] = {
                    ...currentItem,
                    unit: representativeItem.unit,
                    gstPercentage: representativeItem.gstPercentage,
                    hsnCode: representativeItem.hsnCode
                };
            }
        }
    
        setItems(newItems);
    };

    const handleEntryNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newEntryNo = e.target.value;
        setEntryNumber(newEntryNo);
        if (isPurchaseEntryNumberTaken(newEntryNo)) {
            setEntryNumberError('This entry number is already in use.');
        } else {
            setEntryNumberError('');
        }
    };
    
    const handleNameChange = (index: number, name: string) => {
        handleItemFieldChange(index, 'description', name);
    };

    const handleItemSelect = (selectedStockItem: StockItem) => {
        if (currentItemIndex === null) return;
      
        const newItems = [...items];
        const item = newItems[currentItemIndex];

        item.stockItemId = selectedStockItem.id;
        item.description = selectedStockItem.name;
        item.size = selectedStockItem.size;
        item.unit = selectedStockItem.unit;
        item.purchasePrice = selectedStockItem.purchaseRate || selectedStockItem.rateA || ''; 
        item.rateA = selectedStockItem.rateA || '';
        item.gstPercentage = selectedStockItem.gstPercentage ?? 18;
        item.mrp = selectedStockItem.mrp || '';
        item.hsnCode = selectedStockItem.hsnCode || '';
        item.quantity = ''; 
        item.discount = { value: '', type: 'percentage' };
        
        setItems(newItems);
        setItemSheetOpen(false);
        setCurrentItemIndex(null);
    };

    const handleCreateNewVariant = (groupName: string) => {
        if (currentItemIndex === null) return;

        const representativeItem = stockItems.find(si => si.name === groupName);
        if (!representativeItem) {
            showToast(`Could not find base info for group "${groupName}"`, 'error');
            return;
        }

        const newItems = [...items];
        
        newItems[currentItemIndex] = {
            stockItemId: '', // New item, so no ID
            description: representativeItem.name,
            unit: representativeItem.unit,
            gstPercentage: representativeItem.gstPercentage,
            hsnCode: representativeItem.hsnCode,
            size: '', // User to fill
            mrp: '', // User to fill
            purchasePrice: '', // User to fill
            rateA: '', // User to fill
            quantity: '', // User to fill
            discount: { value: '', type: 'percentage' },
        };

        setItems(newItems);
        setItemSheetOpen(false);
        setCurrentItemIndex(null);
    };

    const handleDiscountValueChange = (index: number, type: 'percentage' | 'amount', value: string) => {
        const newItems = [...items];
        const currentItem = newItems[index];
        if (value) {
            currentItem.discount = { type, value: parseFloat(value) || 0 };
        } else {
            currentItem.discount = { type, value: '' };
        }
        setItems(newItems);
    };

    const addItem = () => {
        setItems([...items, { stockItemId: '', description: '', size: '', unit: '', quantity: '', purchasePrice: '', rateA: '', gstPercentage: 18, mrp: '', discount: { value: '', type: 'percentage' }, hsnCode: '' }]);
    };
    
    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (entryNumberError) {
            showToast('Entry number is already taken.', 'error');
            return;
        }

        if (!customerId) {
            showToast('Please select a ledger.', 'error');
            return;
        }

        if (!selectedLedger) {
            showToast('Selected ledger could not be found.', 'error');
            return;
        }
        
        if (!selectedLedger.state) {
            showToast('Failed to save purchase invoice since ledger state isnt selected.', 'error');
            return;
        }
        
        if (totals.totalAmount <= 0) {
            showToast('Cannot save a purchase with zero or negative total amount.', 'error');
            return;
        }
        
        try {
            const finalItems: PurchaseInvoiceItem[] = [];
            for (const item of items) {
                if (!item.description || !item.purchasePrice || (parseFloat(String(item.quantity)) || 0) <= 0) {
                    continue;
                }

                let stockItemId = item.stockItemId;

                if (!stockItemId) {
                    const representativeItem = stockItems.find(si => si.name === item.description);
                    const newItemData: Omit<StockItem, 'id'> = {
                        name: item.description,
                        size: item.size,
                        unit: item.unit || 'PCS',
                        mrp: parseFloat(String(item.mrp)) || 0,
                        purchaseRate: parseFloat(String(item.purchasePrice)) || 0,
                        rateA: parseFloat(String(item.rateA)) || 0,
                        rateB: 0,
                        rateC: 0,
                        gstPercentage: item.gstPercentage,
                        quantity: 0,
                        stockCategory: representativeItem?.stockCategory || '',
                        hsnCode: item.hsnCode || representativeItem?.hsnCode || '',
                        volumeDiscount: 0,
                        purchaseDiscount: 0,
                    };
                    stockItemId = await addStockItem(newItemData);
                } else {
                    const existingItem = stockItems.find(si => si.id === stockItemId);
                    if (existingItem) {
                        const formRateA = parseFloat(String(item.rateA)) || 0;
                        const formPurchaseRate = parseFloat(String(item.purchasePrice)) || 0;
                        
                        const needsUpdate = (formRateA > 0 && existingItem.rateA !== formRateA) || 
                                          (formPurchaseRate > 0 && existingItem.purchaseRate !== formPurchaseRate);
                        
                        if (needsUpdate) {
                            await updateStockItem({
                                ...existingItem,
                                rateA: formRateA > 0 ? formRateA : existingItem.rateA,
                                purchaseRate: formPurchaseRate > 0 ? formPurchaseRate : existingItem.purchaseRate,
                            });
                        }
                    }
                }

                finalItems.push({
                    stockItemId: stockItemId,
                    description: item.description,
                    size: item.size,
                    unit: item.unit,
                    quantity: parseFloat(String(item.quantity)) || 0,
                    purchasePrice: parseFloat(String(item.purchasePrice)) || 0,
                    gstPercentage: item.gstPercentage,
                    mrp: parseFloat(String(item.mrp)) || 0,
                    discount: {
                        type: item.discount.type,
                        value: parseFloat(String(item.discount.value)) || 0,
                    },
                });
            }
        
            if (finalItems.length === 0) {
                showToast('Cannot save an invoice with no valid items.', 'error');
                return;
            }
            
            if (mode === 'edit') {
                if (!viewedInvoice) {
                    showToast('Cannot update. Original purchase invoice not found.', 'error');
                    return;
                }
                
                if (isPurchaseEntryNumberTaken(entryNumber) && entryNumber !== viewedInvoice.entryNumber) {
                    setEntryNumberError('This entry number is already in use.');
                    showToast('This entry number is already in use by another invoice.', 'error');
                    return;
                }

                const updatedPurchaseData: PurchaseInvoice = {
                    id: viewedInvoice.id,
                    entryNumber,
                    invoiceNumber,
                    customerId,
                    customerName: selectedLedger?.name || 'N/A',
                    customerGstin: selectedLedger?.gstin,
                    customerAddress: selectedLedger?.address,
                    customerState: selectedLedger?.state || '',
                    date: entryDate,
                    billDate,
                    items: finalItems,
                    ...totals,
                };

                await updatePurchaseInvoice(updatedPurchaseData);
                showToast('Purchase Invoice Updated!');
                navigate(`/purchases/invoice/view/${updatedPurchaseData.id}`, { state: { invoice: updatedPurchaseData }, replace: true });
            } else { // 'create' mode
                const newPurchaseData: Omit<PurchaseInvoice, 'id'> = {
                    entryNumber,
                    invoiceNumber,
                    customerId,
                    customerName: selectedLedger?.name || 'N/A',
                    customerGstin: selectedLedger?.gstin,
                    customerAddress: selectedLedger?.address,
                    customerState: selectedLedger?.state,
                    date: entryDate,
                    billDate,
                    items: finalItems,
                    subTotal: totals.subTotal,
                    totalDiscount: totals.totalDiscount,
                    cgst: totals.cgst,
                    sgst: totals.sgst,
                    igst: totals.igst,
                    roundingOff: totals.roundingOff,
                    totalAmount: totals.totalAmount
                };
    
                const savedPurchase = await addPurchaseInvoice(newPurchaseData);
                showToast('Purchase Invoice Saved!');
                navigate(`/purchases/invoice/view/${savedPurchase.id}`, { state: { invoice: savedPurchase } });
            }
        } catch (error) {
            console.error("Failed to save purchase invoice:", error);
            showToast('Failed to save purchase. An unexpected error occurred.', 'error');
        }
    };
    
    const handleAddNewStockGroup = (name: string) => {
        if (currentItemIndexForCreation !== null) {
            handleNameChange(currentItemIndexForCreation, name);
        }
        setCurrentItemIndexForCreation(null);
        setStockGroupModalOpen(false);
    };

    const handleModify = () => setMode('edit');
    const handleCancel = () => {
        if (mode === 'edit' && viewedInvoice) {
            populateForm(viewedInvoice);
            setMode('view');
        } else {
            navigate('/purchases/add-invoice');
        }
    };
    
    const handleDelete = () => {
        if (id) {
            setDeleteModalOpen(true);
        }
    };

    const confirmDelete = async () => {
        if (id) {
            try {
                await deletePurchaseInvoice(id);
                showToast('Purchase Invoice Deleted');
                navigate('/purchases');
            } catch (error) {
                showToast(`Error deleting invoice: ${(error as Error).message}`, 'error');
            }
        }
    };

    const handleNext = () => {
        if (currentIndex < purchaseInvoices.length - 1) {
            navigate(`/purchases/invoice/view/${purchaseInvoices[currentIndex + 1].id}`);
        }
    };
    const handlePrevious = () => {
        if (currentIndex > 0) {
            navigate(`/purchases/invoice/view/${purchaseInvoices[currentIndex - 1].id}`);
        }
    };
    
    const handleShare = async () => {
        if (!viewedInvoice) {
            showToast('Cannot share. Invoice data is not available.', 'error');
            return;
        }
        if (!pdfBlob) {
            showToast('PDF is still generating, please try again in a moment.', 'error');
            return;
        }
        const ledger = customers.find(c => c.id === viewedInvoice.customerId);
        if (!ledger) {
            showToast('Ledger details not found.', 'error');
            return;
        }
    
        const summary = `Purchase Invoice Summary from ${viewedInvoice.customerName}:\n` +
            `Entry No: ${viewedInvoice.entryNumber}\n` +
            `Supplier Inv No: ${viewedInvoice.invoiceNumber}\n` +
            `Date: ${new Date(viewedInvoice.date + 'T00:00:00').toLocaleDateString('en-GB')}\n` +
            `Total Amount: ₹${viewedInvoice.totalAmount.toLocaleString('en-IN')}\n\n` +
            `Shared from Gayatri Timbers Accounting.`;
    
        if (navigator.clipboard) {
            try {
                await navigator.clipboard.writeText(summary);
                showToast('Summary copied! You can paste it in your message.', 'success');
            } catch (err) {
                console.warn('Could not copy summary to clipboard:', err);
            }
        }
    
        if (!navigator.share) {
            showToast('Sharing is not supported on your browser. Downloading instead.', 'error');
            const url = URL.createObjectURL(pdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Purchase-Entry-${viewedInvoice.entryNumber}.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            return;
        }
    
        try {
            const pdfFile = new File([pdfBlob], `Purchase-Entry-${viewedInvoice.entryNumber}.pdf`, {
                type: 'application/pdf',
            });
    
            if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
                await navigator.share({
                    title: `Purchase Entry #${viewedInvoice.entryNumber}`,
                    text: summary,
                    files: [pdfFile],
                });
            } else {
                await navigator.share({
                    title: `Purchase Entry #${viewedInvoice.entryNumber}`,
                    text: summary,
                });
                showToast('File sharing not supported, sharing text summary only.', 'success');
            }
        } catch (error) {
            if ((error as DOMException).name !== 'AbortError') {
                console.error('Error sharing:', error);
                showToast('Could not share the purchase invoice.', 'error');
            }
        }
    };
    
    const handlePrint = () => {
       if (viewedInvoice) {
           const ledger = customers.find(c => c.id === viewedInvoice.customerId);
           if (ledger) {
               const pdfDataUri = generatePurchasePDF(viewedInvoice, ledger, entityDetails, appSettings.print, 'dataurlstring') as string;

               if (!pdfDataUri) {
                   showToast('Failed to generate PDF for printing.', 'error');
                   return;
               }

               const iframe = document.createElement('iframe');
               iframe.style.display = 'none';
               iframe.src = pdfDataUri;
               document.body.appendChild(iframe);

               iframe.onload = () => {
                   try {
                       iframe.contentWindow?.focus();
                       iframe.contentWindow?.print();
                       const newCounts = { ...printCounts };
                       const count = (newCounts[viewedInvoice.id] || 0) + 1;
                       newCounts[viewedInvoice.id] = count;
                       setPrintCounts(newCounts);
                       try {
                           localStorage.setItem('purchasePrintCounts', JSON.stringify(newCounts));
                           showToast(`Printed! (Count: ${count})`, 'success');
                       } catch (e) {
                           console.error("Failed to save purchase print counts to localStorage", e);
                       }
                   } catch (error) {
                       showToast('Printing failed. Please try downloading and printing the file.', 'error');
                   } finally {
                       setTimeout(() => {
                           document.body.removeChild(iframe);
                       }, 1000);
                   }
               };
           } else {
               showToast('Ledger details not found for PDF generation.', 'error');
           }
       }
    };

    const handleMenuTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
        const target = e.target as HTMLElement;
        if (target.closest('.drag-handle')) {
            touchStartY.current = e.touches[0].clientY;
        } else {
            touchStartY.current = 0;
        }
    };

    const handleMenuTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
        if (touchStartY.current === 0) return;
        const currentY = e.touches[0].clientY;
        const deltaY = currentY - touchStartY.current;
        if (deltaY > 0) {
            e.preventDefault();
            setDragOffset(deltaY);
        }
    };

    const handleMenuTouchEnd = () => {
        if (touchStartY.current === 0) return;
        const sheetHeight = mobileMenuRef.current?.offsetHeight || 0;
        if (dragOffset > sheetHeight / 4) {
            setMobileMenuOpen(false);
        }
        setDragOffset(0);
        touchStartY.current = 0;
    };

    const closeMobileMenu = () => {
        setMobileMenuOpen(false);
        setDragOffset(0);
    };


    const inputStyle = `w-full px-3 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-200 disabled:cursor-not-allowed`;
    
    const onFocusSelect = (event: React.FocusEvent<HTMLInputElement>) => {
      if (event.target.value === '0') event.target.select();
    };
    
    const isViewOnly = mode === 'view';

    return (
        <div className="bg-white pt-6 rounded-xl min-h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                 <div className="flex items-center gap-2">
                    {mode !== 'create' && (
                        <button onClick={() => navigate(-1)} className="text-gray-900 hover:text-blue-600 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0_0_24_24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                        </button>
                    )}
                    <h1 className="text-2xl font-bold text-gray-900">
                        {mode === 'create' && 'New Purchase'}
                        {mode === 'view' && `View Purchase #${viewedInvoice?.entryNumber}`}
                        {mode === 'edit' && `Modify Purchase #${viewedInvoice?.entryNumber}`}
                    </h1>
                </div>
                {isViewOnly && (
                    <div className="relative md:hidden">
                        <button onClick={() => setMobileMenuOpen(o => !o)} className="p-2 text-gray-600 hover:text-gray-900">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0_0_24_24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>
                        </button>
                    </div>
                )}
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6 flex-grow flex flex-col">
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                    <div className="md:col-span-2">
                         <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Ledger</label>
                         <CustomDropdown
                            options={customers.map(c => ({ value: c.id, label: c.name }))}
                            value={customerId}
                            onChange={setCustomerId}
                            placeholder="Select Ledger"
                            disabled={isViewOnly}
                            onAddNew={() => setCustomerModalOpen(true)}
                            addNewLabel="Create New Ledger"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Entry No.</label>
                        <div>
                           <input
                             type="text"
                             value={entryNumber}
                             onChange={handleEntryNumberChange}
                             required
                             className={`${inputStyle} ${entryNumberError ? 'border-red-500 ring-red-500' : ''}`}
                             disabled={isViewOnly}
                           />
                           {entryNumberError && <p className="text-sm text-red-600 mt-1">{entryNumberError}</p>}
                         </div>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Supplier Inv No.</label>
                        <input type="text" value={invoiceNumber} onChange={e => setInvoiceNumber(e.target.value)} placeholder="Supplier Invoice" required className={inputStyle} disabled={isViewOnly} />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Bill Date</label>
                        <input type="date" value={billDate} onChange={e => setBillDate(e.target.value)} required className={inputStyle} disabled={isViewOnly} />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Entry Date</label>
                        <input type="date" value={entryDate} onChange={e => setEntryDate(e.target.value)} required className={inputStyle} disabled={isViewOnly} />
                    </div>
                </div>

                <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-gray-800">Items</h2>
                    {/* DESKTOP HEADERS */}
                     <div className="hidden md:grid grid-cols-[2.5fr_1.5fr_1fr_1.5fr_1fr_1fr_1.2fr_1.2fr_1fr_1fr_1.5fr_auto] gap-x-2 text-xs font-semibold text-gray-500 px-2">
                        <div>Stock Group</div>
                        <div className="text-center">Size</div>
                        <div className="text-center">HSN</div>
                        <div className="text-center">MRP</div>
                        <div className="text-center">Qty</div>
                        <div className="text-center">Unit</div>
                        <div className="text-center">P.Rate</div>
                        <div className="text-center">Rate A</div>
                        <div className="text-center">Disc %</div>
                        <div className="text-center">Disc ₹</div>
                        <div className="text-center">Amount</div>
                        <div></div>
                    </div>
                    
                    <div className="space-y-4 md:space-y-0">
                        {items.map((item, index) => {
                           const quantity = parseFloat(String(item.quantity)) || 0;
                           const price = parseFloat(String(item.purchasePrice)) || 0;
                           const gross = quantity * price;
                           const discountVal = parseFloat(String(item.discount.value)) || 0;
                           const discountAmount = item.discount.type === 'percentage' ? (gross * (discountVal / 100)) : discountVal;
                           const lineTotal = gross - discountAmount;
                           
                           return (
                            <div key={index} className="item-row-animation">
                                {/* MOBILE VIEW */}
                                <div className="md:hidden p-4 border rounded-lg space-y-3 bg-white shadow-subtle">
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 block mb-1">Stock Group</label>
                                         <button type="button" onClick={() => { setCurrentItemIndex(index); setItemSheetOpen(true); }} className={`${inputStyle} text-left`} disabled={isViewOnly}>
                                            {item.description ? item.description : "Select Stock Group"}
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="text-sm font-medium text-gray-700 block mb-1">Size</label>
                                            <input type="text" value={item.size} onChange={e => handleItemFieldChange(index, 'size', e.target.value)} placeholder="Size" className={inputStyle} disabled={isViewOnly || !item.description} />
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-700 block mb-1">MRP</label>
                                            <input type="number" value={item.mrp || ''} onChange={e => handleItemFieldChange(index, 'mrp', e.target.value)} placeholder="MRP" className={`${inputStyle} text-right`} disabled={isViewOnly || !item.description} onFocus={onFocusSelect} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 block mb-1">HSN Code</label>
                                        <input type="text" value={item.hsnCode} onChange={e => handleItemFieldChange(index, 'hsnCode', e.target.value)} placeholder="HSN" className={inputStyle} disabled={isViewOnly} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div><label className="text-sm font-medium text-gray-700 block mb-1">Qty</label><input type="number" value={item.quantity} onFocus={onFocusSelect} onChange={e => handleItemFieldChange(index, 'quantity', e.target.value)} className={`${inputStyle} text-right`} disabled={isViewOnly} /></div>
                                        <div>
                                          <label className="text-sm font-medium text-gray-700 block mb-1">Unit</label>
                                          <CustomDropdown options={units.map(u => ({ value: u.name, label: u.name }))} value={item.unit} onChange={val => handleItemFieldChange(index, 'unit', val)} placeholder="Unit" disabled={isViewOnly} onAddNew={() => setUnitModalOpen(true)} addNewLabel="New Unit" />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div><label className="text-sm font-medium text-gray-700 block mb-1">P.Rate</label><input type="number" value={item.purchasePrice} onFocus={onFocusSelect} onChange={e => handleItemFieldChange(index, 'purchasePrice', e.target.value)} className={`${inputStyle} text-right`} disabled={isViewOnly} /></div>
                                        <div><label className="text-sm font-medium text-gray-700 block mb-1">Rate A</label><input type="number" value={item.rateA} onFocus={onFocusSelect} onChange={e => handleItemFieldChange(index, 'rateA', e.target.value)} className={`${inputStyle} text-right`} disabled={isViewOnly} /></div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 block mb-1">Discount</label>
                                        <div className="flex">
                                            <input type="number" value={item.discount.type === 'percentage' ? item.discount.value : ''} onChange={e => handleDiscountValueChange(index, 'percentage', e.target.value)} placeholder="%" className={`${inputStyle} rounded-r-none text-right`} disabled={isViewOnly} />
                                            <input type="number" value={item.discount.type === 'amount' ? item.discount.value : ''} onChange={e => handleDiscountValueChange(index, 'amount', e.target.value)} placeholder="₹" className={`${inputStyle} rounded-l-none border-l-0 text-right`} disabled={isViewOnly} />
                                        </div>
                                    </div>
                                    <div><label className="text-sm font-medium text-gray-700 block mb-1">Total</label><div className="text-right font-semibold text-lg text-gray-800 p-2 h-10 flex items-center justify-end bg-gray-100 border border-gray-300 rounded-lg">₹{lineTotal.toFixed(2)}</div></div>
                                    {!isViewOnly && (<div className="flex justify-end border-t pt-2 mt-2"><button type="button" onClick={() => removeItem(index)} className="flex items-center gap-1 text-sm text-red-600 hover:text-red-800 font-semibold p-1"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0_0_24_24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>Remove Item</button></div>)}
                                </div>
                                
                                {/* DESKTOP VIEW */}
                                <div className="hidden md:grid grid-cols-[2.5fr_1.5fr_1fr_1.5fr_1fr_1fr_1.2fr_1.2fr_1fr_1fr_1.5fr_auto] gap-x-2 items-center py-1 border-b">
                                    <CustomDropdown 
                                        options={uniqueItemNames} 
                                        value={item.description} 
                                        onChange={val => handleNameChange(index, val)} 
                                        placeholder="Select Stock Group" 
                                        disabled={isViewOnly} 
                                        onAddNew={() => {
                                            setCurrentItemIndexForCreation(index);
                                            setStockGroupModalOpen(true);
                                        }}
                                    />
                                    <input type="text" value={item.size} onChange={e => handleItemFieldChange(index, 'size', e.target.value)} placeholder="Size" className={inputStyle} disabled={isViewOnly || !item.description} />
                                    <input type="text" value={item.hsnCode} onChange={e => handleItemFieldChange(index, 'hsnCode', e.target.value)} placeholder="HSN" className={inputStyle} disabled={isViewOnly} />
                                    <input type="number" value={item.mrp || ''} onChange={e => handleItemFieldChange(index, 'mrp', e.target.value)} placeholder="MRP" className={`${inputStyle} text-right`} disabled={isViewOnly || !item.description} onFocus={onFocusSelect} />
                                    <input type="number" value={item.quantity} onFocus={onFocusSelect} onChange={e => handleItemFieldChange(index, 'quantity', e.target.value)} placeholder="Qty" className={`${inputStyle} text-right`} disabled={isViewOnly} />
                                    <CustomDropdown options={units.map(u => ({ value: u.name, label: u.name }))} value={item.unit} onChange={val => handleItemFieldChange(index, 'unit', val)} placeholder="Unit" disabled={isViewOnly} onAddNew={() => setUnitModalOpen(true)} addNewLabel="New Unit" />
                                    <input type="number" value={item.purchasePrice} onFocus={onFocusSelect} onChange={e => handleItemFieldChange(index, 'purchasePrice', e.target.value)} placeholder="P.Rate" className={`${inputStyle} text-right`} disabled={isViewOnly} />
                                    <input type="number" value={item.rateA} onFocus={onFocusSelect} onChange={e => handleItemFieldChange(index, 'rateA', e.target.value)} placeholder="Rate A" className={`${inputStyle} text-right`} disabled={isViewOnly} />
                                    <input type="number" value={item.discount.type === 'percentage' ? item.discount.value : ''} onFocus={onFocusSelect} onChange={e => handleDiscountValueChange(index, 'percentage', e.target.value)} placeholder="%" className={`${inputStyle} text-right`} disabled={isViewOnly} />
                                    <input type="number" value={item.discount.type === 'amount' ? item.discount.value : ''} onFocus={onFocusSelect} onChange={e => handleDiscountValueChange(index, 'amount', e.target.value)} placeholder="₹" className={`${inputStyle} text-right`} disabled={isViewOnly} />
                                    <div className="text-right font-medium text-gray-800 pr-2">₹{lineTotal.toFixed(2)}</div>
                                    <div className="text-center">{!isViewOnly && (<button type="button" onClick={() => removeItem(index)} className="text-gray-400 hover:text-red-500 transition-colors"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mx-auto" fill="none" viewBox="0_0_24_24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>)}</div>
                                </div>
                            </div>
                        )})}
                    </div>
                    {!isViewOnly && (<button type="button" onClick={addItem} className="mt-2 px-4 py-2 text-sm font-semibold text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">+ Add Another Line</button>)}
                </div>
                
                <div className="flex-grow"></div>
                
                <div className="pt-4 border-t">
                    <div className="flex justify-end">
                        <div className="w-full max-w-sm space-y-2 text-gray-700">
                            <div className="flex justify-between"><span>Subtotal</span><span className="font-medium">₹{totals.subTotal.toFixed(2)}</span></div>
                            <div className="flex justify-between"><span>Discount</span><span className="font-medium text-green-600">- ₹{totals.totalDiscount.toFixed(2)}</span></div>
                            {totals.igst > 0 ? (
                                <div className="flex justify-between"><span>IGST</span><span className="font-medium">₹{totals.igst.toFixed(2)}</span></div>
                            ) : (
                                <>
                                    <div className="flex justify-between"><span>CGST</span><span className="font-medium">₹{totals.cgst.toFixed(2)}</span></div>
                                    <div className="flex justify-between"><span>SGST</span><span className="font-medium">₹{totals.sgst.toFixed(2)}</span></div>
                                </>
                            )}
                            <div className="flex justify-between"><span>Rounding Off</span><span className="font-medium">₹{totals.roundingOff.toFixed(2)}</span></div>
                            <div className="flex justify-between pt-2 border-t font-bold text-lg text-gray-900"><span>Total Amount</span><span>₹{totals.totalAmount.toFixed(2)}</span></div>
                             <div className="text-right text-sm text-gray-500 pt-1">({numberToWords(totals.totalAmount || 0)} Only)</div>
                        </div>
                    </div>
                    {mode !== 'view' && (
                        <div className={`mt-4 w-full flex items-center gap-4 ${mode === 'create' ? 'justify-end' : 'justify-between'}`}>
                            {mode === 'edit' && (
                                <button type="button" onClick={handleCancel} className="flex items-center gap-1.5 text-gray-700 font-semibold hover:text-gray-900 transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0_0_24_24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                                    Back
                                </button>
                            )}
                            <button type="submit" className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">
                                {mode === 'create' ? 'Save' : 'Save Changes'}
                            </button>
                        </div>
                    )}
                </div>
            </form>

            {isViewOnly && (
                <div className="hidden md:flex sticky bottom-0 bg-white/80 backdrop-blur-sm border-t border-gray-200 py-3 px-6 -mx-6 items-center justify-between">
                    <button onClick={handlePrevious} disabled={currentIndex <= 0} className="px-4 py-3.5 text-sm font-semibold text-gray-700 bg-white border rounded-lg shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">Previous</button>
                    <div className="flex items-center gap-2">
                        <button onClick={handleModify} className="px-4 py-3.5 text-sm font-semibold text-blue-600 bg-blue-100 border border-transparent rounded-lg hover:bg-blue-200">Modify</button>
                        <button onClick={handleDelete} className="px-4 py-3.5 text-sm font-semibold text-red-600 bg-red-100 border border-transparent rounded-lg hover:bg-red-200">Delete</button>
                        <button onClick={handleShare} className="px-4 py-3.5 text-sm font-semibold text-gray-700 bg-white border rounded-lg shadow-sm hover:bg-gray-50">Share</button>
                        <button onClick={handlePrint} className="px-4 py-3.5 text-sm font-semibold text-gray-700 bg-white border rounded-lg shadow-sm hover:bg-gray-50">Print</button>
                        <button onClick={handleCancel} className="px-4 py-3.5 text-sm font-semibold text-gray-700 bg-white border rounded-lg shadow-sm hover:bg-gray-50">Cancel</button>
                    </div>
                    <button onClick={handleNext} disabled={currentIndex >= purchaseInvoices.length - 1} className="px-4 py-3.5 text-sm font-semibold text-gray-700 bg-white border rounded-lg shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">Next</button>
                </div>
            )}
            
            {isViewOnly && (
                <>
                    <div className={`fixed inset-0 bg-black/20 backdrop-blur-xs z-40 md:hidden transition-opacity duration-300 ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={closeMobileMenu}></div>
                     <div
                        ref={mobileMenuRef}
                        className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl p-4 z-50 md:hidden flex flex-col ${dragOffset > 0 ? '' : 'transition-transform duration-250 ease-in-out'}`}
                        style={{
                            maxHeight: '60vh',
                            transform: isMobileMenuOpen ? `translateY(${dragOffset}px)` : 'translateY(100%)',
                        }}
                        onTouchStart={handleMenuTouchStart}
                        onTouchMove={handleMenuTouchMove}
                        onTouchEnd={handleMenuTouchEnd}
                    >
                        <div className="w-full py-2 flex-shrink-0 flex justify-center cursor-grab drag-handle">
                            <div className="w-12 h-1.5 bg-gray-300 rounded-full"></div>
                        </div>
                        <div className="overflow-y-auto">
                           <div className="grid grid-cols-3 gap-3 text-center">
                               <button onClick={() => { handleModify(); closeMobileMenu(); }} className="p-3 bg-blue-100 text-blue-700 rounded-lg font-semibold flex flex-col items-center gap-1">Modify</button>
                               <button onClick={() => { handleDelete(); closeMobileMenu(); }} className="p-3 bg-red-100 text-red-700 rounded-lg font-semibold flex flex-col items-center gap-1">Delete</button>
                               <button onClick={() => { handleShare(); closeMobileMenu(); }} className="p-3 bg-gray-100 rounded-lg font-semibold text-gray-800 flex flex-col items-center gap-1">Share</button>
                               <button onClick={() => { handlePrint(); closeMobileMenu(); }} className="p-3 bg-gray-100 rounded-lg font-semibold text-gray-800 flex flex-col items-center gap-1">Print</button>
                               <button onClick={() => { handlePrevious(); closeMobileMenu(); }} disabled={currentIndex <= 0} className="p-3 bg-gray-100 rounded-lg font-semibold text-gray-800 disabled:opacity-50 flex flex-col items-center gap-1">Previous</button>
                               <button onClick={() => { handleNext(); closeMobileMenu(); }} disabled={currentIndex >= purchaseInvoices.length - 1} className="p-3 bg-gray-100 rounded-lg font-semibold text-gray-800 disabled:opacity-50 flex flex-col items-center gap-1">Next</button>
                            </div>
                            <button onClick={closeMobileMenu} className="w-full mt-4 p-3 bg-gray-200 rounded-lg font-bold text-gray-800">Cancel</button>
                        </div>
                    </div>
                </>
            )}
            <ItemSelectionBottomSheet
                isOpen={isItemSheetOpen}
                onClose={() => setItemSheetOpen(false)}
                onSelectItem={handleItemSelect}
                onAddNew={() => {
                    setItemSheetOpen(false);
                    setCurrentItemIndexForCreation(currentItemIndex);
                    setStockGroupModalOpen(true);
                }}
                onCreateNewVariant={handleCreateNewVariant}
            />
            <StockGroupFormModal
                isOpen={isStockGroupModalOpen}
                onClose={() => {
                    setStockGroupModalOpen(false);
                    setCurrentItemIndexForCreation(null);
                }}
                onSave={handleAddNewStockGroup}
            />
            <CustomerFormModal
                isOpen={isCustomerModalOpen}
                onClose={() => setCustomerModalOpen(false)}
                isFullScreen
            />
            <UnitFormModal
                isOpen={isUnitModalOpen}
                onClose={() => setUnitModalOpen(false)}
            />
            <ConfirmDeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete Purchase Invoice"
                message={`Are you sure you want to delete this purchase invoice? This action will affect stock levels and cannot be undone.`}
            />
        </div>
    );
};

export default PurchaseInvoiceForm;