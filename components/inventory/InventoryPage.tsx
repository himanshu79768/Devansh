import React, { useState, useMemo } from 'react';
import InventoryTable from './InventoryTable';
import { useAppContext } from '../../context/AppContext';
import InventoryFormModal from './InventoryFormModal';
import { StockItem } from '../../types';
import ItemActionModal from './ItemActionModal';
import StockGroupFormModal from './StockGroupFormModal';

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


const InventoryPage: React.FC = () => {
    const { stockItems, showToast } = useAppContext();
    const [searchTerm, setSearchTerm] = useState('');
    const [isItemFormModalOpen, setItemFormModalOpen] = useState(false);
    const [isGroupFormModalOpen, setGroupFormModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<StockItem | undefined>(undefined);
    const [isActionModalOpen, setActionModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<StockItem | null>(null);
    
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            const file = event.target.files[0];
            // Here you would implement CSV parsing logic
            alert(`CSV Import: ${file.name}`);
        }
    };

    const handleEdit = (item: StockItem) => {
        setEditingItem(item);
        setItemFormModalOpen(true);
    }

    const handleRowClick = (item: StockItem) => {
        setSelectedItem(item);
        setActionModalOpen(true);
    };
    
    const handleAddNewGroup = () => {
        setEditingItem(undefined);
        setGroupFormModalOpen(true);
    };

    const handleAddNewItemToGroup = (groupItem: StockItem) => {
        const newItemPrototype = {
            ...groupItem,
            id: '', // no id signifies a new item
            size: '',
            mrp: 0,
            rateA: 0,
            rateB: 0,
            rateC: 0,
            quantity: 0,
            purchaseRate: 0,
        } as StockItem;
        setEditingItem(newItemPrototype);
        setItemFormModalOpen(true);
    };

    const handleGroupSave = (name: string) => {
        setGroupFormModalOpen(false);
        showToast(`Stock Group "${name}" created.`, 'success');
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
                grouped.set(item.name, { 
                    ...item,
                    totalQuantity: item.quantity || 0 
                });
            }
        });

        return Array.from(grouped.values()).map(item => ({
            ...item,
            quantity: item.totalQuantity, // Overwrite quantity with the sum
        })).sort((a, b) => a.name.localeCompare(b.name)); // Sort alphabetically for consistency

    }, [stockItems, searchTerm]);

    return (
        <div className="bg-white pt-6 px-6 rounded-xl min-h-full">
            <div className="mb-4">
                <div className="flex items-center justify-between gap-4">
                    <h1 className="text-2xl font-bold text-gray-900">Stock Status</h1>
                    <div className="flex items-center gap-2">
                        <label className="cursor-pointer border border-gray-300 text-gray-800 font-semibold bg-white rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center p-2 sm:px-4 sm:py-2">
                            <CsvIcon />
                            <span className="hidden sm:inline sm:ml-2">Import CSV</span>
                            <input type="file" className="hidden" accept=".csv" onChange={handleFileChange} />
                        </label>
                        <button
                            onClick={handleAddNewGroup}
                            className="bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center p-2 sm:px-4 sm:py-2"
                        >
                            <AddIcon />
                            <span className="hidden sm:inline sm:ml-2">Add New Stock Group</span>
                        </button>
                    </div>
                </div>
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
                    />
                </div>
            </div>

            <InventoryTable items={filteredAndGroupedItems} onRowClick={handleRowClick} />
            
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
                onEdit={(itemToEdit) => {
                    handleEdit(itemToEdit);
                    setActionModalOpen(false);
                }}
                onAddNewItem={(groupItem) => {
                    handleAddNewItemToGroup(groupItem);
                    setActionModalOpen(false);
                }}
            />
        </div>
    );
};

export default InventoryPage;