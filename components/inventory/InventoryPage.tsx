
import React, { useState, useMemo } from 'react';
import InventoryTable from './InventoryTable';
import { useAppContext } from '../../context/AppContext';
import InventoryFormModal from './InventoryFormModal';
import { StockItem } from '../../types';
import ItemActionModal from './ItemActionModal';

const InventoryPage: React.FC = () => {
    const { stockItems } = useAppContext();
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setModalOpen] = useState(false);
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
        setModalOpen(true);
    }

    const handleRowClick = (item: StockItem) => {
        setSelectedItem(item);
        setActionModalOpen(true);
    };
    
    const handleAddNew = () => {
        setEditingItem(undefined);
        setModalOpen(true);
    };

    const filteredItems = useMemo(() => {
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        return stockItems.filter(item =>
            (item.name || '').toLowerCase().includes(lowerCaseSearchTerm) ||
            (item.stockGroup || '').toLowerCase().includes(lowerCaseSearchTerm) ||
            (item.stockCategory || '').toLowerCase().includes(lowerCaseSearchTerm)
        );
    }, [stockItems, searchTerm]);

    return (
        <div className="bg-white pt-6 px-6 rounded-xl min-h-full">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <h1 className="text-2xl font-bold text-gray-900">Stock / Inventory</h1>
                <div className="w-full md:w-auto flex flex-col md:flex-row items-center gap-2">
                     <input
                        type="text"
                        placeholder="Search items..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full md:w-64 px-4 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <label className="w-full md:w-auto cursor-pointer px-4 py-2 border border-gray-300 text-gray-800 font-semibold bg-white rounded-lg hover:bg-gray-50 transition-colors text-center">
                        Import CSV
                        <input type="file" className="hidden" accept=".csv" onChange={handleFileChange} />
                    </label>
                    <button
                        onClick={handleAddNew}
                        className="w-full md:w-auto px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Add New Item
                    </button>
                </div>
            </div>

            <InventoryTable items={filteredItems} onEdit={handleEdit} onRowClick={handleRowClick} />
            
            <InventoryFormModal
                isOpen={isModalOpen}
                onClose={() => setModalOpen(false)}
                item={editingItem}
                isFullScreen
            />

            <ItemActionModal 
                isOpen={isActionModalOpen}
                onClose={() => setActionModalOpen(false)}
                item={selectedItem}
            />
        </div>
    );
};

export default InventoryPage;
