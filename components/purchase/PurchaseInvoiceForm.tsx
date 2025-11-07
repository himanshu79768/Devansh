import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';

interface LineItem {
  stockItemId: string;
  description: string;
  quantity: number;
  purchasePrice: number;
  gstPercentage: number;
}

const PurchaseInvoiceForm: React.FC = () => {
    const { suppliers, stockItems, addPurchaseInvoice } = useAppContext();
    const [supplierId, setSupplierId] = useState('');
    const [invoiceNumber, setInvoiceNumber] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [items, setItems] = useState<LineItem[]>([{ stockItemId: '', description: '', quantity: 1, purchasePrice: 0, gstPercentage: 18 }]);

    const handleItemChange = (index: number, field: keyof LineItem, value: any) => {
        const newItems = [...items];
        const currentItem = newItems[index];
        (currentItem[field] as any) = value;

        if (field === 'stockItemId' && value) {
            const stockItem = stockItems.find(si => si.id === value);
            if(stockItem) {
                currentItem.description = `${stockItem.name} ${stockItem.size}`;
                currentItem.purchasePrice = stockItem.rateA; // Default to Rate A for purchase price
                currentItem.gstPercentage = stockItem.gstPercentage;
            }
        }
        
        setItems(newItems);
    };

    const addItem = () => {
        setItems([...items, { stockItemId: '', description: '', quantity: 1, purchasePrice: 0, gstPercentage: 18 }]);
    };
    
    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const totalAmount = items.reduce((acc, item) => acc + item.quantity * item.purchasePrice * (1 + item.gstPercentage / 100), 0);
        await addPurchaseInvoice({
            supplierId,
            invoiceNumber,
            date,
            items,
            totalAmount
        });
        // Reset form
        setSupplierId('');
        setInvoiceNumber('');
        setDate(new Date().toISOString().split('T')[0]);
        setItems([{ stockItemId: '', description: '', quantity: 1, purchasePrice: 0, gstPercentage: 18 }]);
        alert('Purchase invoice saved and stock updated!');
    };
    
    const inputStyle = "w-full px-3 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";


    return (
        <div className="bg-white pt-6 px-6 rounded-xl min-h-full">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">New Purchase Invoice</h1>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <select value={supplierId} onChange={e => setSupplierId(e.target.value)} required className={inputStyle}>
                        <option value="">Select Supplier</option>
                        {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    <input type="text" value={invoiceNumber} onChange={e => setInvoiceNumber(e.target.value)} placeholder="Invoice Number" required className={inputStyle} />
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} required className={inputStyle} />
                </div>

                <div className="space-y-2">
                    <h2 className="text-lg font-semibold text-gray-800">Items</h2>
                    {items.map((item, index) => (
                        <div key={index} className="grid grid-cols-12 gap-2 p-2 border-b items-center">
                            <select value={item.stockItemId} onChange={e => handleItemChange(index, 'stockItemId', e.target.value)} className={`${inputStyle} col-span-12 md:col-span-6`}>
                                <option value="">Select Item</option>
                                {stockItems.map(si => <option key={si.id} value={si.id}>{si.name} - {si.size}</option>)}
                            </select>
                            <input type="number" value={item.quantity} onChange={e => handleItemChange(index, 'quantity', parseInt(e.target.value))} placeholder="Qty" className={`${inputStyle} col-span-4 md:col-span-2`} />
                            <input type="number" value={item.purchasePrice} onChange={e => handleItemChange(index, 'purchasePrice', parseFloat(e.target.value))} placeholder="Price" className={`${inputStyle} col-span-6 md:col-span-3`} />
                            <button type="button" onClick={() => removeItem(index)} className="text-gray-400 hover:text-red-500 transition-colors col-span-2 md:col-span-1 text-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    ))}
                    <button type="button" onClick={addItem} className="mt-2 px-4 py-2 text-sm font-semibold text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">Add Item</button>
                </div>
                
                <div className="flex justify-end pt-2">
                    <button type="submit" className="px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">Save Purchase</button>
                </div>
            </form>
        </div>
    );
};

export default PurchaseInvoiceForm;