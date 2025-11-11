import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import InventoryTable from './InventoryTable';
import { useAppContext } from '../../context/AppContext';
import InventoryFormModal from './InventoryFormModal';
import { StockItem } from '../../types';
import ItemActionModal from './ItemActionModal';
import StockGroupFormModal from './StockGroupFormModal';
import ConfirmDeleteModal from '../shared/ConfirmDeleteModal';

const CsvIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);

const AddIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
    </svg>
);

const UploadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
);

// --- CSV Import Modal Component ---
const CsvImportModal: React.FC<{ isOpen: boolean; onClose: () => void; }> = ({ isOpen, onClose }) => {
    const { addMultipleStockItems, showToast } = useAppContext();
    const [csvFile, setCsvFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [view, setView] = useState<'upload' | 'preview'>('upload');
    const [parsedData, setParsedData] = useState<Omit<StockItem, 'id'>[]>([]);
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
        }, 300); // Corresponds to animation duration
    }, [onClose, resetState]);
    
    const handleBack = () => {
        if (view === 'preview') {
            setView('upload');
        } else {
            handleClose();
        }
    };

    useEffect(() => {
        if (isOpen) {
            setIsAnimatingOut(false);
        }
    }, [isOpen]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setCsvFile(e.target.files[0]);
        }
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
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setCsvFile(e.dataTransfer.files[0]);
        }
    };
    
    const handleDownloadTemplate = () => {
        const header = 'name,stockCategory,unit,size,mrp,rateA,rateB,rateC,hsnCode,gstPercentage,quantity,purchaseRate\n';
        const blob = new Blob([header], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'stock_import_template.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handlePreview = () => {
        if (!csvFile) {
            showToast('Please select a file to import.', 'error');
            return;
        }

        setIsLoading(true);

        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const text = e.target?.result as string;
                const lines = text.split(/\r\n|\n/).filter(line => line.trim() !== '');

                if (lines.length < 2) {
                    throw new Error('CSV file is empty or has no data rows.');
                }

                const header = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/\s+/g, ''));
                const expectedHeader = ['name', 'stockcategory', 'unit', 'size', 'mrp', 'ratea', 'rateb', 'ratec', 'hsncode', 'gstpercentage', 'quantity', 'purchaserate'];
                
                if (JSON.stringify(header) !== JSON.stringify(expectedHeader)) {
                    throw new Error('CSV headers do not match the required format or order. Please check the instructions.');
                }

                const newItems: Omit<StockItem, 'id'>[] = [];
                for (let i = 1; i < lines.length; i++) {
                    const values = lines[i].split(',');
                    if (values.length !== expectedHeader.length) {
                        throw new Error(`Error on row ${i + 1}: Incorrect number of columns. Expected ${expectedHeader.length}, found ${values.length}.`);
                    }
                    
                    const [name, stockCategory, unit, size, mrp, rateA, rateB, rateC, hsnCode, gstPercentage, quantity, purchaseRate] = values.map(v => v.trim());

                    if (!name || !size || !unit) {
                        throw new Error(`Error on row ${i + 1}: 'name', 'size', and 'unit' are required fields.`);
                    }

                    const item: Omit<StockItem, 'id'> = {
                        name,
                        stockCategory,
                        unit,
                        size,
                        mrp: parseFloat(mrp),
                        rateA: parseFloat(rateA),
                        rateB: parseFloat(rateB) || 0,
                        rateC: parseFloat(rateC) || 0,
                        hsnCode: hsnCode || '',
                        gstPercentage: parseFloat(gstPercentage),
                        quantity: parseInt(quantity, 10),
                        purchaseRate: parseFloat(purchaseRate) || 0,
                        volumeDiscount: 0,
                        purchaseDiscount: 0,
                    };

                    if (isNaN(item.mrp) || isNaN(item.rateA) || isNaN(item.gstPercentage) || isNaN(item.quantity)) {
                         throw new Error(`Error on row ${i + 1}: One or more required numeric fields (mrp, rateA, gstPercentage, quantity) are invalid.`);
                    }

                    newItems.push(item);
                }
                setParsedData(newItems);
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
        if (parsedData.length === 0) {
            showToast('No data to import.', 'error');
            return;
        }
        setIsLoading(true);
        try {
            await addMultipleStockItems(parsedData);
            handleClose();
            // Show toast after modal is closed to ensure it's visible
            setTimeout(() => {
                showToast(`${parsedData.length} items imported successfully!`, 'success');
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
        <div className={`fixed inset-0 z-50 bg-white flex flex-col transition-transform duration-300 ease-in-out ${animationClass}`}>
             <header className="flex-shrink-0 flex items-center justify-between p-4 bg-white border-b">
                <button type="button" onClick={handleBack} className="p-2 text-gray-600 hover:text-gray-900">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <h2 className="text-xl font-bold text-gray-900">
                    {view === 'upload' ? 'Import Stock Items' : `Confirm Import (${parsedData.length} Items)`}
                </h2>
                <div className="w-10"></div>
            </header>
            
            {view === 'upload' ? (
                <>
                    <div className="flex-grow overflow-y-auto p-6 space-y-6">
                        <div>
                            <label htmlFor="csv-upload" className="w-full">
                                <div
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onDrop={handleDrop}
                                    className={`flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'}`}
                                >
                                    <UploadIcon className="h-12 w-12 text-gray-400 mb-3" />
                                    <p className="font-semibold text-gray-700">
                                        {csvFile ? `Selected: ${csvFile.name}` : 'Drag & drop your CSV file here'}
                                    </p>
                                    <p className="text-sm text-gray-500">or click to browse</p>
                                </div>
                            </label>
                            <input type="file" id="csv-upload" accept=".csv" className="hidden" onChange={handleFileChange} />
                        </div>
                        <div>
                            <div className="bg-gray-100 p-3 rounded-lg flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <FileIcon />
                                    <span className="font-semibold text-gray-800 text-sm">stock_import_template.csv</span>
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
                                <li><span className="font-semibold">Fill Data:</span> Add your stock item details under the correct columns. Each row is a new item variant.</li>
                                <li><span className="font-semibold">Upload:</span> Save the file as a CSV and upload it using the drag & drop area.</li>
                            </ol>
                            <div className="mt-4">
                                <p className="text-xs text-gray-500 font-semibold mb-1">Required Header Format:</p>
                                <div className="bg-gray-100 p-3 rounded-md text-xs font-mono text-gray-800 overflow-x-auto">
                                    name,stockCategory,unit,size,mrp,rateA,rateB,rateC,hsnCode,gstPercentage,quantity,purchaseRate
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex-shrink-0 flex justify-end gap-4 p-4 border-t bg-white">
                        <button onClick={handleClose} className="px-5 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
                        <button onClick={handlePreview} disabled={!csvFile || isLoading} className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-300 disabled:cursor-not-allowed">
                            {isLoading ? 'Parsing...' : 'Preview & Import'}
                        </button>
                    </div>
                </>
            ) : (
                 <>
                    <div className="flex-grow overflow-y-auto p-6">
                        <p className="text-sm text-gray-600 mb-4">Please review the parsed data below before inserting it into your inventory.</p>
                        <div className="overflow-y-auto border rounded-lg bg-gray-50">
                            <table className="min-w-full text-sm">
                                <thead className="bg-gray-100 sticky top-0">
                                    <tr>
                                        <th className="py-2 px-3 text-left font-semibold text-gray-600">Name</th>
                                        <th className="py-2 px-3 text-left font-semibold text-gray-600">Size</th>
                                        <th className="py-2 px-3 text-right font-semibold text-gray-600">Qty</th>
                                        <th className="py-2 px-3 text-right font-semibold text-gray-600">MRP</th>
                                        <th className="py-2 px-3 text-right font-semibold text-gray-600">Rate A</th>
                                        <th className="py-2 px-3 text-right font-semibold text-gray-600">GST%</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {parsedData.map((item, index) => (
                                        <tr key={index}>
                                            <td className="py-2 px-3 font-medium text-gray-800">{item.name}</td>
                                            <td className="py-2 px-3 text-gray-600">{item.size}</td>
                                            <td className="py-2 px-3 text-right text-gray-800">{item.quantity}</td>
                                            <td className="py-2 px-3 text-right text-gray-800">{item.mrp.toFixed(2)}</td>
                                            <td className="py-2 px-3 text-right text-gray-800">{item.rateA.toFixed(2)}</td>
                                            <td className="py-2 px-3 text-right text-gray-800">{item.gstPercentage}%</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div className="flex-shrink-0 flex justify-between items-center gap-4 p-4 border-t bg-white">
                        <button onClick={() => setView('upload')} className="px-5 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors">Back</button>
                        <button onClick={handleConfirmAndInsert} disabled={isLoading} className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-300 disabled:cursor-not-allowed">
                            {isLoading ? 'Inserting...' : `Insert ${parsedData.length} Items`}
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};


const InventoryPage: React.FC = () => {
    const { stockItems, deleteMultipleStockItemsByNames, deleteStockItem, showToast } = useAppContext();
    const [searchTerm, setSearchTerm] = useState('');
    const [isItemFormModalOpen, setItemFormModalOpen] = useState(false);
    const [isGroupFormModalOpen, setGroupFormModalOpen] = useState(false);
    const [isCsvModalOpen, setCsvModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<StockItem | undefined>(undefined);
    const [isActionModalOpen, setActionModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<StockItem | null>(null);
    
    // State for selection and deletion
    const [isSelectionMode, setSelectionMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState<string[]>([]); // These will be stock item group names
    const [isGroupDeleteModalOpen, setGroupDeleteModalOpen] = useState(false);
    const [isItemDeleteModalOpen, setItemDeleteModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<StockItem | null>(null);
    const longPressTimer = useRef<number>();

    const location = useLocation();
    const navigate = useNavigate();
    
    const handleAddNewGroup = useCallback(() => {
        setEditingItem(undefined);
        setGroupFormModalOpen(true);
    }, []);

    useEffect(() => {
        if (location.state?.openAddGroupModal) {
            handleAddNewGroup();
            navigate(location.pathname, { replace: true, state: {} });
        }
    }, [location.state, navigate, handleAddNewGroup]);

    const handleAddNewItemToGroup = (groupItem: StockItem) => {
        const newItemPrototype = {
            ...groupItem,
            id: '', 
            size: '', mrp: 0, rateA: 0, rateB: 0, rateC: 0, quantity: 0, purchaseRate: 0,
        } as StockItem;
        setEditingItem(newItemPrototype);
        setItemFormModalOpen(true);
    };

    const handleGroupSave = (name: string) => {
        setGroupFormModalOpen(false);
    };
    
    // Handlers for selection mode
    const handleTouchStart = (itemName: string) => {
        longPressTimer.current = window.setTimeout(() => {
            setSelectionMode(true);
            setSelectedIds([itemName]);
        }, 500);
    };

    const handleTouchEnd = () => {
        if (longPressTimer.current) clearTimeout(longPressTimer.current);
    };

    const handleRowClick = (item: StockItem) => {
        if (isSelectionMode) {
            setSelectedIds(prev => 
                prev.includes(item.name) 
                ? prev.filter(name => name !== item.name) 
                : [...prev, item.name]
            );
        } else {
            setSelectedItem(item);
            setActionModalOpen(true);
        }
    };

    const cancelSelectionMode = () => {
        setSelectionMode(false);
        setSelectedIds([]);
    };

    useEffect(() => {
        if (isSelectionMode && selectedIds.length === 0) {
            cancelSelectionMode();
        }
    }, [selectedIds, isSelectionMode]);

    // Handlers for deletion
    const handleMultiDelete = () => {
        if (selectedIds.length > 0) setGroupDeleteModalOpen(true);
    };

    const confirmGroupDelete = async () => {
        try {
            await deleteMultipleStockItemsByNames(selectedIds);
            cancelSelectionMode();
        } catch (error) {
            console.error("Failed to delete stock groups:", error);
        }
    };

    const handleItemDeleteRequest = (item: StockItem) => {
        setItemToDelete(item);
        setItemDeleteModalOpen(true);
        setActionModalOpen(false);
    };

    const confirmItemDelete = async () => {
        if (itemToDelete) {
            try {
                await deleteStockItem(itemToDelete.id);
            } catch (error) {
                console.error("Failed to delete stock item:", error);
            }
        }
        setItemToDelete(null);
    };

    const filteredAndGroupedItems = useMemo(() => {
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        
        const filtered = stockItems.filter(item =>
            (item.name || '').toLowerCase().includes(lowerCaseSearchTerm) ||
            (item.stockCategory || '').toLowerCase().includes(lowerCaseSearchTerm)
        );

        const grouped = new Map<string, StockItem & { totalQuantity: number }>();

        filtered.forEach(item => {
            if (!item.name) return;

            const representativeItem = grouped.get(item.name);
            if (representativeItem) {
                representativeItem.totalQuantity += item.quantity || 0;
            } else {
                grouped.set(item.name, { ...item, totalQuantity: item.quantity || 0 });
            }
        });

        return Array.from(grouped.values()).map(item => ({
            ...item,
            quantity: item.totalQuantity,
        })).sort((a, b) => a.name.localeCompare(b.name));

    }, [stockItems, searchTerm]);

    return (
        <div className="bg-white pt-6 rounded-xl min-h-full">
            <div className="mb-4">
                {isSelectionMode ? (
                    <div className="flex items-center justify-between gap-4">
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
                    <div className="flex items-center justify-between gap-4">
                        <h1 className="text-2xl font-bold text-gray-900">Stock Status</h1>
                        <div className="flex items-center gap-2">
                            <button onClick={() => setCsvModalOpen(true)} className="cursor-pointer border border-gray-300 text-gray-800 font-semibold bg-white rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center p-2 sm:px-4 sm:py-2">
                                <CsvIcon />
                                <span className="hidden sm:inline sm:ml-2">Import CSV</span>
                            </button>
                            <button onClick={handleAddNewGroup} className="bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center p-2 sm:px-4 sm:py-2">
                                <AddIcon />
                                <span className="hidden sm:inline sm:ml-2">Add New Stock Group</span>
                            </button>
                        </div>
                    </div>
                )}
                 <div className="mt-4 relative w-full sm:w-64">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </span>
                    <input
                        type="text"
                        placeholder="Search stock groups..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={isSelectionMode}
                    />
                </div>
            </div>

            <InventoryTable 
                items={filteredAndGroupedItems} 
                onRowClick={handleRowClick}
                isSelectionMode={isSelectionMode}
                selectedIds={selectedIds}
                onRowTouchStart={handleTouchStart}
                onRowTouchEnd={handleTouchEnd}
            />
            
            <InventoryFormModal
                isOpen={isItemFormModalOpen}
                onClose={() => setItemFormModalOpen(false)}
                item={editingItem}
                isFullScreen
            />

            <StockGroupFormModal
                isOpen={isGroupFormModalOpen}
                onClose={() => setGroupFormModalOpen(false)}
                onSave={handleGroupSave}
            />

            <ItemActionModal 
                isOpen={isActionModalOpen}
                onClose={() => setActionModalOpen(false)}
                item={selectedItem}
                onEdit={(itemToEdit) => { setEditingItem(itemToEdit); setActionModalOpen(false); setItemFormModalOpen(true); }}
                onAddNewItem={(groupItem) => { handleAddNewItemToGroup(groupItem); setActionModalOpen(false); }}
                onDelete={handleItemDeleteRequest}
            />

            <CsvImportModal
                isOpen={isCsvModalOpen}
                onClose={() => setCsvModalOpen(false)}
            />

            <ConfirmDeleteModal
                isOpen={isGroupDeleteModalOpen}
                onClose={() => setGroupDeleteModalOpen(false)}
                onConfirm={confirmGroupDelete}
                title={`Delete ${selectedIds.length} Stock Group(s)?`}
                message={`This will delete all stock items within the selected groups. This action cannot be undone.`}
            />
            <ConfirmDeleteModal
                isOpen={isItemDeleteModalOpen}
                onClose={() => setItemDeleteModalOpen(false)}
                onConfirm={confirmItemDelete}
                title="Delete Stock Item?"
                message={`Are you sure you want to delete "${itemToDelete?.name} (${itemToDelete?.size})"? This action cannot be undone.`}
            />
        </div>
    );
};

export default InventoryPage;
