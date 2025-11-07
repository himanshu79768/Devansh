import React, { useState, useEffect, useCallback } from 'react';
import { InvoiceType, InvoiceItem } from '../../types';
import { useAppContext } from '../../context/AppContext';
import { fetchGstDetails, validateGstinFormat } from '../../services/gstService';
import { generateInvoicePDF } from './InvoicePDF';
import { numberToWords } from '../../services/numberToWords';

interface InvoiceFormProps {
  invoiceType: InvoiceType;
}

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
    const [items, setItems] = useState<InvoiceItem[]>([{ stockItemId: '', description: '', quantity: 1, rate: 0, gstPercentage: 18 }]);
    const [totals, setTotals] = useState({ subTotal: 0, cgst: 0, sgst: 0, totalAmount: 0 });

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
            // Reset if "Select Customer" is chosen
            setCustomerId('');
            setCustomerName(invoiceType === 'cash' ? 'Cash' : '');
            setCustomerGstin('');
            setCustomerAddress('');
        }
    };
    
    const calculateTotals = useCallback(() => {
        const subTotal = items.reduce((acc, item) => acc + item.quantity * item.rate, 0);
        const gst = items.reduce((acc, item) => acc + (item.quantity * item.rate * item.gstPercentage / 100), 0);
        const cgst = gst / 2;
        const sgst = gst / 2;
        const totalAmount = subTotal + gst;
        setTotals({ subTotal, cgst, sgst, totalAmount });
    }, [items]);

    useEffect(() => {
        calculateTotals();
    }, [items, calculateTotals]);
    
    const handleItemChange = (index: number, field: keyof InvoiceItem, value: any) => {
        const newItems = [...items];
        const currentItem = newItems[index];
        (currentItem[field] as any) = value;

        if (field === 'stockItemId' && value) {
            const stockItem = stockItems.find(si => si.id === value);
            if(stockItem) {
                currentItem.description = `${stockItem.name} ${stockItem.size}`;
                currentItem.rate = stockItem.rateA;
                currentItem.gstPercentage = stockItem.gstPercentage;
            }
        }
        setItems(newItems);
    };

    const addItemRow = () => setItems([...items, { stockItemId: '', description: '', quantity: 1, rate: 0, gstPercentage: 18 }]);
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


        if (saveNewCustomer && customerName && !customers.some(c => c.gstin === customerGstin)) {
            await addCustomer({
                name: customerName,
                gstin: customerGstin,
                address: customerAddress,
                stateCode: customerGstin.substring(0, 2),
                openingBalance: 0
            });
        }
        
        const invoiceData = {
            invoiceNumber,
            date,
            type: invoiceType,
            customerId,
            customerName,
            customerGstin,
            customerAddress,
            items,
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

    const inputStyle = "w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";
    const title = invoiceType === 'cash' ? 'Cash Bill' : 'Credit Bill';

    return (
        <div className="bg-white p-6 rounded-xl border border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">New {title}</h1>
            <form className="space-y-8">
                {/* Header */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-b border-gray-200 pb-6">
                    <div className="md:col-span-2 space-y-4">
                         <h2 className="font-semibold text-gray-700">Buyer Details</h2>
                         
                         {invoiceType === 'credit' && (
                            <select onChange={e => handleCustomerSelect(e.target.value)} className={inputStyle}>
                                <option value="">-- Select Existing Customer --</option>
                                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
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
                <div className="overflow-x-auto">
                    <div className="grid grid-cols-12 gap-4 text-sm font-semibold text-gray-500 p-2 bg-gray-50 rounded-lg">
                        <div className="col-span-12 md:col-span-5">Item</div>
                        <div className="col-span-3 md:col-span-2 text-right">Qty</div>
                        <div className="col-span-4 md:col-span-2 text-right">Rate</div>
                        <div className="col-span-4 md:col-span-2 text-right">Amount</div>
                        <div className="col-span-1"></div>
                    </div>
                    {items.map((item, index) => (
                        <div key={index} className="grid grid-cols-12 gap-2 p-2 border-b items-center">
                            <select value={item.stockItemId} onChange={e => handleItemChange(index, 'stockItemId', e.target.value)} className={`${inputStyle} col-span-12 md:col-span-5`}>
                                <option value="">Select Item</option>
                                {stockItems.map(si => <option key={si.id} value={si.id}>{si.name} - {si.size}</option>)}
                            </select>
                            <input type="number" value={item.quantity} onChange={e => handleItemChange(index, 'quantity', parseFloat(e.target.value) || 0)} className={`${inputStyle} col-span-3 md:col-span-2 text-right`} />
                            <input type="number" value={item.rate} onChange={e => handleItemChange(index, 'rate', parseFloat(e.target.value) || 0)} className={`${inputStyle} col-span-4 md:col-span-2 text-right`} />
                            <div className="col-span-4 md:col-span-2 text-right font-medium text-gray-800 pr-2">₹{(item.quantity * item.rate).toFixed(2)}</div>
                            <button type="button" onClick={() => removeItemRow(index)} className="text-gray-400 hover:text-red-500 transition-colors col-span-1 text-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    ))}
                     <button type="button" onClick={addItemRow} className="mt-2 px-4 py-2 text-sm font-semibold text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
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
                            ({numberToWords(totals.totalAmount)} Only)
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end items-center gap-4 pt-6 border-t border-gray-200">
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