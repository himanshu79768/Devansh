import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { InvoiceType, InvoiceItem, Invoice, StockItem } from '../../types';
import { useAppContext } from '../../context/AppContext';
import { generateInvoicePDF } from './InvoicePDF';
import { numberToWords } from '../../services/numberToWords';
import InventoryFormModal from '../inventory/InventoryFormModal';
import CustomerFormModal from '../manage/CustomerFormModal';
import { INDIAN_STATES } from '../../constants';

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

const CustomDropdown: React.FC<CustomDropdownProps> = ({ options, value, onChange, placeholder, className, disabled, searchable = true, onAddNew, addNewLabel = "Create New Item" }) => {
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
        <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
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

// --- MOBILE ITEM SELECTION BOTTOM SHEET ---
interface ItemSelectionBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectItem: (item: StockItem) => void;
  onAddNew: () => void;
}

const ItemSelectionBottomSheet: React.FC<ItemSelectionBottomSheetProps> = ({ isOpen, onClose, onSelectItem, onAddNew }) => {
    const { stockItems } = useAppContext();
    const [view, setView] = useState<'list' | 'variants'>('list');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedItemName, setSelectedItemName] = useState<string | null>(null);
    const [isRendered, setIsRendered] = useState(false);

    const sheetRef = useRef<HTMLDivElement>(null);
    const touchStartY = useRef(0);
    const [dragOffset, setDragOffset] = useState(0);

    useEffect(() => {
        if (isOpen) {
            setIsRendered(true);
            document.body.style.overflow = 'hidden';
        }
        // Robust cleanup to restore scroll on close or component unmount
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    const handleClose = useCallback(() => {
        setTimeout(() => {
            setView('list');
            setSearchTerm('');
            setSelectedItemName(null);
        }, 300); // Reset state after animation
        onClose();
    }, [onClose]);
    
    const handleAnimationEnd = () => {
        if (!isOpen) setIsRendered(false);
    };
    
    const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
        const scrollable = (e.target as HTMLElement).closest('.overflow-y-auto');
        if (scrollable && scrollable.scrollTop > 0) {
            touchStartY.current = 0; // Don't drag if content is scrolled
            return;
        }
        touchStartY.current = e.touches[0].clientY;
    };

    const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
        if (touchStartY.current === 0) return;
        const currentY = e.touches[0].clientY;
        const deltaY = currentY - touchStartY.current;
        if (deltaY > 0) { // Only allow dragging down
            e.preventDefault();
            setDragOffset(deltaY);
        }
    };

    const handleTouchEnd = () => {
        if (touchStartY.current === 0) return;
        const sheetHeight = sheetRef.current?.offsetHeight || 0;
        if (dragOffset > sheetHeight / 4) { // Close if dragged > 25%
            handleClose();
        }
        setDragOffset(0);
        touchStartY.current = 0;
    };


    const uniqueItemNames = useMemo(() => {
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        const names = [...new Set(stockItems.map(i => i.name).filter(Boolean) as string[])].sort();
        if (!searchTerm) return names;
        return names.filter(name => (name || '').toLowerCase().includes(lowerCaseSearchTerm));
    }, [stockItems, searchTerm]);

    const variants = useMemo(() => {
        if (!selectedItemName) return [];
        return stockItems.filter(i => i.name === selectedItemName);
    }, [stockItems, selectedItemName]);

    if (!isRendered) return null;

    return (
        <div onAnimationEnd={handleAnimationEnd}>
            <div 
                className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={handleClose}
            ></div>
            <div
                ref={sheetRef}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl z-50 flex flex-col ease-in-out ${dragOffset > 0 ? '' : 'transition-transform duration-300'}`}
                style={{
                    height: '85vh',
                    maxHeight: '700px',
                    transform: isOpen ? `translateY(${dragOffset}px)` : 'translateY(100%)',
                }}
            >
                <div className="flex-shrink-0 p-4 border-b">
                    <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto"></div>
                </div>

                <div className="flex-1 relative overflow-hidden">
                    <div className={`absolute inset-0 transition-transform duration-300 ease-in-out ${view === 'list' ? 'translate-x-0' : '-translate-x-full'}`}>
                        <div className="p-4"><input type="text" placeholder="Search for an item..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"/></div>
                        <ul className="h-[calc(100%-150px)] overflow-y-auto px-4">
                            {uniqueItemNames.map(name => (
                                <li key={name} onClick={() => { setSelectedItemName(name); setView('variants'); }} className="flex justify-between items-center py-4 border-b cursor-pointer group">
                                    <span className="font-semibold text-gray-800">{name}</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 group-hover:text-gray-700 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                                </li>
                            ))}
                        </ul>
                         <div className="p-4 absolute bottom-0 w-full bg-white border-t">
                             <button onClick={onAddNew} className="w-full py-3 bg-blue-50 text-blue-700 font-bold rounded-lg hover:bg-blue-100">Create New Item</button>
                        </div>
                    </div>

                    <div className={`absolute inset-0 transition-transform duration-300 ease-in-out flex flex-col ${view === 'variants' ? 'translate-x-0' : 'translate-x-full'}`}>
                        <div className="flex-shrink-0 p-4 border-b flex items-center"><button onClick={() => setView('list')} className="p-2 -ml-2 text-gray-600"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg></button><h3 className="font-bold text-lg text-center flex-1">{selectedItemName}</h3></div>
                        <div className="flex-1 overflow-y-auto">
                            <table className="w-full text-sm text-left"><thead className="sticky top-0 bg-gray-50"><tr><th className="px-4 py-2">Size</th><th className="px-4 py-2 text-right">Stock</th><th className="px-4 py-2 text-right">Rate</th><th className="px-4 py-2 text-right">MRP</th></tr></thead>
                                <tbody>{variants.map(variant => (<tr key={variant.id} onClick={() => { onSelectItem(variant); handleClose(); }} className="border-b hover:bg-gray-50 cursor-pointer"><td className="px-4 py-3 font-semibold">{variant.size}</td><td className="px-4 py-3 text-right">{variant.quantity}</td><td className="px-4 py-3 text-right">₹{variant.rateA.toFixed(2)}</td><td className="px-4 py-3 text-right">₹{variant.mrp?.toFixed(2)}</td></tr>))}</tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};


interface InvoiceFormProps {
  invoiceType?: InvoiceType;
}

interface FormDiscount {
  value: number | '';
  type: 'percentage' | 'amount';
}

type FormInvoiceItem = Omit<InvoiceItem, 'quantity' | 'rate' | 'mrp' | 'discount'> & {
  quantity: number | '';
  rate: number | '';
  mrp?: number | '';
  discount: FormDiscount;
};

const initialItemsState: FormInvoiceItem[] = [{ stockItemId: '', description: '', size: '', quantity: '', rate: '', gstPercentage: 18, mrp: '', discount: { value: '', type: 'percentage' } }];

const InvoiceForm: React.FC<InvoiceFormProps> = ({ invoiceType: initialInvoiceType }) => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const { stockItems, customers, addInvoice, nextInvoiceNumber, isInvoiceNumberTaken, invoices, showToast, deleteInvoice, entityDetails } = useAppContext();
    
    const [mode, setMode] = useState<'create' | 'view' | 'edit'>('create');
    const [viewedInvoice, setViewedInvoice] = useState<Invoice | null>(null);
    const [currentIndex, setCurrentIndex] = useState(-1);
    const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isItemSheetOpen, setItemSheetOpen] = useState(false);
    const [isInventoryModalOpen, setInventoryModalOpen] = useState(false);
    const [isCustomerModalOpen, setCustomerModalOpen] = useState(false);
    const [currentItemIndex, setCurrentItemIndex] = useState<number | null>(null);

    const [invoiceNumber, setInvoiceNumber] = useState('');
    const [invoiceNumberError, setInvoiceNumberError] = useState('');
    const [customerId, setCustomerId] = useState('');
    const [customerName, setCustomerName] = useState('');
    const [customerGstin, setCustomerGstin] = useState('');
    const [customerAddress, setCustomerAddress] = useState('');
    const [customerState, setCustomerState] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [items, setItems] = useState<FormInvoiceItem[]>(initialItemsState);
    const [totals, setTotals] = useState({ subTotal: 0, totalDiscount: 0, cgst: 0, sgst: 0, igst: 0, roundingOff: 0, totalAmount: 0 });
    const [currentInvoiceType, setCurrentInvoiceType] = useState(initialInvoiceType);

    const isInterState = customerState && customerState !== entityDetails.state;
    const isMobile = window.innerWidth < 768;
    
    const uniqueItemNames = useMemo(() => {
        return [...new Set(stockItems.map(i => i.name))].sort().map(name => ({ value: name, label: name }));
    }, [stockItems]);

    const stateOptions = useMemo(() => INDIAN_STATES.map(s => ({ value: s, label: s })), []);

    const resetForm = useCallback(() => {
        setInvoiceNumber(nextInvoiceNumber);
        setInvoiceNumberError('');
        setCustomerId('');
        setCustomerName(currentInvoiceType === 'cash' ? 'Cash' : '');
        setCustomerGstin('');
        setCustomerAddress('');
        setCustomerState(currentInvoiceType === 'cash' ? 'Goa (GA)' : entityDetails.state);
        setDate(new Date().toISOString().split('T')[0]);
        setItems(initialItemsState);
    }, [nextInvoiceNumber, currentInvoiceType, entityDetails.state]);

    const populateForm = useCallback((invoice: Invoice) => {
      setViewedInvoice(invoice);
      setCurrentInvoiceType(invoice.type);
      setInvoiceNumber(invoice.invoiceNumber);
      setCustomerId(invoice.customerId);
      setCustomerName(invoice.customerName);
      setCustomerGstin(invoice.customerGstin || '');
      setCustomerAddress(invoice.customerAddress || '');
      const customerForInvoice = customers.find(c => c.id === invoice.customerId);
      
      let stateForInvoice = customerForInvoice?.state || entityDetails.state;
      if (!customerForInvoice && invoice.igst > 0) {
        // This is a cash invoice that was inter-state. We don't know the original state.
        // Pick any state different from the entity's to trigger IGST calculation.
        const otherState = INDIAN_STATES.find(s => s !== entityDetails.state);
        if (otherState) {
          stateForInvoice = otherState;
        }
      }
      setCustomerState(stateForInvoice);
      
      setDate(invoice.date);
      setItems(invoice.items.map(item => ({...item, quantity: item.quantity, rate: item.rate, mrp: item.mrp, discount: {...item.discount, value: item.discount.value } })));
    }, [customers, entityDetails.state]);

    useEffect(() => {
        if (id) {
          const invoiceToView = invoices.find(inv => inv.id === id);
          if (invoiceToView) {
            populateForm(invoiceToView);
            setMode('view');
            const index = invoices.findIndex(inv => inv.id === id);
            setCurrentIndex(index);
          } else {
            showToast('Invoice not found.', 'error');
            navigate('/sales');
          }
        } else {
          setMode('create');
          setViewedInvoice(null);
          setCurrentInvoiceType(initialInvoiceType);
          resetForm();
          setCurrentIndex(-1);
        }
    }, [id, invoices, navigate, resetForm, showToast, initialInvoiceType, populateForm]);
    
    useEffect(() => {
        if (!id && mode !== 'create') {
            resetForm();
        }
    }, [currentInvoiceType, id, resetForm, mode]);

    useEffect(() => {
      const handleEsc = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && viewedInvoice) {
          navigate(viewedInvoice.type === 'cash' ? '/sales/cash-invoice' : '/sales/credit-invoice');
        }
      };
      window.addEventListener('keydown', handleEsc);
      return () => {
        window.removeEventListener('keydown', handleEsc);
      };
    }, [viewedInvoice, navigate]);

    const handleInvoiceNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newInvNo = e.target.value;
        setInvoiceNumber(newInvNo);
        if (isInvoiceNumberTaken(newInvNo)) {
            setInvoiceNumberError('This invoice number is already in use.');
        } else {
            setInvoiceNumberError('');
        }
    };

    const handleCustomerSelect = (selectedCustomerId: string) => {
        const customer = customers.find(c => c.id === selectedCustomerId);
        if (customer) {
            setCustomerId(customer.id);
            setCustomerName(customer.name);
            setCustomerGstin(customer.gstin || '');
            setCustomerAddress(customer.address || '');
            setCustomerState(customer.state || entityDetails.state);
        } else {
            setCustomerId('');
            setCustomerName(currentInvoiceType === 'cash' ? 'Cash' : '');
            setCustomerGstin('');
            setCustomerAddress('');
            setCustomerState(entityDetails.state);
        }
    };
    
    useEffect(() => {
        let subTotal = 0;
        let totalDiscount = 0;
        let totalTax = 0;

        items.forEach(item => {
            const quantity = parseFloat(String(item.quantity)) || 0;
            const rate = parseFloat(String(item.rate)) || 0;
            const discountValue = parseFloat(String(item.discount.value)) || 0;
            
            const grossAmount = quantity * rate;
            const discountAmount = item.discount.type === 'percentage'
                ? grossAmount * (discountValue / 100)
                : discountValue;
            
            const taxableAmount = grossAmount - discountAmount;
            totalTax += taxableAmount * (item.gstPercentage / 100);

            subTotal += grossAmount;
            totalDiscount += discountAmount;
        });

        const isInterStateTax = customerState && customerState !== entityDetails.state;
        
        const unroundedTotal = subTotal - totalDiscount + totalTax;
        const totalAmount = Math.round(unroundedTotal);
        const roundingOff = totalAmount - unroundedTotal;

        let cgst = 0;
        let sgst = 0;
        let igst = 0;

        if (isInterStateTax) {
            igst = totalTax;
        } else {
            cgst = totalTax / 2;
            sgst = totalTax / 2;
        }

        setTotals({ subTotal, totalDiscount, cgst, sgst, igst, roundingOff, totalAmount });
    }, [items, customerState, entityDetails.state]);
    
    const handleItemFieldChange = (index: number, field: keyof FormInvoiceItem, value: any) => {
        const newItems = items.map((item, i) => {
            if (i !== index) return item;
            const updatedItem = { ...item, [field]: value };
            return updatedItem;
        });
        setItems(newItems);
    };

    const handleNameChange = (index: number, name: string) => {
        const newItems = [...items];
        newItems[index] = { ...initialItemsState[0], description: name, };
        setItems(newItems);
    };

    const handleSizeChange = (index: number, size: string) => {
        const newItems = [...items];
        const currentItem = newItems[index];
        currentItem.size = size;
        currentItem.mrp = '';
        currentItem.rate = '';
        currentItem.stockItemId = '';
        currentItem.gstPercentage = 18;
        setItems(newItems);

        const relevantItems = stockItems.filter(si => si.name === currentItem.description && si.size === size);
        const uniqueMRPs = [...new Set(relevantItems.map(si => si.mrp).filter(mrp => mrp !== undefined))];
        if (uniqueMRPs.length === 1) {
            handleMrpChange(index, size, uniqueMRPs[0] as number);
        }
    };

    const handleMrpChange = (index: number, size: string, mrp: number) => {
        const newItems = [...items];
        const currentItem = newItems[index];
        currentItem.mrp = mrp;
        const selectedStockItem = stockItems.find(si => si.name === currentItem.description && si.size === size && si.mrp === mrp);
        if (selectedStockItem) {
            currentItem.stockItemId = selectedStockItem.id;
            currentItem.rate = selectedStockItem.rateA || '';
            currentItem.gstPercentage = selectedStockItem.gstPercentage ?? 18;
        }
        setItems(newItems);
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

    const handleItemSelect = (selectedStockItem: StockItem) => {
        if (currentItemIndex === null) return;

        const newItems = [...items];
        const item = newItems[currentItemIndex];

        item.stockItemId = selectedStockItem.id;
        item.description = selectedStockItem.name;
        item.size = selectedStockItem.size;
        item.rate = selectedStockItem.rateA || '';
        item.gstPercentage = selectedStockItem.gstPercentage ?? 18;
        item.mrp = selectedStockItem.mrp || '';
        
        setItems(newItems);
        setItemSheetOpen(false);
    };

    const addItemRow = () => setItems([...items, { stockItemId: '', description: '', size: '', quantity: '', rate: '', gstPercentage: 18, mrp: '', discount: { value: '', type: 'percentage' } }]);
    const removeItemRow = (index: number) => setItems(items.filter((_, i) => i !== index));

    const handleSubmit = async (e: React.SyntheticEvent) => {
        e.preventDefault();

        if (mode === 'edit') {
            showToast('Update functionality is not yet implemented.', 'error');
            return;
        }

        if (isInvoiceNumberTaken(invoiceNumber)) {
            setInvoiceNumberError('This invoice number is already in use.');
            alert('This invoice number is already in use. Please choose another one.');
            return;
        }
        if (!invoiceNumber.trim()) {
            alert('Invoice number cannot be empty.');
            return;
        }

        if (totals.totalAmount <= 0) {
            alert('Cannot save an invoice with zero or negative total amount.');
            return;
        }

        const finalItems: InvoiceItem[] = items.map(item => ({
            stockItemId: item.stockItemId,
            description: item.description,
            size: item.size,
            quantity: parseFloat(String(item.quantity)) || 0,
            rate: parseFloat(String(item.rate)) || 0,
            gstPercentage: item.gstPercentage,
            mrp: parseFloat(String(item.mrp)) || 0,
            discount: {
                type: item.discount.type,
                value: parseFloat(String(item.discount.value)) || 0,
            },
        }));
        
        const invoiceData: Omit<Invoice, 'id'> = { invoiceNumber, date, type: currentInvoiceType!, customerId, customerName, customerGstin, customerAddress, items: finalItems, ...totals };
        
        const savedInvoice = await addInvoice(invoiceData);

        showToast('Invoice Saved!');
        navigate(`/sales/invoice/view/${savedInvoice.id}`);
    };

    const handleModify = () => setMode('edit');
    const handleCancel = () => {
        if (mode === 'edit' && viewedInvoice) {
            populateForm(viewedInvoice);
            setMode('view');
        } else {
            navigate(initialInvoiceType === 'cash' ? '/sales/cash-invoice' : '/sales/credit-invoice');
        }
    };
    const handleDelete = async () => {
        if (id && window.confirm('Are you sure you want to delete this invoice? This will restore the stock quantity.')) {
            try {
                await deleteInvoice(id);
                showToast('Invoice Deleted');
                navigate('/sales');
            } catch(error) {
                showToast(`Error deleting invoice: ${(error as Error).message}`, 'error');
            }
        }
    };
    const handleNext = () => {
        if (currentIndex < invoices.length - 1) navigate(`/sales/invoice/view/${invoices[currentIndex + 1].id}`);
    };
    const handlePrevious = () => {
        if (currentIndex > 0) navigate(`/sales/invoice/view/${invoices[currentIndex - 1].id}`);
    };
    const handleShare = () => console.log('Share action triggered');
    const handlePrint = () => {
       if (viewedInvoice) generateInvoicePDF(viewedInvoice);
    };

    const inputStyle = "w-full px-3 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-200 disabled:cursor-not-allowed";
    const title = currentInvoiceType === 'cash' ? 'Cash Bill' : 'Credit Bill';
    
    const onFocusSelect = (event: React.FocusEvent<HTMLInputElement>) => {
      if (event.target.value === '0') event.target.select();
    };
    
    const isViewOnly = mode === 'view';

    return (
        <div className="bg-white pt-6 px-6 rounded-xl min-h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                    {mode !== 'create' && (
                        <button onClick={() => navigate(currentInvoiceType === 'cash' ? '/sales/cash-invoice' : '/sales/credit-invoice')} className="text-gray-900 hover:text-blue-600 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                        </button>
                    )}
                    <h1 className="text-2xl font-bold text-gray-900">
                        {mode === 'create' && `New ${title}`}
                        {mode === 'view' && `View ${title} #${viewedInvoice?.invoiceNumber}`}
                        {mode === 'edit' && `Modify ${title} #${viewedInvoice?.invoiceNumber}`}
                    </h1>
                </div>
                 {isViewOnly && (<div className="relative md:hidden"><button onClick={() => setMobileMenuOpen(o => !o)} className="p-2 text-gray-600 hover:text-gray-900"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg></button></div>)}
            </div>
            
            <form className="space-y-8 flex-grow flex flex-col" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-4">
                    <div className="md:col-span-2 space-y-4">
                         <h2 className="font-semibold text-gray-700">Buyer Details</h2>
                         {currentInvoiceType === 'credit' ? (
                            <>
                                <CustomDropdown
                                    options={customers.map(c => ({ value: c.id, label: c.name }))}
                                    value={customerId}
                                    onChange={handleCustomerSelect}
                                    placeholder="-- Select Existing Customer --"
                                    disabled={isViewOnly}
                                    onAddNew={() => setCustomerModalOpen(true)}
                                    addNewLabel="Create New Customer"
                                />
                                <textarea value={customerAddress} onChange={e => setCustomerAddress(e.target.value)} placeholder="Address" rows={2} className={inputStyle} readOnly={!!customerId || isViewOnly} disabled={isViewOnly}></textarea>
                            </>
                         ) : (
                           <div className="grid grid-cols-2 gap-4">
                             <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Customer Name" required className={inputStyle} disabled={isViewOnly} />
                              <CustomDropdown
                                options={stateOptions}
                                value={customerState}
                                onChange={setCustomerState}
                                placeholder="Select State"
                                disabled={isViewOnly}
                              />
                           </div>
                         )}
                    </div>
                    <div className="space-y-4">
                         <h2 className="font-semibold text-gray-700">Invoice Details</h2><div><input id="invoiceNumber" type="text" value={invoiceNumber} onChange={handleInvoiceNumberChange} required className={`${inputStyle} ${invoiceNumberError ? 'border-red-500 ring-red-500' : ''}`} disabled={isViewOnly}/>{invoiceNumberError && <p className="text-sm text-red-600 mt-1">{invoiceNumberError}</p>}</div><input type="date" value={date} onChange={e => setDate(e.target.value)} required className={inputStyle} disabled={isViewOnly} />
                    </div>
                </div>

                <div>
                    {/* DESKTOP HEADERS */}
                     <div className="hidden md:grid grid-cols-[3fr_1.5fr_1.5fr_1fr_1.5fr_1fr_1fr_1.5fr_auto] gap-x-2 text-xs font-semibold text-gray-500 px-2">
                        <div>Item</div>
                        <div className="text-center">Size</div>
                        <div className="text-center">MRP</div>
                        <div className="text-center">Qty</div>
                        <div className="text-center">Rate</div>
                        <div className="text-center">Disc %</div>
                        <div className="text-center">Disc ₹</div>
                        <div className="text-center">Amount</div>
                        <div></div>
                    </div>

                    <div className="space-y-4 md:space-y-0">
                        {items.map((item, index) => {
                             const quantity = parseFloat(String(item.quantity)) || 0;
                             const rate = parseFloat(String(item.rate)) || 0;
                             const gross = quantity * rate;
                             const discountVal = parseFloat(String(item.discount.value)) || 0;
                             const discountAmount = item.discount.type === 'percentage' ? (gross * (discountVal / 100)) : discountVal;
                             const lineTotal = gross - discountAmount;

                            const selectedName = item.description;
                            const availableSizes = stockItems
                                .filter(si => si.name === selectedName)
                                .reduce((acc, si) => {
                                    if (!acc[si.size]) acc[si.size] = { stock: 0 };
                                    acc[si.size].stock += si.quantity;
                                    return acc;
                                }, {} as Record<string, { stock: number }>);
                           
                            const sizeOptions = Object.entries(availableSizes).map(([size, { stock }]) => ({ value: size, label: `${size} (${stock} pcs)` }));

                            const relevantMRPItems = stockItems.filter(si => si.name === selectedName && si.size === item.size);
                            const availableMRPs = [...new Set(relevantMRPItems.map(si => si.mrp).filter(mrp => mrp !== undefined))];
                            const mrpOptions = availableMRPs.map(mrp => ({ value: String(mrp), label: `₹${mrp?.toFixed(2)}` }));
                            const showMrpDropdown = mrpOptions.length > 1;


                            return (
                            <div key={index} className="item-row-animation">
                                {/* MOBILE VIEW */}
                                <div className="md:hidden p-4 border rounded-lg space-y-3 bg-white shadow-subtle">
                                    <div><label className="text-sm font-medium text-gray-700 block mb-1">Item</label><button type="button" onClick={() => { setCurrentItemIndex(index); setItemSheetOpen(true); }} className={`${inputStyle} text-left`} disabled={isViewOnly}>{item.description ? `${item.description} (${item.size})` : "Select Item"}</button></div>
                                    <div className="grid grid-cols-3 gap-3">
                                        <div><label className="text-sm font-medium text-gray-700 block mb-1">Qty</label><input type="number" value={item.quantity} onFocus={onFocusSelect} onChange={e => handleItemFieldChange(index, 'quantity', e.target.value)} className={`${inputStyle} text-right`} disabled={isViewOnly} /></div>
                                        <div><label className="text-sm font-medium text-gray-700 block mb-1">Rate</label><input type="number" value={item.rate} onFocus={onFocusSelect} onChange={e => handleItemFieldChange(index, 'rate', e.target.value)} className={`${inputStyle} text-right`} disabled={isViewOnly} /></div>
                                        <div><label className="text-sm font-medium text-gray-700 block mb-1">MRP</label><input type="number" value={item.mrp || ''} onFocus={onFocusSelect} className={`${inputStyle} text-right`} disabled={true} /></div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="text-sm font-medium text-gray-700 block mb-1">Discount</label>
                                            <div className="flex">
                                                <input type="number" value={item.discount.type === 'percentage' ? item.discount.value : ''} onChange={e => handleDiscountValueChange(index, 'percentage', e.target.value)} placeholder="%" className={`${inputStyle} rounded-r-none text-right`} disabled={isViewOnly} />
                                                <input type="number" value={item.discount.type === 'amount' ? item.discount.value : ''} onChange={e => handleDiscountValueChange(index, 'amount', e.target.value)} placeholder="₹" className={`${inputStyle} rounded-l-none border-l-0 text-right`} disabled={isViewOnly} />
                                            </div>
                                        </div>
                                        <div><label className="text-sm font-medium text-gray-700 block mb-1">Amount</label><div className="text-right font-semibold text-lg text-gray-800 p-2 h-10 flex items-center justify-end bg-gray-100 border border-gray-300 rounded-lg">₹{lineTotal.toFixed(2)}</div></div>
                                    </div>
                                    {!isViewOnly && (<div className="flex justify-end border-t pt-2 mt-2"><button type="button" onClick={() => removeItemRow(index)} className="flex items-center gap-1 text-sm text-red-600 hover:text-red-800 font-semibold p-1"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>Remove Item</button></div>)}
                                </div>
                                {/* DESKTOP VIEW */}
                                <div className="hidden md:grid grid-cols-[3fr_1.5fr_1.5fr_1fr_1.5fr_1fr_1fr_1.5fr_auto] gap-x-2 items-center py-1 border-b">
                                    <CustomDropdown options={uniqueItemNames} value={selectedName} onChange={val => handleNameChange(index, val)} placeholder="Select Item" disabled={isViewOnly} onAddNew={() => setInventoryModalOpen(true)} />
                                    <div className="min-w-[8rem]">{selectedName && <CustomDropdown options={sizeOptions} value={item.size} onChange={val => handleSizeChange(index, val)} placeholder="Size" disabled={isViewOnly} searchable={false} />}</div>
                                    <div className="min-w-[8rem]">
                                        {item.size && showMrpDropdown && <CustomDropdown options={mrpOptions} value={String(item.mrp)} onChange={val => handleMrpChange(index, item.size, parseFloat(val))} placeholder="MRP" disabled={isViewOnly} searchable={false} />}
                                        {item.size && !showMrpDropdown && <input className={inputStyle} value={item.mrp ? `₹${item.mrp}`: ''} disabled />}
                                    </div>
                                    <input type="number" value={item.quantity} onFocus={onFocusSelect} onChange={e => handleItemFieldChange(index, 'quantity', e.target.value)} placeholder="Qty" className={`${inputStyle} text-right`} disabled={isViewOnly} />
                                    <input type="number" value={item.rate} onFocus={onFocusSelect} onChange={e => handleItemFieldChange(index, 'rate', e.target.value)} placeholder="Rate" className={`${inputStyle} text-right`} disabled={isViewOnly} />
                                    <input type="number" value={item.discount.type === 'percentage' ? item.discount.value : ''} onFocus={onFocusSelect} onChange={e => handleDiscountValueChange(index, 'percentage', e.target.value)} placeholder="%" className={`${inputStyle} text-right`} disabled={isViewOnly} />
                                    <input type="number" value={item.discount.type === 'amount' ? item.discount.value : ''} onFocus={onFocusSelect} onChange={e => handleDiscountValueChange(index, 'amount', e.target.value)} placeholder="₹" className={`${inputStyle} text-right`} disabled={isViewOnly} />
                                    <div className="text-right font-medium text-gray-800 pr-2">₹{lineTotal.toFixed(2)}</div>
                                    <div className="text-center">{!isViewOnly && (<button type="button" onClick={() => removeItemRow(index)} className="text-gray-400 hover:text-red-500 transition-colors"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>)}</div>
                                </div>
                            </div>
                        )})}
                    </div>
                     {!isViewOnly && (<button type="button" onClick={addItemRow} className="mt-4 px-4 py-2 text-sm font-semibold text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">+ Add Another Line</button>)}
                </div>

                <div className="flex-grow"></div>
                
                <div className="pt-4 border-t">
                    <div className="flex justify-end"><div className="w-full max-w-sm space-y-2 text-gray-700">
                        <div className="flex justify-between"><span>Subtotal</span><span className="font-medium">₹{totals.subTotal.toFixed(2)}</span></div>
                        <div className="flex justify-between"><span>Discount</span><span className="font-medium text-green-600">- ₹{totals.totalDiscount.toFixed(2)}</span></div>
                        {isInterState ? (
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
                    </div></div>
                    {mode !== 'view' && (
                        <div className={`mt-4 flex items-center gap-4 ${mode === 'create' ? 'justify-end' : 'justify-between'}`}>
                            {mode === 'edit' && (
                                <button type="button" onClick={handleCancel} className="flex items-center gap-1.5 text-gray-700 font-semibold hover:text-gray-900 transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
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
                        <button onClick={handleCancel} className="px-4 py-3.5 text-sm font-semibold text-gray-700 bg-white border rounded-lg shadow-sm hover:bg-gray-50">Cancel</button>
                    </div>
                    <button onClick={handleNext} disabled={currentIndex >= invoices.length - 1} className="px-4 py-3.5 text-sm font-semibold text-gray-700 bg-white border rounded-lg shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">Next</button>
                </div>
            )}
            
            {isViewOnly && isMobileMenuOpen && (
                <>
                    <div className="fixed inset-0 bg-black/40 backdrop-blur z-40 md:hidden" onClick={() => setMobileMenuOpen(false)}></div>
                    <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-sm rounded-t-2xl p-4 z-50 md:hidden animate-fade-in-up">
                        <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-4"></div>
                        <div className="grid grid-cols-3 gap-3 text-center">
                           <button onClick={() => { handleModify(); setMobileMenuOpen(false); }} className="p-3 bg-blue-100 text-blue-700 rounded-lg font-semibold flex flex-col items-center gap-1">Modify</button>
                           <button onClick={() => { handleDelete(); setMobileMenuOpen(false); }} className="p-3 bg-red-100 text-red-700 rounded-lg font-semibold flex flex-col items-center gap-1">Delete</button>
                           <button onClick={() => { handleShare(); setMobileMenuOpen(false); }} className="p-3 bg-gray-100 rounded-lg font-semibold text-gray-800 flex flex-col items-center gap-1">Share</button>
                           <button onClick={() => { handlePrint(); setMobileMenuOpen(false); }} className="p-3 bg-gray-100 rounded-lg font-semibold text-gray-800 flex flex-col items-center gap-1">Print</button>
                           <button onClick={() => { handlePrevious(); setMobileMenuOpen(false); }} disabled={currentIndex <= 0} className="p-3 bg-gray-100 rounded-lg font-semibold text-gray-800 disabled:opacity-50 flex flex-col items-center gap-1">Previous</button>
                           <button onClick={() => { handleNext(); setMobileMenuOpen(false); }} disabled={currentIndex >= invoices.length - 1} className="p-3 bg-gray-100 rounded-lg font-semibold text-gray-800 disabled:opacity-50 flex flex-col items-center gap-1">Next</button>
                        </div>
                        <button onClick={() => setMobileMenuOpen(false)} className="w-full mt-4 p-3 bg-gray-200 rounded-lg font-bold text-gray-800">Cancel</button>
                    </div>
                </>
            )}
             <ItemSelectionBottomSheet 
                isOpen={isItemSheetOpen} 
                onClose={() => setItemSheetOpen(false)} 
                onSelectItem={handleItemSelect}
                onAddNew={() => { setItemSheetOpen(false); setInventoryModalOpen(true); }}
            />
            <InventoryFormModal 
                isOpen={isInventoryModalOpen}
                onClose={() => setInventoryModalOpen(false)}
            />
            <CustomerFormModal
                isOpen={isCustomerModalOpen}
                onClose={() => setCustomerModalOpen(false)}
            />
        </div>
    );
};

export default InvoiceForm;