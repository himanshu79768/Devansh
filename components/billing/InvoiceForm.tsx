import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { InvoiceType, InvoiceItem, Invoice, StockItem } from '../../types';
import { useAppContext } from '../../context/AppContext';
import { generateInvoicePDF } from './InvoicePDF';
import { numberToWords } from '../../services/numberToWords';
import InventoryFormModal from '../inventory/InventoryFormModal';
import CustomerFormModal from '../manage/CustomerFormModal';
import UnitFormModal from '../manage/UnitFormModal';
import { INDIAN_STATES } from '../../constants';
import ItemSelectionBottomSheet from '../shared/ItemSelectionBottomSheet';
import ConfirmDeleteModal from '../shared/ConfirmDeleteModal';
import ShareModal from '../shared/ShareModal';
import { isAndroidApp, downloadPDFAndroid, sharePDFAndroid } from '../../utils/androidBridge';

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

interface FormDiscount {
  value: number | '';
  type: 'percentage' | 'amount';
}

type FormInvoiceItem = Omit<InvoiceItem, 'quantity' | 'rate' | 'mrp' | 'discount'> & {
  quantity: number | '';
  rate: number | '';
  unit: string;
  mrp?: number | '';
  discount: FormDiscount;
};

const initialItemsState: FormInvoiceItem[] = [{ stockItemId: '', description: '', size: '', unit: '', quantity: '', rate: '', gstPercentage: 18, mrp: '', discount: { value: '', type: 'percentage' } }];

const InvoiceForm: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const location = useLocation();
    const { stockItems, customers, addInvoice, nextInvoiceNumber, isInvoiceNumberTaken, invoices, showToast, deleteInvoice, entityDetails, units, appSettings, updateInvoice } = useAppContext();
    
    const [mode, setMode] = useState<'create' | 'view' | 'edit'>('create');
    const [viewedInvoice, setViewedInvoice] = useState<Invoice | null>(null);
    const [currentIndex, setCurrentIndex] = useState(-1);
    const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isItemSheetOpen, setItemSheetOpen] = useState(false);
    const [isInventoryModalOpen, setInventoryModalOpen] = useState(false);
    const [isCustomerModalOpen, setCustomerModalOpen] = useState(false);
    const [isUnitModalOpen, setUnitModalOpen] = useState(false);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
    const [isCopiesModalOpen, setIsCopiesModalOpen] = useState(false);
    const [copiesModalAction, setCopiesModalAction] = useState<'print' | 'download' | null>(null);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [pdfBlobForShare, setPdfBlobForShare] = useState<Blob | null>(null);
    const [currentItemIndex, setCurrentItemIndex] = useState<number | null>(null);
    const [printCounts, setPrintCounts] = useState<Record<string, number>>({});

    // Debug states
    const [debugLog, setDebugLog] = useState<string[]>([]);
    const [showDebug, setShowDebug] = useState(false);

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
    const [currentInvoiceType, setCurrentInvoiceType] = useState<InvoiceType>('credit');
    const [ewayBillNumber, setEwayBillNumber] = useState('');

    const [dragOffset, setDragOffset] = useState(0);
    const mobileMenuRef = useRef<HTMLDivElement>(null);
    const touchStartY = useRef(0);
    const animationFrameId = useRef<number>();

    const isInterState = customerState && customerState !== entityDetails.state;
    
    const uniqueItemNames = useMemo(() => {
        return [...new Set(stockItems.map(i => i.name))].sort().map(name => ({ value: name, label: name }));
    }, [stockItems]);

    // Debug helper
    const addDebugLog = (message: string) => {
        const timestamp = new Date().toLocaleTimeString();
        console.log(`[${timestamp}] ${message}`);
        setDebugLog(prev => [...prev.slice(-15), `${timestamp}: ${message}`]);
    };

    const handleEwayBillChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        const digits = value.replace(/\D/g, '');
        const truncated = digits.substring(0, 12);
        
        let result = '';
        if (truncated.length > 0) {
            result = truncated.match(/.{1,4}/g)?.join(' ') || '';
        }
        
        setEwayBillNumber('  ' + result);
    };

    const resetForm = useCallback(() => {
        setInvoiceNumber(nextInvoiceNumber);
        setInvoiceNumberError('');
        setItems(initialItemsState);
        setDate(new Date().toISOString().split('T')[0]);
        setCustomerId('');
        setCustomerName('');
        setCustomerGstin('');
        setCustomerAddress('');
        setCustomerState('');
        setEwayBillNumber('');
    }, [nextInvoiceNumber]);

    const populateForm = useCallback((invoice: Invoice) => {
      setViewedInvoice(invoice);
      setCurrentInvoiceType(invoice.type);
      setInvoiceNumber(invoice.invoiceNumber);
      setCustomerId(invoice.customerId);
      setCustomerName(invoice.customerName);
      setCustomerGstin(invoice.customerGstin || '');
      setCustomerAddress(invoice.customerAddress || '');
      setEwayBillNumber(invoice.ewayBillNumber || '');
      
      if (invoice.customerState) {
        setCustomerState(invoice.customerState);
      } else {
        const customerForInvoice = customers.find(c => c.id === invoice.customerId);
        let stateForInvoice = customerForInvoice?.state || entityDetails.state;
        if (invoice.type === 'cash' && invoice.igst > 0) {
          const otherState = INDIAN_STATES.find(s => s !== entityDetails.state);
          if (otherState) {
            stateForInvoice = otherState;
          }
        }
        setCustomerState(stateForInvoice);
      }
      
      setDate(invoice.date);
      setItems(invoice.items.map(item => ({...item, quantity: item.quantity, rate: item.rate, mrp: item.mrp, discount: {...item.discount, value: item.discount.value } })));
    }, [customers, entityDetails.state]);

    useEffect(() => {
        if (id) {
            const passedInvoice = location.state?.invoice as Invoice | undefined;
            const invoiceToView = (passedInvoice && passedInvoice.id === id)
                ? passedInvoice
                : invoices.find(inv => inv.id === id);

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
            setCurrentInvoiceType('credit');
            resetForm();
            setCurrentIndex(-1);
        }
    }, [id, invoices, navigate, resetForm, showToast, populateForm, location.state]);

    useEffect(() => {
        try {
            const storedCounts = localStorage.getItem('invoicePrintCounts');
            if (storedCounts) {
                setPrintCounts(JSON.parse(storedCounts));
            }
        } catch (e) {
            console.error("Failed to load print counts from localStorage", e);
        }
    }, []);
    
    useEffect(() => {
      const handleEsc = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && viewedInvoice) {
          navigate('/sales/create-invoice');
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
            setCustomerName('');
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
        currentItem.unit = '';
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
            currentItem.unit = selectedStockItem.unit;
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
        item.unit = selectedStockItem.unit;
        item.rate = selectedStockItem.rateA || '';
        item.gstPercentage = selectedStockItem.gstPercentage ?? 18;
        item.mrp = selectedStockItem.mrp || '';
        
        setItems(newItems);
        setItemSheetOpen(false);
    };

    const addItemRow = () => setItems([...items, { stockItemId: '', description: '', size: '', unit: '', quantity: '', rate: '', gstPercentage: 18, mrp: '', discount: { value: '', type: 'percentage' } }]);
    const removeItemRow = (index: number) => setItems(items.filter((_, i) => i !== index));

    const handleSubmit = async (e: React.SyntheticEvent) => {
        e.preventDefault();
        
        if (totals.totalAmount <= 0) {
            showToast('Cannot save an invoice with zero or negative total amount.', 'error');
            return;
        }
    
        const validItems = items.filter(item => 
            item.stockItemId && 
            item.description && 
            (parseFloat(String(item.quantity)) || 0) > 0
        );
    
        if (validItems.length === 0) {
            showToast('Cannot save an invoice with no valid items.', 'error');
            return;
        }
    
        const finalItems: InvoiceItem[] = validItems.map(item => ({
            stockItemId: item.stockItemId,
            description: item.description,
            size: item.size,
            unit: item.unit,
            quantity: parseFloat(String(item.quantity)) || 0,
            rate: parseFloat(String(item.rate)) || 0,
            gstPercentage: item.gstPercentage,
            mrp: parseFloat(String(item.mrp)) || 0,
            discount: {
                type: item.discount.type,
                value: parseFloat(String(item.discount.value)) || 0,
            },
        }));
        
        try {
            if (mode === 'edit') {
                if (!viewedInvoice) {
                    showToast('Cannot update. Original invoice not found.', 'error');
                    return;
                }
        
                if (isInvoiceNumberTaken(invoiceNumber) && invoiceNumber !== viewedInvoice.invoiceNumber) {
                    setInvoiceNumberError('This invoice number is already in use.');
                    showToast('This invoice number is already in use by another invoice.', 'error');
                    return;
                }
                
                const invoiceData: Invoice = { 
                    id: viewedInvoice.id,
                    invoiceNumber, 
                    date, 
                    type: viewedInvoice.type, 
                    customerId, 
                    customerName, 
                    customerGstin, 
                    customerAddress, 
                    customerState, 
                    items: finalItems, 
                    ewayBillNumber,
                    ...totals 
                };
                await updateInvoice(invoiceData);
                showToast('Invoice Updated!');
                navigate(`/sales/invoice/view/${invoiceData.id}`, { state: { invoice: invoiceData }, replace: true });
            } else {
                if (isInvoiceNumberTaken(invoiceNumber)) {
                    setInvoiceNumberError('This invoice number is already in use.');
                    showToast('This invoice number is already in use. Please choose another one.', 'error');
                    return;
                }
                if (!invoiceNumber.trim()) {
                    showToast('Invoice number cannot be empty.', 'error');
                    return;
                }

                const invoiceData: Omit<Invoice, 'id'> = { invoiceNumber, date, type: 'credit', customerId, customerName, customerGstin, customerAddress, customerState, items: finalItems, ewayBillNumber, ...totals };
                const savedInvoice = await addInvoice(invoiceData);
                showToast('Invoice Saved!');
                navigate(`/sales/invoice/view/${savedInvoice.id}`, { state: { invoice: savedInvoice } });
            }
        } catch (error) {
            console.error("Failed to save invoice:", error);
            showToast(`Error saving invoice: ${(error as Error).message}`, 'error');
        }
    };

    const handleModify = () => setMode('edit');
    const handleCancel = () => {
        if (mode === 'edit' && viewedInvoice) {
            populateForm(viewedInvoice);
            setMode('view');
        } else {
            navigate('/sales/create-invoice');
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
                await deleteInvoice(id);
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
    
    const handleShare = async () => {
        if (!viewedInvoice) {
            return showToast('Cannot share. Invoice data is not available.', 'error');
        }
        
        addDebugLog('Share initiated');
        showToast('Preparing invoice...', 'success');

        try {
            const customer = customers.find(c => c.id === viewedInvoice.customerId);
            const filename = `Invoice-${viewedInvoice.invoiceNumber}.pdf`;

            addDebugLog(`AndroidInterface exists: ${!!window.AndroidInterface}`);
            addDebugLog(`isAndroidApp(): ${isAndroidApp()}`);

            // Check if running in Android app
            if (isAndroidApp()) {
                addDebugLog('Detected Android - using native share');
                showToast('Generating PDF for sharing...', 'success');
                
                addDebugLog('Calling generateInvoicePDF with base64...');
                const base64Data = await generateInvoicePDF(
                    viewedInvoice, 
                    customer, 
                    entityDetails, 
                    stockItems, 
                    appSettings.print, 
                    1, 
                    'base64'
                ) as string;

                addDebugLog(`Base64 generated, length: ${base64Data?.length || 0}`);

                if (!base64Data) {
                    throw new Error('PDF generation returned empty data.');
                }

                addDebugLog('Calling sharePDFAndroid...');
                try {
                    await sharePDFAndroid(base64Data, filename);
                    addDebugLog('sharePDFAndroid called successfully');
                    showToast('Opening share options...', 'success');
                } catch (androidError) {
                    addDebugLog(`Android share error: ${(androidError as Error).message}`);
                    throw androidError;
                }
            } else {
                addDebugLog('Browser mode - attempting Web Share API');
                const blob = await generateInvoicePDF(
                    viewedInvoice, 
                    customer, 
                    entityDetails, 
                    stockItems, 
                    appSettings.print, 
                    1, 
                    'blob'
                ) as Blob;

                if (!blob) {
                    throw new Error('PDF generation failed.');
                }

                // Try Web Share API first
                if (navigator.share) {
                    try {
                        const file = new File([blob], filename, { type: 'application/pdf' });
                        
                        if (navigator.canShare && navigator.canShare({ files: [file] })) {
                            await navigator.share({
                                files: [file],
                                title: `Invoice ${viewedInvoice.invoiceNumber}`,
                                text: 'Invoice PDF'
                            });
                            addDebugLog('Web Share API succeeded');
                            return;
                        }
                    } catch (shareError) {
                        addDebugLog(`Web Share failed: ${(shareError as Error).message}`);
                    }
                }

                // Fallback to ShareModal
                addDebugLog('Using ShareModal fallback');
                setPdfBlobForShare(blob);
                setIsShareModalOpen(true);
            }
        } catch (error) {
            addDebugLog(`ERROR: ${(error as Error).message}`);
            console.error('Error preparing for share:', error);
            showToast(`Failed to generate PDF for sharing: ${(error as Error).message}`, 'error');
        }
    };
    
    const handleDownloadRequest = () => {
        setCopiesModalAction('download');
        setIsCopiesModalOpen(true);
    };
    
    const confirmAndDownload = async (copies: number) => {
        if (!viewedInvoice) {
            return showToast('Cannot download. Invoice data is not available.', 'error');
        }
        
        addDebugLog('Download initiated');
        
        try {
            const customer = customers.find(c => c.id === viewedInvoice.customerId);
            const filename = `Invoice-${viewedInvoice.invoiceNumber}.pdf`;

            addDebugLog(`AndroidInterface exists: ${!!window.AndroidInterface}`);
            addDebugLog(`saveBase64File exists: ${!!window.AndroidInterface?.saveBase64File}`);
            addDebugLog(`isAndroidApp(): ${isAndroidApp()}`);

            // Check if running in Android app
            if (isAndroidApp()) {
                addDebugLog('Detected Android - using native download');
                showToast('Generating PDF for Android...', 'success');
                
                addDebugLog('Calling generateInvoicePDF with base64...');
                const base64Data = await generateInvoicePDF(
                    viewedInvoice, 
                    customer, 
                    entityDetails, 
                    stockItems, 
                    appSettings.print, 
                    copies, 
                    'base64'
                ) as string;

                addDebugLog(`Base64 generated, length: ${base64Data?.length || 0}`);

                if (!base64Data) {
                    throw new Error('PDF generation returned empty data.');
                }

                addDebugLog('Calling downloadPDFAndroid...');
                try {
                    downloadPDFAndroid(base64Data, filename);
                    addDebugLog('downloadPDFAndroid called successfully');
                    showToast('Download started! Check your Downloads folder.', 'success');
                } catch (androidError) {
                    addDebugLog(`Android download error: ${(androidError as Error).message}`);
                    throw androidError;
                }
            } else {
                addDebugLog('Browser mode - using blob download');
                // Browser: use blob download
                const pdfBlob = await generateInvoicePDF(
                    viewedInvoice, 
                    customer, 
                    entityDetails, 
                    stockItems, 
                    appSettings.print, 
                    copies, 
                    'blob'
                ) as Blob;

                if (!pdfBlob) {
                    throw new Error('PDF generation returned an empty blob.');
                }

                const url = URL.createObjectURL(pdfBlob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                
                setTimeout(() => {
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                }, 100);
                
                addDebugLog('Browser download completed');
                showToast('Download started!', 'success');
            }

        } catch (error) {
            addDebugLog(`ERROR: ${(error as Error).message}`);
            console.error('Failed to download invoice:', error);
            showToast(`Failed to generate PDF for download: ${(error as Error).message}`, 'error');
        }
    };
    
    const handlePrintRequest = () => {
        setCopiesModalAction('print');
        setIsCopiesModalOpen(true);
    };

    const handleConfirmCopies = (copies: number) => {
        if (copiesModalAction === 'print') {
            confirmAndPrint(copies);
        } else if (copiesModalAction === 'download') {
            confirmAndDownload(copies);
        }
        setIsCopiesModalOpen(false);
        setCopiesModalAction(null);
    };
    
    const confirmAndPrint = async (copies: number) => {
        if (!viewedInvoice) {
            return showToast('Cannot print. Invoice data not available.', 'error');
        }
    
        try {
            const customer = customers.find(c => c.id === viewedInvoice.customerId);
            const pdfDataUri = await generateInvoicePDF(viewedInvoice, customer, entityDetails, stockItems, appSettings.print, copies, 'dataurlstring') as string;
    
            if (!pdfDataUri) {
                throw new Error('PDF generation returned empty data.');
            }
    
            const iframe = document.createElement('iframe');
            iframe.style.display = 'none';
            document.body.appendChild(iframe);
    
            iframe.src = pdfDataUri;
    
            const printPromise = new Promise<void>((resolve, reject) => {
                iframe.onload = () => {
                    try {
                        iframe.contentWindow?.focus();
                        iframe.contentWindow?.print();
                        
                        const newCounts = { ...printCounts };
                        const count = (newCounts[viewedInvoice!.id] || 0) + 1;
                        newCounts[viewedInvoice!.id] = count;
                        setPrintCounts(newCounts);
                        localStorage.setItem('invoicePrintCounts', JSON.stringify(newCounts));
                        
                        resolve();
                    } catch (printError) {
                        reject(printError);
                    } finally {
                        setTimeout(() => {
                           if (document.body.contains(iframe)) {
                                document.body.removeChild(iframe);
                           }
                        }, 1000);
                    }
                };
                iframe.onerror = (err) => {
                    reject(new Error('Failed to load PDF in iframe for printing.'));
                    if (document.body.contains(iframe)) {
                        document.body.removeChild(iframe);
                    }
                };
            });
    
            await printPromise;
    
        } catch (error) {
            console.error('Failed to generate or print invoice:', error);
            showToast(`Failed to generate PDF for printing: ${(error as Error).message}`, 'error');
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
            if (animationFrameId.current) {
                cancelAnimationFrame(animationFrameId.current);
            }
            animationFrameId.current = requestAnimationFrame(() => {
                setDragOffset(deltaY);
            });
        }
    };

    const handleMenuTouchEnd = () => {
        if (touchStartY.current === 0) return;
        if (animationFrameId.current) {
            cancelAnimationFrame(animationFrameId.current);
        }
        const sheetHeight = mobileMenuRef.current?.offsetHeight || 0;
        if (dragOffset > sheetHeight / 4) {
            setMobileMenuOpen(false);
        } else {
            setDragOffset(0);
        }
        touchStartY.current = 0;
    };

    const closeMobileMenu = () => {
        setMobileMenuOpen(false);
        setDragOffset(0);
    };

    const inputStyle = "w-full px-3 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-200 disabled:cursor-not-allowed";
    const title = 'Bill';
    
    const onFocusSelect = (event: React.FocusEvent<HTMLInputElement>) => {
      if (event.target.value === '0') event.target.select();
    };
    
    const isViewOnly = mode === 'view';

    const CopiesModal: React.FC<{
        isOpen: boolean;
        onClose: () => void;
        onConfirm: (copies: number) => void;
        title: string;
        actionLabel: string;
        description: string;
    }> = ({ isOpen, onClose, onConfirm, title, actionLabel, description }) => {
        const [numCopies, setNumCopies] = useState<number | ''>('');

        useEffect(() => {
            if(isOpen) {
                setNumCopies('');
            }
        }, [isOpen]);

        if (!isOpen) return null;

        return (
             <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/20 backdrop-blur-xs" onClick={onClose}>
                <div className="bg-white rounded-xl shadow-xl p-6 md:p-8 w-full max-w-sm" onClick={e => e.stopPropagation()}>
                    <h2 className="text-xl font-bold text-gray-900 mb-4">{title}</h2>
                    <div className="space-y-4">
                         <div>
                            <label htmlFor="num-copies-modal" className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Number of Copies</label>
                            <input
                                id="num-copies-modal"
                                type="number"
                                value={numCopies}
                                onChange={(e) => setNumCopies(e.target.value === '' ? '' : Math.max(1, parseInt(e.target.value) || 1))}
                                className={inputStyle}
                                min="1"
                                autoFocus
                                placeholder="Default: 1"
                            />
                             <p className="text-xs text-gray-500 mt-1">{description}</p>
                        </div>
                         <div className="flex justify-end gap-4 pt-4">
                            <button type="button" onClick={onClose} className="px-5 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
                            <button type="button" onClick={() => onConfirm(Number(numCopies) || 1)} className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">{actionLabel}</button>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="bg-white pt-6 rounded-xl min-h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                    {mode !== 'create' && (
                        <button onClick={() => navigate(-1)} className="text-gray-900 hover:text-blue-600 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                        </button>
                    )}
                    <h1 className="text-2xl font-bold text-gray-900">
                        {mode === 'create' && `New Bill Creation`}
                        {mode === 'view' && `View ${title} #${viewedInvoice?.invoiceNumber}`}
                        {mode === 'edit' && `Modify ${title} #${viewedInvoice?.invoiceNumber}`}
                    </h1>
                </div>
                 {isViewOnly && (<div className="relative md:hidden"><button onClick={() => setMobileMenuOpen(o => !o)} className="p-2 text-gray-600 hover:text-gray-900"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg></button></div>)}
            </div>
            
            <form className="space-y-8 flex-grow flex flex-col" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-4">
                    <div className="md:col-span-2 space-y-4">
                         <h2 className="font-semibold text-gray-700">Ledger Details</h2>
                         <>
                            <CustomDropdown
                                options={customers.map(c => ({ value: c.id, label: c.name }))}
                                value={customerId}
                                onChange={handleCustomerSelect}
                                placeholder="-- Select Existing Ledger --"
                                disabled={isViewOnly}
                                onAddNew={() => setCustomerModalOpen(true)}
                                addNewLabel="Create New Ledger"
                            />
                            <textarea value={customerAddress} onChange={e => setCustomerAddress(e.target.value)} placeholder="Address" rows={2} className={inputStyle} readOnly={!!customerId || isViewOnly} disabled={isViewOnly}></textarea>
                        </>
                    </div>
                    <div className="space-y-4">
                         <h2 className="font-semibold text-gray-700">Invoice Details</h2>
                         <div><input id="invoiceNumber" type="text" value={invoiceNumber} onChange={handleInvoiceNumberChange} required className={`${inputStyle} ${invoiceNumberError ? 'border-red-500 ring-red-500' : ''}`} disabled={isViewOnly}/>{invoiceNumberError && <p className="text-sm text-red-600 mt-1">{invoiceNumberError}</p>}</div>
                         <input type="date" value={date} onChange={e => setDate(e.target.value)} required className={inputStyle} disabled={isViewOnly} />
                         <div className={`transition-all duration-300 ease-in-out overflow-hidden ${totals.totalAmount > 50000 || (isViewOnly && ewayBillNumber) ? 'max-h-24 opacity-100' : 'max-h-0 opacity-0'}`}>
                            <div className={`${totals.totalAmount > 50000 || (isViewOnly && ewayBillNumber) ? 'pt-4 pb-1 px-1' : 'px-1'}`}>
                                <label htmlFor="ewayBillNumber" className="block text-sm font-semibold text-gray-700 mb-1 ml-1">E-Way Bill Number</label>
                                <input
                                    id="ewayBillNumber"
                                    type="text"
                                    value={ewayBillNumber}
                                    onChange={handleEwayBillChange}
                                    placeholder="  XXXX XXXX XXXX"
                                    className={inputStyle}
                                    disabled={isViewOnly}
                                    maxLength={16}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div>
                    {/* DESKTOP HEADERS */}
                     <div className="hidden md:grid grid-cols-[3fr_1.5fr_1.5fr_1fr_1fr_1.5fr_1fr_1fr_1.5fr_auto] gap-x-2 text-xs font-semibold text-gray-500 px-2">
                        <div>Stock Group</div>
                        <div className="text-center">Size</div>
                        <div className="text-center">MRP</div>
                        <div className="text-center">Qty</div>
                        <div className="text-center">Unit</div>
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
                                    <div><label className="text-sm font-medium text-gray-700 block mb-1">Stock Group</label><button type="button" onClick={() => { setCurrentItemIndex(index); setItemSheetOpen(true); }} className={`${inputStyle} text-left`} disabled={isViewOnly}>{item.description ? `${item.description} (${item.size})` : "Select Stock Group"}</button></div>
                                    <div className="grid grid-cols-3 gap-3">
                                        <div><label className="text-sm font-medium text-gray-700 block mb-1">Qty</label><input type="number" value={item.quantity} onFocus={onFocusSelect} onChange={e => handleItemFieldChange(index, 'quantity', e.target.value)} className={`${inputStyle} text-right`} disabled={isViewOnly} /></div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-700 block mb-1">Unit</label>
                                            <CustomDropdown options={units.map(u => ({ value: u.name, label: u.name }))} value={item.unit} onChange={val => handleItemFieldChange(index, 'unit', val)} placeholder="Unit" disabled={isViewOnly} onAddNew={() => setUnitModalOpen(true)} addNewLabel="New Unit" />
                                        </div>
                                        <div><label className="text-sm font-medium text-gray-700 block mb-1">Rate</label><input type="number" value={item.rate} onFocus={onFocusSelect} onChange={e => handleItemFieldChange(index, 'rate', e.target.value)} className={`${inputStyle} text-right`} disabled={isViewOnly} /></div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div><label className="text-sm font-medium text-gray-700 block mb-1">MRP</label><input type="number" value={item.mrp || ''} onFocus={onFocusSelect} className={`${inputStyle} text-right`} disabled={true} /></div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-700 block mb-1">Discount</label>
                                            <div className="flex">
                                                <input type="number" value={item.discount.type === 'percentage' ? item.discount.value : ''} onChange={e => handleDiscountValueChange(index, 'percentage', e.target.value)} placeholder="%" className={`${inputStyle} rounded-r-none text-right`} disabled={isViewOnly} />
                                                <input type="number" value={item.discount.type === 'amount' ? item.discount.value : ''} onChange={e => handleDiscountValueChange(index, 'amount', e.target.value)} placeholder="₹" className={`${inputStyle} rounded-l-none border-l-0 text-right`} disabled={isViewOnly} />
                                            </div>
                                        </div>
                                    </div>
                                    <div><label className="text-sm font-medium text-gray-700 block mb-1">Amount</label><div className="text-right font-semibold text-lg text-gray-800 p-2 h-10 flex items-center justify-end bg-gray-100 border border-gray-300 rounded-lg">₹{lineTotal.toFixed(2)}</div></div>
                                    {!isViewOnly && (<div className="flex justify-end border-t pt-2 mt-2"><button type="button" onClick={() => removeItemRow(index)} className="flex items-center gap-1 text-sm text-red-600 hover:text-red-800 font-semibold p-1"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>Remove Item</button></div>)}
                                </div>
                                {/* DESKTOP VIEW */}
                                <div className="hidden md:grid grid-cols-[3fr_1.5fr_1.5fr_1fr_1fr_1.5fr_1fr_1fr_1.5fr_auto] gap-x-2 items-center py-1 border-b">
                                    <CustomDropdown options={uniqueItemNames} value={selectedName} onChange={val => handleNameChange(index, val)} placeholder="Select Stock Group" disabled={isViewOnly} onAddNew={() => setInventoryModalOpen(true)} />
                                    <div className="min-w-[8rem]">{selectedName && <CustomDropdown options={sizeOptions} value={item.size} onChange={val => handleSizeChange(index, val)} placeholder="Size" disabled={isViewOnly} searchable={false} />}</div>
                                    <div className="min-w-[8rem]">
                                        {item.size && showMrpDropdown && <CustomDropdown options={mrpOptions} value={String(item.mrp)} onChange={val => handleMrpChange(index, item.size, parseFloat(val))} placeholder="MRP" disabled={isViewOnly} searchable={false} />}
                                        {item.size && !showMrpDropdown && <input className={inputStyle} value={item.mrp ? `₹${item.mrp}`: ''} disabled />}
                                    </div>
                                    <input type="number" value={item.quantity} onFocus={onFocusSelect} onChange={e => handleItemFieldChange(index, 'quantity', e.target.value)} placeholder="Qty" className={`${inputStyle} text-right`} disabled={isViewOnly} />
                                    <CustomDropdown options={units.map(u => ({ value: u.name, label: u.name }))} value={item.unit} onChange={val => handleItemFieldChange(index, 'unit', val)} placeholder="Unit" disabled={isViewOnly} onAddNew={() => setUnitModalOpen(true)} addNewLabel="New Unit" />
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
                
                <div className="pt-4 border-t px-4 md:px-0">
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
                        <div className="mt-4 pb-4 md:pb-0 md:mt-4 md:flex md:justify-end">
                            <button type="submit" className="w-full md:w-auto px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">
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
                        <button onClick={handleDownloadRequest} className="px-4 py-3.5 text-sm font-semibold text-gray-700 bg-white border rounded-lg shadow-sm hover:bg-gray-50">Download</button>
                        <button onClick={handlePrintRequest} className="px-4 py-3.5 text-sm font-semibold text-gray-700 bg-white border rounded-lg shadow-sm hover:bg-gray-50">Print</button>
                        <button onClick={handleCancel} className="px-4 py-3.5 text-sm font-semibold text-gray-700 bg-white border rounded-lg shadow-sm hover:bg-gray-50">Cancel</button>
                    </div>
                    <button onClick={handleNext} disabled={currentIndex >= invoices.length - 1} className="px-4 py-3.5 text-sm font-semibold text-gray-700 bg-white border rounded-lg shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">Next</button>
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
                               <button onClick={() => { handleDownloadRequest(); closeMobileMenu(); }} className="p-3 bg-gray-100 rounded-lg font-semibold text-gray-800 flex flex-col items-center gap-1">Download</button>
                               <button onClick={() => { handlePrintRequest(); closeMobileMenu(); }} className="p-3 bg-gray-100 rounded-lg font-semibold text-gray-800 flex flex-col items-center gap-1">Print</button>
                               <button onClick={() => { handlePrevious(); closeMobileMenu(); }} disabled={currentIndex <= 0} className="p-3 bg-gray-100 rounded-lg font-semibold text-gray-800 disabled:opacity-50 flex flex-col items-center gap-1">Previous</button>
                               <button onClick={() => { handleNext(); closeMobileMenu(); }} disabled={currentIndex >= invoices.length - 1} className="p-3 bg-gray-100 rounded-lg font-semibold text-gray-800 disabled:opacity-50 flex flex-col items-center gap-1">Next</button>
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
                showPurchaseRate={false}
            />
            <InventoryFormModal 
                isOpen={isInventoryModalOpen}
                onClose={() => setInventoryModalOpen(false)}
                isFullScreen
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
                title="Delete Invoice"
                message={`Are you sure you want to delete Invoice #${viewedInvoice?.invoiceNumber}? This action will restore stock quantities and cannot be undone.`}
            />
            <CopiesModal
                isOpen={isCopiesModalOpen}
                onClose={() => setIsCopiesModalOpen(false)}
                onConfirm={handleConfirmCopies}
                title={copiesModalAction === 'print' ? "Print Options" : "Download Options"}
                actionLabel={copiesModalAction === 'print' ? "Print" : "Download"}
                description="E.g., 1=Original, 2=Original+Duplicate, 3=...Triplicate."
            />
            <ShareModal
                isOpen={isShareModalOpen}
                onClose={() => setIsShareModalOpen(false)}
                invoice={viewedInvoice}
                pdfBlob={pdfBlobForShare}
            />

            {/* Debug Panel - Shows in Android and also in browser if holding Shift */}
            {(isAndroidApp() || showDebug) && (
                <>
                    <button
                        onClick={() => setShowDebug(!showDebug)}
                        onDoubleClick={() => setShowDebug(!showDebug)}
                        className="fixed bottom-4 right-4 z-50 bg-red-500 text-white p-3 rounded-full shadow-lg hover:bg-red-600 transition-colors"
                        style={{ fontSize: '12px' }}
                    >
                        🐛 Debug
                    </button>
                    
                    {showDebug && (
                        <div className="fixed bottom-16 right-4 z-50 bg-black text-green-400 p-4 rounded-lg shadow-xl max-w-sm max-h-96 overflow-auto text-xs font-mono">
                            <div className="flex justify-between items-center mb-2 border-b border-gray-700 pb-2">
                                <span className="font-bold text-white">Debug Console</span>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={() => setDebugLog([])}
                                        className="text-yellow-400 hover:text-yellow-300 px-2 py-1 bg-gray-800 rounded"
                                    >
                                        Clear
                                    </button>
                                    <button 
                                        onClick={() => setShowDebug(false)}
                                        className="text-red-400 hover:text-red-300 px-2 py-1 bg-gray-800 rounded"
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>

                            {/* System Info */}
                            <div className="mb-3 pb-3 border-b border-gray-700 space-y-1">
                                <div className="text-white font-semibold mb-1">System Status:</div>
                                <div className="flex items-center gap-2">
                                    <span className={window.AndroidInterface ? 'text-green-400' : 'text-red-400'}>
                                        {window.AndroidInterface ? '✅' : '❌'}
                                    </span>
                                    <span>AndroidInterface</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={window.AndroidInterface?.saveBase64File ? 'text-green-400' : 'text-red-400'}>
                                        {window.AndroidInterface?.saveBase64File ? '✅' : '❌'}
                                    </span>
                                    <span>saveBase64File</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={window.AndroidInterface?.shareBase64File ? 'text-green-400' : 'text-red-400'}>
                                        {window.AndroidInterface?.shareBase64File ? '✅' : '❌'}
                                    </span>
                                    <span>shareBase64File</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={isAndroidApp() ? 'text-green-400' : 'text-yellow-400'}>
                                        {isAndroidApp() ? '📱' : '🌐'}
                                    </span>
                                    <span>{isAndroidApp() ? 'Android App Mode' : 'Browser Mode'}</span>
                                </div>
                            </div>

                            {/* Log Messages */}
                            <div className="space-y-1">
                                <div className="text-white font-semibold mb-1">Logs:</div>
                                {debugLog.length === 0 ? (
                                    <div className="text-gray-500 italic">No logs yet. Try downloading or sharing.</div>
                                ) : (
                                    debugLog.map((log, idx) => (
                                        <div 
                                            key={idx} 
                                            className={`border-b border-gray-800 pb-1 ${
                                                log.includes('ERROR') ? 'text-red-400' : 
                                                log.includes('success') ? 'text-green-400' : 
                                                'text-green-300'
                                            }`}
                                        >
                                            {log}
                                        </div>
                                    ))
                                )}
                            </div>

                            {/* Test Buttons */}
                            <div className="mt-3 pt-3 border-t border-gray-700 space-y-2">
                                <div className="text-white font-semibold mb-1">Quick Tests:</div>
                                <button
                                    onClick={() => {
                                        addDebugLog('Test: Checking AndroidInterface...');
                                        addDebugLog(`Result: ${!!window.AndroidInterface}`);
                                    }}
                                    className="w-full px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs"
                                >
                                    Test Interface Check
                                </button>
                                <button
                                    onClick={() => {
                                        addDebugLog('Test: Calling isAndroidApp()...');
                                        addDebugLog(`Result: ${isAndroidApp()}`);
                                    }}
                                    className="w-full px-2 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded text-xs"
                                >
                                    Test isAndroidApp()
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default InvoiceForm;
