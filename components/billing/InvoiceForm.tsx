import React, { useState, useEffect, useCallback, useRef } from 'react';
import { InvoiceType, InvoiceItem, Invoice } from '../../types';
import { useAppContext } from '../../context/AppContext';
import { fetchGstDetails, validateGstinFormat } from '../../services/gstService';
import { generateInvoicePDF } from './InvoicePDF';
import { numberToWords } from '../../services/numberToWords';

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
}

const CustomDropdown: React.FC<CustomDropdownProps> = ({ options, value, onChange, placeholder, className }) => {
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
        className="w-full px-3 py-2 bg-gray-100 text-gray-900 border border-gray-300 rounded-lg flex justify-between items-center cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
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


interface InvoiceFormProps {
  invoiceType: InvoiceType;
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

const InvoiceForm: React.FC<InvoiceFormProps> = ({ invoiceType }) => {
    const { stockItems, customers, addInvoice, addCustomer, nextInvoiceNumber, isInvoiceNumberTaken } = useAppContext();
    const [invoiceNumber, setInvoiceNumber] = useState('');
    const [invoiceNumberError, setInvoiceNumberError] = useState('');
    const [customerId, setCustomerId] = useState('');
    const [customerName, setCustomerName] = useState(invoiceType === 'cash' ? 'Cash' : '');
    const [customerGstin, setCustomerGstin] = useState('');
    const [customerAddress, setCustomerAddress] = useState('');
    const [gstinError, setGstinError] = useState('');
    const [isFetchingGst, setIsFetchingGst] = useState(false);
    const [gstFetched, setGstFetched] = useState(false);
    const [saveNewCustomer, setSaveNewCustomer] = useState(false);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [items, setItems] = useState<FormInvoiceItem[]>([{ stockItemId: '', description: '', quantity: '', rate: '', gstPercentage: 18, mrp: '', discount: { value: '', type: 'percentage' } }]);
    const [totals, setTotals] = useState({ subTotal: 0, totalDiscount: 0, cgst: 0, sgst: 0, totalAmount: 0 });

    useEffect(() => {
        setInvoiceNumber(nextInvoiceNumber);
        setInvoiceNumberError('');
    }, [nextInvoiceNumber]);

    const handleGstinChange = async (gstin: string) => {
        const upperGstin = gstin.toUpperCase();
        setCustomerGstin(upperGstin);
        setCustomerName('');
        setCustomerAddress('');
        setGstFetched(false);
        
        if (validateGstinFormat(upperGstin)) {
            setGstinError('');
            setIsFetchingGst(true);
            try {
                const details = await fetchGstDetails(upperGstin);
                setCustomerName(details.businessName);
                setCustomerAddress(details.address);
                setGstFetched(true);
                setSaveNewCustomer(true); // Default to saving the new customer
            } catch (error) {
                setGstinError((error as Error).message);
            } finally {
                setIsFetchingGst(false);
            }
        } else if (upperGstin) {
            setGstinError('Invalid GSTIN format');
        } else {
            setGstinError('');
        }
    };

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
            setGstinError('');
            setGstFetched(false);
        } else {
            setCustomerId('');
            setCustomerName(invoiceType === 'cash' ? 'Cash' : '');
            setCustomerGstin('');
            setCustomerAddress('');
        }
    };
    
    const calculateTotals = useCallback(() => {
        let subTotal = 0;
        let totalDiscount = 0;
        let cgst = 0;
        let sgst = 0;

        items.forEach(item => {
            const quantity = parseFloat(String(item.quantity)) || 0;
            const rate = parseFloat(String(item.rate)) || 0;
            const discountValue = parseFloat(String(item.discount.value)) || 0;
            
            const grossAmount = quantity * rate;
            const discountAmount = item.discount.type === 'percentage'
                ? grossAmount * (discountValue / 100)
                : discountValue;
            
            const taxableAmount = grossAmount - discountAmount;
            const gstAmount = taxableAmount * (item.gstPercentage / 100);

            subTotal += grossAmount;
            totalDiscount += discountAmount;
            cgst += gstAmount / 2;
            sgst += gstAmount / 2;
        });

        const totalAmount = subTotal - totalDiscount + cgst + sgst;
        setTotals({ subTotal, totalDiscount, cgst, sgst, totalAmount });
    }, [items]);

    useEffect(() => {
        calculateTotals();
    }, [items, calculateTotals]);
    
    const handleItemChange = (index: number, field: keyof FormInvoiceItem, value: any) => {
        const newItems = items.map((item, i) => {
            if (i !== index) {
                return item;
            }

            const updatedItem = { ...item };

            if (field === 'stockItemId') {
                updatedItem.stockItemId = value; // Assign the new stock item ID
                const stockItem = stockItems.find(si => si.id === value);
                if (stockItem) {
                    // Auto-fill other fields based on the selected item
                    updatedItem.description = `${stockItem.name} ${stockItem.size}`;
                    updatedItem.rate = stockItem.rateA || '';
                    updatedItem.gstPercentage = stockItem.gstPercentage ?? 18;
                    updatedItem.mrp = stockItem.mrp || '';
                } else {
                    // If item is deselected or not found, clear related fields
                    updatedItem.description = '';
                    updatedItem.rate = '';
                    updatedItem.gstPercentage = 18;
                    updatedItem.mrp = '';
                }
            } else {
                 // Handle changes for other fields like quantity, rate, etc.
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

    const addItemRow = () => setItems([...items, { stockItemId: '', description: '', quantity: '', rate: '', gstPercentage: 18, mrp: '', discount: { value: '', type: 'percentage' } }]);
    const removeItemRow = (index: number) => setItems(items.filter((_, i) => i !== index));

    const handleSubmit = async (e: React.SyntheticEvent, action: 'save' | 'pdf' | 'share') => {
        e.preventDefault();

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


        if (saveNewCustomer && customerName && !customers.some(c => c.gstin === customerGstin)) {
            await addCustomer({
                name: customerName,
                gstin: customerGstin,
                address: customerAddress,
                stateCode: customerGstin.substring(0, 2),
                openingBalance: 0
            });
        }
        
        const finalItems: InvoiceItem[] = items.map(item => ({
            stockItemId: item.stockItemId,
            description: item.description,
            quantity: parseFloat(String(item.quantity)) || 0,
            rate: parseFloat(String(item.rate)) || 0,
            gstPercentage: item.gstPercentage,
            mrp: parseFloat(String(item.mrp)) || 0,
            discount: {
                type: item.discount.type,
                value: parseFloat(String(item.discount.value)) || 0,
            },
        }));
        
        const invoiceData: Omit<Invoice, 'id'> = {
            invoiceNumber,
            date,
            type: invoiceType,
            customerId,
            customerName,
            customerGstin,
            customerAddress,
            items: finalItems,
            ...totals,
            igst: 0,
        };
        
        const savedInvoice = await addInvoice(invoiceData);

        if (action === 'pdf') {
            generateInvoicePDF(savedInvoice);
        } else if (action === 'share') {
            alert('Sharing via WhatsApp/Email is not implemented yet.');
        }

        alert('Invoice Saved!');
        // Reset form would happen here
    };

    const inputStyle = "w-full px-3 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";
    const title = invoiceType === 'cash' ? 'Cash Bill' : 'Credit Bill';

    const onFocusSelect = (event: React.FocusEvent<HTMLInputElement>) => {
      if (event.target.value === '0') {
          event.target.select();
      }
    };

    return (
        <div className="bg-white pt-6 px-6 rounded-xl min-h-full">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">New {title}</h1>
            <form className="space-y-8">
                {/* Header */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-4">
                    <div className="md:col-span-2 space-y-4">
                         <h2 className="font-semibold text-gray-700">Buyer Details</h2>
                         
                         {invoiceType === 'credit' && (
                            <CustomDropdown
                                options={customers.map(c => ({ value: c.id, label: c.name }))}
                                value={customerId}
                                onChange={handleCustomerSelect}
                                placeholder="-- Select Existing Customer --"
                            />
                         )}

                         {invoiceType === 'credit' ? (
                            <>
                                <div>
                                    <input type="text" value={customerGstin} onChange={e => handleGstinChange(e.target.value)} placeholder="Enter Buyer GSTIN to auto-fetch" required className={inputStyle} />
                                    {isFetchingGst && <p className="text-sm text-blue-600 mt-1">Fetching details...</p>}
                                    {gstinError && <p className="text-sm text-red-600 mt-1">{gstinError}</p>}
                                </div>
                                <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Business Name" required className={`${inputStyle} ${gstFetched ? 'bg-gray-50' : ''}`} readOnly={gstFetched} />
                                <textarea value={customerAddress} onChange={e => setCustomerAddress(e.target.value)} placeholder="Address" rows={2} className={`${inputStyle} ${gstFetched ? 'bg-gray-50' : ''}`} readOnly={gstFetched}></textarea>
                                {gstFetched && (
                                    <div className="flex items-center">
                                        <input type="checkbox" id="saveCustomer" checked={saveNewCustomer} onChange={(e) => setSaveNewCustomer(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                                        <label htmlFor="saveCustomer" className="ml-2 block text-sm text-gray-900">Add this business to my customer list</label>
                                    </div>
                                )}
                            </>
                        ) : (
                            <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Customer Name" required className={inputStyle} />
                        )}
                    </div>
                    <div className="space-y-4">
                         <h2 className="font-semibold text-gray-700">Invoice Details</h2>
                         <div>
                            <input 
                                id="invoiceNumber"
                                type="text" 
                                value={invoiceNumber} 
                                onChange={handleInvoiceNumberChange} 
                                required 
                                className={`${inputStyle} ${invoiceNumberError ? 'border-red-500 ring-red-500' : ''}`}
                            />
                            {invoiceNumberError && <p className="text-sm text-red-600 mt-1">{invoiceNumberError}</p>}
                         </div>
                         <input type="date" value={date} onChange={e => setDate(e.target.value)} required className={inputStyle} />
                    </div>
                </div>

                {/* Items Table */}
                <div>
                    {/* DESKTOP HEADER - Hide on mobile */}
                    <div className="hidden md:grid grid-cols-12 gap-4 text-sm font-semibold text-gray-500 p-2 bg-gray-50 rounded-lg">
                        <div className="col-span-4">Item</div>
                        <div className="col-span-1 text-right">Qty</div>
                        <div className="col-span-2 text-right">Rate</div>
                        <div className="col-span-2">Discount</div>
                        <div className="col-span-2 text-right">Amount</div>
                        <div className="col-span-1"></div>
                    </div>

                    <div className="space-y-4 md:space-y-0">
                        {items.map((item, index) => {
                             const quantity = parseFloat(String(item.quantity)) || 0;
                             const rate = parseFloat(String(item.rate)) || 0;
                             const gross = quantity * rate;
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
                                        />
                                    </div>

                                    <div className="grid grid-cols-3 gap-3">
                                        <div>
                                            <label className="text-sm font-medium text-gray-700 block mb-1">Qty</label>
                                            <input type="number" value={item.quantity} onFocus={onFocusSelect} onChange={e => handleItemChange(index, 'quantity', e.target.value)} className={`${inputStyle} text-right`} />
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-700 block mb-1">Rate</label>
                                            <input type="number" value={item.rate} onFocus={onFocusSelect} onChange={e => handleItemChange(index, 'rate', e.target.value)} className={`${inputStyle} text-right`} />
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-700 block mb-1">MRP</label>
                                            <input type="number" value={item.mrp || ''} onFocus={onFocusSelect} onChange={e => handleItemChange(index, 'mrp', e.target.value)} className={`${inputStyle} text-right`} />
                                        </div>
                                    </div>
                                    
                                     <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="text-sm font-medium text-gray-700 block mb-1">Discount</label>
                                            <div className="flex">
                                                 <input type="number" value={item.discount.value} onFocus={onFocusSelect} onChange={e => handleDiscountChange(index, 'value', e.target.value)} placeholder="" className={`${inputStyle} rounded-r-none`} />
                                                 <button type="button" onClick={() => handleDiscountChange(index, 'type', null)} className="px-3 bg-gray-200 border border-l-0 border-gray-300 rounded-r-lg font-semibold text-sm">{item.discount.type === 'percentage' ? '%' : '₹'}</button>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-700 block mb-1">Amount</label>
                                            <div className="text-right font-semibold text-lg text-gray-800 p-2 h-10 flex items-center justify-end bg-gray-100 border border-gray-300 rounded-lg">
                                                ₹{lineTotal.toFixed(2)}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-end border-t pt-2 mt-2">
                                        <button type="button" onClick={() => removeItemRow(index)} className="flex items-center gap-1 text-sm text-red-600 hover:text-red-800 font-semibold p-1">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                            Remove Item
                                        </button>
                                    </div>
                                </div>

                                {/* DESKTOP VIEW */}
                                <div className="hidden md:grid grid-cols-12 gap-2 p-2 border-b items-center">
                                    <div className="col-span-4">
                                        <CustomDropdown
                                            options={stockItems.map(si => ({ value: si.id, label: `${si.name} - ${si.size}` }))}
                                            value={item.stockItemId}
                                            onChange={val => handleItemChange(index, 'stockItemId', val)}
                                            placeholder="Select Item"
                                        />
                                    </div>
                                    <input type="number" value={item.quantity} onFocus={onFocusSelect} onChange={e => handleItemChange(index, 'quantity', e.target.value)} className={`${inputStyle} col-span-1 text-right`} />
                                    <input type="number" value={item.rate} onFocus={onFocusSelect} onChange={e => handleItemChange(index, 'rate', e.target.value)} className={`${inputStyle} col-span-2 text-right`} />
                                    <div className="flex col-span-2">
                                        <input type="number" value={item.discount.value} onFocus={onFocusSelect} onChange={e => handleDiscountChange(index, 'value', e.target.value)} placeholder="" className={`${inputStyle} rounded-r-none text-right`} />
                                        <button type="button" onClick={() => handleDiscountChange(index, 'type', null)} className="px-3 bg-gray-200 border border-l-0 border-gray-300 rounded-r-lg font-semibold text-sm w-12">{item.discount.type === 'percentage' ? '%' : '₹'}</button>
                                    </div>
                                    <div className="col-span-2 text-right font-medium text-gray-800 pr-2">₹{lineTotal.toFixed(2)}</div>
                                    <button type="button" onClick={() => removeItemRow(index)} className="text-gray-400 hover:text-red-500 transition-colors col-span-1 text-center">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        )})}
                    </div>
                     <button type="button" onClick={addItemRow} className="mt-4 px-4 py-2 text-sm font-semibold text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                        + Add Another Line
                    </button>
                </div>

                {/* Totals */}
                <div className="flex justify-end">
                    <div className="w-full max-w-sm space-y-2 text-gray-700">
                        <div className="flex justify-between">
                            <span>Subtotal</span>
                            <span className="font-medium">₹{totals.subTotal.toFixed(2)}</span>
                        </div>
                         <div className="flex justify-between">
                            <span>Discount</span>
                            <span className="font-medium text-green-600">- ₹{totals.totalDiscount.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>CGST</span>
                            <span className="font-medium">₹{totals.cgst.toFixed(2)}</span>
                        </div>
                         <div className="flex justify-between">
                            <span>SGST</span>
                            <span className="font-medium">₹{totals.sgst.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t font-bold text-lg text-gray-900">
                            <span>Total Amount</span>
                            <span>₹{totals.totalAmount.toFixed(2)}</span>
                        </div>
                        <div className="text-right text-sm text-gray-500 pt-1">
                            ({numberToWords(totals.totalAmount || 0)} Only)
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end items-center gap-4 pt-4">
                    <button type="button" onClick={(e) => handleSubmit(e, 'save')} className="px-6 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors">
                        Save
                    </button>
                    <button type="button" onClick={(e) => handleSubmit(e, 'pdf')} className="px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">
                        Save & Print PDF
                    </button>
                    <button type="button" onClick={(e) => handleSubmit(e, 'share')} className="px-6 py-2.5 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors">
                        Share
                    </button>
                </div>
            </form>
        </div>
    );
};

export default InvoiceForm;