import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { PurchaseInvoiceItem, PurchaseInvoice, ItemDiscount, Supplier } from '../../types';
import { generatePurchasePDF } from './PurchaseInvoicePDF';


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
}

const CustomDropdown: React.FC<CustomDropdownProps> = ({ options, value, onChange, placeholder, className, disabled }) => {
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
    option.label.toLowerCase().includes(searchTerm.toLowerCase())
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

      <div className={`absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto transition-all duration-200 ease-out origin-top ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
          <div className="p-2">
            <input
              type="text"
              placeholder="Search..."
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <ul>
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
        </div>
    </div>
  );
};

interface FormDiscount {
  value: number | '';
  type: 'percentage' | 'amount';
}

type FormPurchaseItem = Omit<PurchaseInvoiceItem, 'quantity' | 'purchasePrice' | 'mrp' | 'discount'> & {
  quantity: number | '';
  purchasePrice: number | '';
  mrp?: number | '';
  discount: FormDiscount;
};

const initialItemsState: FormPurchaseItem[] = [{ stockItemId: '', description: '', quantity: '', purchasePrice: '', gstPercentage: 18, mrp: '', discount: { value: '', type: 'percentage' } }];

const PurchaseInvoiceForm: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const { suppliers, stockItems, addPurchaseInvoice, purchaseInvoices, showToast, deletePurchaseInvoice, entityDetails } = useAppContext();
    const [mode, setMode] = useState<'create' | 'view' | 'edit'>('create');
    const [viewedInvoice, setViewedInvoice] = useState<PurchaseInvoice | null>(null);
    const [currentIndex, setCurrentIndex] = useState(-1);
    const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);

    const [supplierId, setSupplierId] = useState('');
    const [invoiceNumber, setInvoiceNumber] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [items, setItems] = useState<FormPurchaseItem[]>(initialItemsState);
    const [total, setTotal] = useState(0);

    const resetForm = useCallback(() => {
        setSupplierId('');
        setInvoiceNumber('');
        setDate(new Date().toISOString().split('T')[0]);
        setItems(initialItemsState);
    }, []);

    const populateForm = useCallback((invoice: PurchaseInvoice) => {
        setViewedInvoice(invoice);
        setSupplierId(invoice.supplierId);
        setInvoiceNumber(invoice.invoiceNumber);
        setDate(invoice.date);
        setItems(invoice.items.map(item => ({...item, quantity: item.quantity, purchasePrice: item.purchasePrice, mrp: item.mrp, discount: {...item.discount, value: item.discount.value } })));
    }, []);

    useEffect(() => {
        if (id) {
            const invoiceToView = purchaseInvoices.find(inv => inv.id === id);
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
    }, [id, purchaseInvoices, navigate, resetForm, showToast, populateForm]);
    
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

    const calculateTotal = useCallback(() => {
        const totalAmount = items.reduce((acc, item) => {
            const quantity = parseFloat(String(item.quantity)) || 0;
            const price = parseFloat(String(item.purchasePrice)) || 0;
            const discountValue = parseFloat(String(item.discount.value)) || 0;

            const grossAmount = quantity * price;
            const discountAmount = item.discount.type === 'percentage'
                ? grossAmount * (discountValue / 100)
                : discountValue;
            
            const taxableAmount = grossAmount - discountAmount;
            const gstAmount = taxableAmount * (item.gstPercentage / 100);

            return acc + taxableAmount + gstAmount;
        }, 0);
        setTotal(totalAmount);
    }, [items]);

    useEffect(() => {
        calculateTotal();
    }, [items, calculateTotal]);


    const handleItemChange = (index: number, field: keyof FormPurchaseItem, value: any) => {
        const newItems = items.map((item, i) => {
            if (i !== index) {
                return item;
            }

            const updatedItem = { ...item };

            if (field === 'stockItemId') {
                updatedItem.stockItemId = value; // Assign the new stock item ID
                const stockItem = stockItems.find(si => si.id === value);
                if (stockItem) {
                    updatedItem.description = `${stockItem.name} ${stockItem.size}`;
                    updatedItem.purchasePrice = stockItem.rateA || '';
                    updatedItem.gstPercentage = stockItem.gstPercentage;
                    updatedItem.mrp = stockItem.mrp || '';
                } else {
                    updatedItem.description = '';
                    updatedItem.purchasePrice = '';
                    updatedItem.gstPercentage = 18;
                    updatedItem.mrp = '';
                }
            } else {
                (updatedItem as any)[field] = value;
            }
            return updatedItem;
        });

        setItems(newItems);
    };

    const handleDiscountChange = (index: number, field: 'value' | 'type', value: any) => {
        const newItems = [...items];
        const currentItem = newItems[index];
        if (field === 'type') {
            currentItem.discount.type = currentItem.discount.type === 'percentage' ? 'amount' : 'percentage';
        } else {
            currentItem.discount.value = value;
        }
        setItems(newItems);
    };

    const addItem = () => {
        setItems([...items, { stockItemId: '', description: '', quantity: '', purchasePrice: '', gstPercentage: 18, mrp: '', discount: { value: '', type: 'percentage' } }]);
    };
    
    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (total <= 0) {
            alert('Cannot save a purchase with zero or negative total amount.');
            return;
        }
        
        // TODO: Handle invoice update logic
        if (mode === 'edit') {
            showToast('Update functionality is not yet implemented.', 'error');
            return;
        }

        const finalItems: PurchaseInvoiceItem[] = items.map(item => ({
            stockItemId: item.stockItemId,
            description: item.description,
            quantity: parseFloat(String(item.quantity)) || 0,
            purchasePrice: parseFloat(String(item.purchasePrice)) || 0,
            gstPercentage: item.gstPercentage,
            mrp: parseFloat(String(item.mrp)) || 0,
            discount: {
                type: item.discount.type,
                value: parseFloat(String(item.discount.value)) || 0,
            },
        }));
        
        const totalDiscount = finalItems.reduce((acc, item) => {
             const grossAmount = item.quantity * item.purchasePrice;
             return acc + (item.discount.type === 'percentage' ? grossAmount * (item.discount.value / 100) : item.discount.value);
        }, 0);

        const newPurchaseData: Omit<PurchaseInvoice, 'id'> = {
            supplierId,
            invoiceNumber,
            date,
            items: finalItems,
            totalDiscount,
            totalAmount: total
        };

        const savedPurchase = await addPurchaseInvoice(newPurchaseData);
        showToast('Purchase Invoice Saved!');
        navigate(`/purchases/invoice/view/${savedPurchase.id}`);
    };
    
    // --- Action Handlers ---
    const handleModify = () => setMode('edit');
    const handleCancel = () => {
        if (mode === 'edit' && viewedInvoice) {
            populateForm(viewedInvoice);
            setMode('view');
        } else {
            navigate('/purchases/add-invoice');
        }
    };
    const handleDelete = async () => {
        if (id && window.confirm('Are you sure you want to delete this purchase invoice? This will affect stock levels.')) {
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
    const handleShare = () => console.log('Share action triggered');
    const handlePrint = () => {
       if (viewedInvoice) {
           const supplier = suppliers.find(s => s.id === viewedInvoice.supplierId);
           if (supplier) {
               generatePurchasePDF(viewedInvoice, supplier, entityDetails);
           } else {
               showToast('Supplier details not found for PDF generation.', 'error');
           }
       }
    };

    const inputStyle = `w-full px-3 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-200 disabled:cursor-not-allowed`;
    
    const onFocusSelect = (event: React.FocusEvent<HTMLInputElement>) => {
      if (event.target.value === '0') {
          event.target.select();
      }
    };
    
    const isViewOnly = mode === 'view';

    return (
        <div className="bg-white pt-6 px-6 rounded-xl min-h-full flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                 <div className="flex items-center gap-2">
                    <button onClick={() => navigate('/purchases/add-invoice')} className="text-gray-900 hover:text-blue-600 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <h1 className="text-2xl font-bold text-gray-900">
                        {mode === 'create' && 'New Purchase'}
                        {mode === 'view' && `View Purchase #${viewedInvoice?.invoiceNumber}`}
                        {mode === 'edit' && `Modify Purchase #${viewedInvoice?.invoiceNumber}`}
                    </h1>
                </div>
                {isViewOnly && (
                    <div className="relative md:hidden">
                        <button onClick={() => setMobileMenuOpen(o => !o)} className="p-2 text-gray-600 hover:text-gray-900">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>
                        </button>
                    </div>
                )}
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6 flex-grow flex flex-col">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <CustomDropdown
                        options={suppliers.map(s => ({ value: s.id, label: s.name }))}
                        value={supplierId}
                        onChange={setSupplierId}
                        placeholder="Select Supplier"
                        disabled={isViewOnly}
                    />
                    <input type="text" value={invoiceNumber} onChange={e => setInvoiceNumber(e.target.value)} placeholder="Invoice Number" required className={inputStyle} disabled={isViewOnly} />
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} required className={inputStyle} disabled={isViewOnly} />
                </div>

                <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-gray-800">Items</h2>
                     {/* DESKTOP HEADER - Hide on mobile */}
                    <div className="hidden md:grid grid-cols-12 gap-2 text-sm font-semibold text-gray-500 p-2 bg-gray-50 rounded-lg">
                        <div className="col-span-4">Item</div>
                        <div className="col-span-1 text-right">Qty</div>
                        <div className="col-span-2 text-right">Price</div>
                        <div className="col-span-2">Discount</div>
                        <div className="col-span-2 text-right">Total</div>
                        <div className="col-span-1"></div>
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
                                        <label className="text-sm font-medium text-gray-700 block mb-1">Item</label>
                                        <CustomDropdown
                                            options={stockItems.map(si => ({ value: si.id, label: `${si.name} - ${si.size}` }))}
                                            value={item.stockItemId}
                                            onChange={val => handleItemChange(index, 'stockItemId', val)}
                                            placeholder="Select Item"
                                            disabled={isViewOnly}
                                        />
                                    </div>

                                    <div className="grid grid-cols-3 gap-3">
                                        <div>
                                            <label className="text-sm font-medium text-gray-700 block mb-1">Qty</label>
                                            <input type="number" value={item.quantity} onFocus={onFocusSelect} onChange={e => handleItemChange(index, 'quantity', e.target.value)} className={`${inputStyle} text-right`} disabled={isViewOnly} />
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-700 block mb-1">Price</label>
                                            <input type="number" value={item.purchasePrice} onFocus={onFocusSelect} onChange={e => handleItemChange(index, 'purchasePrice', e.target.value)} className={`${inputStyle} text-right`} disabled={isViewOnly} />
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-700 block mb-1">MRP</label>
                                             <input type="number" value={item.mrp || ''} onFocus={onFocusSelect} onChange={e => handleItemChange(index, 'mrp', e.target.value)} className={`${inputStyle} text-right`} disabled={isViewOnly} />
                                        </div>
                                    </div>
                                    
                                     <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="text-sm font-medium text-gray-700 block mb-1">Discount</label>
                                            <div className="flex">
                                                 <input type="number" value={item.discount.value} onFocus={onFocusSelect} onChange={e => handleDiscountChange(index, 'value', e.target.value)} placeholder="" className={`${inputStyle} rounded-r-none`} disabled={isViewOnly} />
                                                 <button type="button" onClick={() => !isViewOnly && handleDiscountChange(index, 'type', null)} className="px-3 bg-gray-200 border border-l-0 border-gray-300 rounded-r-lg font-semibold text-sm disabled:cursor-not-allowed" disabled={isViewOnly}>{item.discount.type === 'percentage' ? '%' : '₹'}</button>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-700 block mb-1">Total</label>
                                            <div className="text-right font-semibold text-lg text-gray-800 p-2 h-10 flex items-center justify-end bg-gray-100 border border-gray-300 rounded-lg">
                                                ₹{lineTotal.toFixed(2)}
                                            </div>
                                        </div>
                                    </div>

                                    {!isViewOnly && (
                                        <div className="flex justify-end border-t pt-2 mt-2">
                                            <button type="button" onClick={() => removeItem(index)} className="flex items-center gap-1 text-sm text-red-600 hover:text-red-800 font-semibold p-1">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                                Remove Item
                                            </button>
                                        </div>
                                    )}
                                </div>
                                
                                {/* DESKTOP VIEW */}
                                <div className="hidden md:grid grid-cols-12 gap-2 p-2 border-b items-center">
                                    <div className="col-span-4">
                                         <CustomDropdown
                                            options={stockItems.map(si => ({ value: si.id, label: `${si.name} - ${si.size}` }))}
                                            value={item.stockItemId}
                                            onChange={val => handleItemChange(index, 'stockItemId', val)}
                                            placeholder="Select Item"
                                            disabled={isViewOnly}
                                        />
                                    </div>
                                    <input type="number" value={item.quantity} onFocus={onFocusSelect} onChange={e => handleItemChange(index, 'quantity', e.target.value)} placeholder="Qty" className={`${inputStyle} col-span-1 text-right`} disabled={isViewOnly} />
                                    <input type="number" value={item.purchasePrice} onFocus={onFocusSelect} onChange={e => handleItemChange(index, 'purchasePrice', e.target.value)} placeholder="Price" className={`${inputStyle} col-span-2 text-right`} disabled={isViewOnly} />
                                    <div className="flex col-span-2">
                                        <input type="number" value={item.discount.value} onFocus={onFocusSelect} onChange={e => handleDiscountChange(index, 'value', e.target.value)} placeholder="" className={`${inputStyle} rounded-r-none text-right`} disabled={isViewOnly} />
                                        <button type="button" onClick={() => !isViewOnly && handleDiscountChange(index, 'type', null)} className="px-3 bg-gray-200 border border-l-0 border-gray-300 rounded-r-lg font-semibold text-sm w-12 disabled:cursor-not-allowed" disabled={isViewOnly}>{item.discount.type === 'percentage' ? '%' : '₹'}</button>
                                    </div>
                                    <div className="col-span-2 text-right font-medium text-gray-800 pr-2">₹{lineTotal.toFixed(2)}</div>
                                    <div className="col-span-1 text-center">
                                        {!isViewOnly && (
                                            <button type="button" onClick={() => removeItem(index)} className="text-gray-400 hover:text-red-500 transition-colors">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )})}
                    </div>
                    {!isViewOnly && (
                      <button type="button" onClick={addItem} className="mt-2 px-4 py-2 text-sm font-semibold text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">+ Add Another Line</button>
                    )}
                </div>
                
                <div className="flex-grow"></div>
                
                <div className="pt-4 border-t">
                    <div className="flex justify-end items-center">
                        <div className="text-right">
                            <span className="text-gray-600">Total Amount</span>
                            <p className="font-bold text-2xl text-gray-900">₹{total.toFixed(2)}</p>
                        </div>
                    </div>
                    {mode !== 'view' && (
                        <div className="mt-4 w-full flex justify-between items-center gap-4">
                            <button type="button" onClick={handleCancel} className="flex items-center gap-1.5 text-gray-700 font-semibold hover:text-gray-900 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                                </svg>
                                Back
                            </button>
                            <button type="submit" className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">
                                {mode === 'create' ? 'Save' : 'Save Changes'}
                            </button>
                        </div>
                    )}
                </div>
            </form>

            {/* View Mode Action Bar - Desktop */}
            {isViewOnly && (
                <div className="hidden md:flex sticky bottom-0 bg-white/80 backdrop-blur-sm border-t border-gray-200 py-3 px-6 -mx-6 items-center justify-between">
                    <button onClick={handlePrevious} disabled={currentIndex <= 0} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border rounded-lg shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">Previous</button>
                    <div className="flex items-center gap-2">
                        <button onClick={handleModify} className="px-4 py-2 text-sm font-semibold text-blue-600 bg-blue-100 border border-transparent rounded-lg hover:bg-blue-200">Modify</button>
                        <button onClick={handleDelete} className="px-4 py-2 text-sm font-semibold text-red-600 bg-red-100 border border-transparent rounded-lg hover:bg-red-200">Delete</button>
                        <button onClick={handleShare} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border rounded-lg shadow-sm hover:bg-gray-50">Share</button>
                        <button onClick={handleCancel} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border rounded-lg shadow-sm hover:bg-gray-50">Cancel</button>
                    </div>
                    <button onClick={handleNext} disabled={currentIndex >= purchaseInvoices.length - 1} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border rounded-lg shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">Next</button>
                </div>
            )}
             {/* View Mode Action Bar - Mobile */}
            {isViewOnly && (
                <div className="md:hidden sticky bottom-0 bg-white/80 backdrop-blur-sm border-t border-gray-200 py-2 px-2 -mx-6 flex items-center justify-around gap-1 text-center">
                    <button onClick={handlePrevious} disabled={currentIndex <= 0} className="flex-1 px-2 py-2 text-sm font-semibold text-gray-700 rounded-lg hover:bg-gray-100 disabled:opacity-50">Previous</button>
                    <button onClick={handleModify} className="flex-1 px-2 py-2 text-sm font-semibold text-blue-600 rounded-lg hover:bg-blue-50">Modify</button>
                    <button onClick={handleDelete} className="flex-1 px-2 py-2 text-sm font-semibold text-red-600 rounded-lg hover:bg-red-50">Delete</button>
                    <button onClick={handleNext} disabled={currentIndex >= purchaseInvoices.length - 1} className="flex-1 px-2 py-2 text-sm font-semibold text-gray-700 rounded-lg hover:bg-gray-100 disabled:opacity-50">Next</button>
                </div>
            )}
             {/* Mobile Bottom Sheet Menu */}
            {isViewOnly && isMobileMenuOpen && (
                <>
                    <div className="fixed inset-0 bg-black/30 z-40 md:hidden" onClick={() => setMobileMenuOpen(false)}></div>
                    <div className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl p-4 z-50 md:hidden animate-fade-in-up">
                        <div className="grid grid-cols-2 gap-3 text-center">
                            <button onClick={() => { handleShare(); setMobileMenuOpen(false); }} className="p-3 bg-gray-100 rounded-lg font-semibold text-gray-800">Share</button>
                            <button onClick={() => { handlePrint(); setMobileMenuOpen(false); }} className="p-3 bg-gray-100 rounded-lg font-semibold text-gray-800">Print</button>
                        </div>
                        <button onClick={() => setMobileMenuOpen(false)} className="w-full mt-4 p-3 bg-gray-200 rounded-lg font-bold text-gray-800">Cancel</button>
                    </div>
                </>
            )}
        </div>
    );
};

export default PurchaseInvoiceForm;