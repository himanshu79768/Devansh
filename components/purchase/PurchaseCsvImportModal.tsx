import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import { PurchaseInvoice } from '../../types';

const UploadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
);

interface PurchaseCsvImportModalProps {
    isOpen: boolean;
    onClose: () => void;
}

type ParsedPurchaseInvoice = Omit<PurchaseInvoice, 'id'>;

const PurchaseCsvImportModal: React.FC<PurchaseCsvImportModalProps> = ({ isOpen, onClose }) => {
    const { addMultiplePurchaseInvoices, showToast, customers, stockItems, purchaseInvoices, isPurchaseEntryNumberTaken, entityDetails } = useAppContext();
    const [csvFile, setCsvFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [view, setView] = useState<'upload' | 'preview'>('upload');
    const [parsedData, setParsedData] = useState<ParsedPurchaseInvoice[]>([]);
    const [isAnimatingOut, setIsAnimatingOut] = useState(false);

    const resetState = useCallback(() => {
        setCsvFile(null);
        setIsLoading(false);
        setIsDragging(false);
        setView('upload');
        setParsedData([]);
    }, []);

    const handleClose = useCallback(() => {
        setIsAnimatingOut(true);
        setTimeout(() => {
            onClose();
            setIsAnimatingOut(false);
            setTimeout(resetState, 100);
        }, 300);
    }, [onClose, resetState]);
    
    const handleBack = () => {
        if (view === 'preview') {
            setView('upload');
        } else {
            handleClose();
        }
    };

    useEffect(() => {
        if (isOpen) setIsAnimatingOut(false);
    }, [isOpen]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) setCsvFile(e.target.files[0]);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files?.[0]) setCsvFile(e.dataTransfer.files[0]);
    };

    const handleDownloadTemplate = () => {
        const header = 'entryNumber,invoiceNumber,date,billDate,supplierName,itemName,itemSize,itemMrp,quantity,purchasePrice,discountPercentage\n';
        const blob = new Blob([header], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'purchase_import_template.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handlePreview = () => {
        if (!csvFile) return showToast('Please select a file.', 'error');
        setIsLoading(true);

        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const text = e.target?.result as string;
                const lines = text.split(/\r\n|\n/).filter(line => line.trim() !== '');
                if (lines.length < 2) throw new Error('CSV file is empty or has no data rows.');

                const header = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/\s+/g, ''));
                const expectedHeader = ['entrynumber', 'invoicenumber', 'date', 'billdate', 'suppliername', 'itemname', 'itemsize', 'itemmrp', 'quantity', 'purchaseprice', 'discountpercentage'];
                
                if (JSON.stringify(header) !== JSON.stringify(expectedHeader)) {
                    throw new Error('CSV headers do not match the required format or order.');
                }

                const purchasesMap = new Map<string, ParsedPurchaseInvoice>();
                const existingEntryNumbers = new Set(purchaseInvoices.map(p => p.entryNumber));

                for (let i = 1; i < lines.length; i++) {
                    const values = lines[i].split(',').map(v => v.trim());
                    if (values.length !== expectedHeader.length) throw new Error(`Row ${i + 1}: Incorrect number of columns.`);

                    const [entryNo, invNo, date, billDate, supplierName, itemName, itemSize, mrpStr, qtyStr, priceStr, discPercentStr] = values;
                    
                    if (existingEntryNumbers.has(entryNo) && !purchasesMap.has(entryNo)) throw new Error(`Row ${i+1}: Entry number "${entryNo}" is already in use.`);
                    
                    const supplier = customers.find(c => c.name.toLowerCase() === supplierName.toLowerCase());
                    if (!supplier) throw new Error(`Row ${i+1}: Supplier ledger "${supplierName}" not found.`);

                    const mrp = parseFloat(mrpStr);
                    const stockItem = stockItems.find(si => si.name === itemName && si.size === itemSize && si.mrp === mrp);
                    if (!stockItem) throw new Error(`Row ${i+1}: Stock item "${itemName} (${itemSize} @ ${mrp})" not found.`);

                    const quantity = parseFloat(qtyStr);
                    const purchasePrice = parseFloat(priceStr);
                    const discountPercentage = parseFloat(discPercentStr) || 0;

                    if (isNaN(quantity) || isNaN(purchasePrice) || quantity <= 0) throw new Error(`Row ${i+1}: Invalid quantity or purchase price.`);

                    if (!purchasesMap.has(entryNo)) {
                        purchasesMap.set(entryNo, {
                            entryNumber: entryNo, invoiceNumber: invNo, date, billDate: billDate || date,
                            customerId: supplier.id, customerName: supplier.name,
                            customerGstin: supplier.gstin, customerAddress: supplier.address,
                            customerState: supplier.state, items: [],
                            subTotal: 0, totalDiscount: 0, cgst: 0, sgst: 0, igst: 0, roundingOff: 0, totalAmount: 0
                        });
                    }
                    
                    const purchase = purchasesMap.get(entryNo)!;
                    purchase.items.push({
                        stockItemId: stockItem.id, description: itemName, size: itemSize, unit: stockItem.unit,
                        quantity, purchasePrice, gstPercentage: stockItem.gstPercentage, mrp,
                        discount: { value: discountPercentage, type: 'percentage' }
                    });
                }
                
                const finalPurchases: ParsedPurchaseInvoice[] = [];
                for (const purchase of purchasesMap.values()) {
                    const isInterState = purchase.customerState && purchase.customerState !== entityDetails.state;
                    let subTotal = 0, totalDiscount = 0, totalTax = 0;

                    purchase.items.forEach(item => {
                        const gross = item.quantity * item.purchasePrice;
                        const discount = gross * (item.discount.value / 100);
                        const taxable = gross - discount;
                        subTotal += gross;
                        totalDiscount += discount;
                        totalTax += taxable * (item.gstPercentage / 100);
                    });

                    const unroundedTotal = subTotal - totalDiscount + totalTax;
                    const totalAmount = Math.round(unroundedTotal);
                    
                    purchase.subTotal = subTotal;
                    purchase.totalDiscount = totalDiscount;
                    purchase.totalAmount = totalAmount;
                    purchase.roundingOff = totalAmount - unroundedTotal;
                    purchase.igst = isInterState ? totalTax : 0;
                    purchase.cgst = !isInterState ? totalTax / 2 : 0;
                    purchase.sgst = !isInterState ? totalTax / 2 : 0;
                    finalPurchases.push(purchase);
                }

                setParsedData(finalPurchases);
                setView('preview');
            } catch (error) {
                showToast((error as Error).message, 'error');
            } finally {
                setIsLoading(false);
            }
        };
        reader.onerror = () => {
            showToast('Failed to read the file.', 'error');
            setIsLoading(false);
        };
        reader.readAsText(csvFile);
    };
    
    const handleConfirmAndInsert = async () => {
        if (parsedData.length === 0) return showToast('No data to import.', 'error');
        setIsLoading(true);
        try {
            await addMultiplePurchaseInvoices(parsedData);
            handleClose();
            setTimeout(() => {
                showToast(`${parsedData.length} purchases imported successfully!`, 'success');
            }, 350);
        } catch (error) {
            showToast('An error occurred during final import.', 'error');
            setIsLoading(false);
        }
    };

    if (!isOpen && !isAnimatingOut) return null;
    
    const animationClass = (isOpen && !isAnimatingOut) ? 'translate-y-0' : 'translate-y-full';

    const FileIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
    );
    const DownloadIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-10l-4 4m0 0l-4-4m4 4V3" />
        </svg>
    );
    return (
        <div className={`fixed inset-0 z-60 bg-white flex flex-col transition-transform duration-300 ease-in-out ${animationClass}`}>
            <header className="flex-shrink-0 flex items-center justify-between p-4 bg-white border-b">
                <button type="button" onClick={handleBack} className="p-2 text-gray-600 hover:text-gray-900">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <h2 className="text-xl font-bold text-gray-900">
                    {view === 'upload' ? 'Import Purchases' : `Confirm Import (${parsedData.length} Purchases)`}
                </h2>
                <div className="w-10"></div>
            </header>

            {view === 'upload' ? (
                 <>
                    <div className="flex-grow overflow-y-auto p-6 space-y-6">
                        <div>
                            <label htmlFor="csv-upload-purchase" className="w-full">
                                <div
                                    onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
                                    className={`flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'}`}
                                >
                                    <UploadIcon className="h-12 w-12 text-gray-400 mb-3" />
                                    <p className="font-semibold text-gray-700">{csvFile ? `Selected: ${csvFile.name}` : 'Drag & drop your CSV file here'}</p>
                                    <p className="text-sm text-gray-500">or click to browse</p>
                                </div>
                            </label>
                            <input type="file" id="csv-upload-purchase" accept=".csv" className="hidden" onChange={handleFileChange} />
                        </div>
                        <div>
                             <div className="bg-gray-100 p-3 rounded-lg flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <FileIcon />
                                    <span className="font-semibold text-gray-800 text-sm">purchase_import_template.csv</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleDownloadTemplate}
                                    className="flex items-center gap-2 p-2 sm:px-3 sm:py-1.5 bg-white border border-gray-300 text-gray-800 font-semibold rounded-md hover:bg-gray-200 transition-colors text-xs"
                                >
                                    <DownloadIcon />
                                    <span className="hidden sm:inline">Download</span>
                                </button>
                            </div>
                            <h3 className="font-bold text-lg text-gray-800 mb-2">Instructions</h3>
                            <ol className="list-decimal list-inside space-y-4 text-sm text-gray-700">
                                <li><span className="font-semibold">Download:</span> Click the button above to get the template file.</li>
                                <li><span className="font-semibold">Headers:</span> Open the file. It has pre-filled headers. <strong className="font-semibold text-red-600">Do not change them.</strong></li>
                                <li><span className="font-semibold">Fill Data:</span> Add your purchase details. Use <strong className="font-mono text-blue-600 bg-blue-50 px-1 rounded">YYYY-MM-DD</strong> for all dates (`date`, `billDate`). Items with the same `entryNumber` will be grouped.</li>
                                <li><span className="font-semibold">Upload:</span> Save the file as a CSV and upload it.</li>
                            </ol>
                            <div className="mt-4">
                                <p className="text-xs text-gray-500 font-semibold mb-1">Required Header Format:</p>
                                <div className="bg-gray-100 p-3 rounded-md text-xs font-mono text-gray-800 overflow-x-auto">
                                    entryNumber,invoiceNumber,date,billDate,supplierName,itemName,itemSize,itemMrp,quantity,purchasePrice,discountPercentage
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex-shrink-0 flex justify-end gap-4 p-4 border-t bg-white">
                        <button onClick={handleClose} className="px-5 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
                        <button onClick={handlePreview} disabled={!csvFile || isLoading} className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-300">
                            {isLoading ? 'Parsing...' : 'Preview & Import'}
                        </button>
                    </div>
                </>
            ) : (
                <>
                    <div className="flex-grow overflow-y-auto p-6">
                        <p className="text-sm text-gray-600 mb-4">Review the parsed purchases before inserting them.</p>
                        <div className="overflow-y-auto border rounded-lg bg-gray-50">
                            <table className="min-w-full text-sm">
                                <thead className="bg-gray-100 sticky top-0">
                                    <tr>
                                        <th className="py-2 px-3 text-left font-semibold text-gray-600">Entry #</th>
                                        <th className="py-2 px-3 text-left font-semibold text-gray-600">Date</th>
                                        <th className="py-2 px-3 text-left font-semibold text-gray-600">Supplier</th>
                                        <th className="py-2 px-3 text-right font-semibold text-gray-600">Items</th>
                                        <th className="py-2 px-3 text-right font-semibold text-gray-600">Total Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {parsedData.map((purchase, index) => (
                                        <tr key={index}>
                                            <td className="py-2 px-3 font-medium text-gray-800">{purchase.entryNumber}</td>
                                            <td className="py-2 px-3 text-gray-600">{purchase.date}</td>
                                            <td className="py-2 px-3 font-medium text-gray-800">{purchase.customerName}</td>
                                            <td className="py-2 px-3 text-right text-gray-800">{purchase.items.length}</td>
                                            <td className="py-2 px-3 text-right font-bold text-gray-900">{purchase.totalAmount.toLocaleString('en-IN', {style: 'currency', currency: 'INR'})}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div className="flex-shrink-0 flex justify-between items-center gap-4 p-4 border-t bg-white">
                        <button onClick={() => setView('upload')} className="px-5 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300">Back</button>
                        <button onClick={handleConfirmAndInsert} disabled={isLoading} className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-blue-300">
                            {isLoading ? 'Inserting...' : `Insert ${parsedData.length} Purchases`}
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};

export default PurchaseCsvImportModal;