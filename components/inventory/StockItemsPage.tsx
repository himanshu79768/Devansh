import React, { useState, useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import { StockItem } from '../../types';
import InventoryFormModal from './InventoryFormModal';
import ItemActionModal from './ItemActionModal';
import ConfirmDeleteModal from '../shared/ConfirmDeleteModal';

const StockItemsPage: React.FC = () => {
    const { stockItems, deleteStockItemsByName, showToast } = useAppContext();
    const [isFormModalOpen, setFormModalOpen] = useState(false);
    const [isActionModalOpen, setActionModalOpen] = useState(false);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
    const [itemNameToDelete, setItemNameToDelete] = useState<string | null>(null);
    const [selectedItem, setSelectedItem] = useState<StockItem | null>(null);
    const [editingItem, setEditingItem] = useState<StockItem | undefined>(undefined);

    const uniqueItemNames = useMemo(() => {
        const names = new Set(stockItems.map(item => item.name).filter(Boolean));
        return Array.from(names).sort();
    }, [stockItems]);

    const handleView = (itemName: string) => {
        const item = stockItems.find(si => si.name === itemName);
        if (item) {
            setSelectedItem(item);
            setActionModalOpen(true);
        }
    };

    const handleModify = (itemName: string) => {
        const item = stockItems.find(si => si.name === itemName);
        if (item) {
            setEditingItem(item);
            setFormModalOpen(true);
        }
    };

    const handleDelete = (itemName: string) => {
        setItemNameToDelete(itemName);
        setDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (itemNameToDelete) {
            try {
                await deleteStockItemsByName(itemNameToDelete);
                showToast(`"${itemNameToDelete}" and all its variants have been deleted.`, 'success');
            } catch (error) {
                showToast(`Error deleting item: ${(error as Error).message}`, 'error');
            }
            setItemNameToDelete(null);
        }
    };

    return (
        <div className="bg-white pt-6 px-6 rounded-xl min-h-full">
            <div className="mb-4">
                <h1 className="text-2xl font-bold text-gray-900">Stock Groups</h1>
                 <p className="mt-1 text-gray-500">Manage unique stock groups. Actions like 'View' will show all stock items within the group.</p>
            </div>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full bg-white">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock Group</th>
                                <th className="py-3 px-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {uniqueItemNames.map((name) => (
                                <tr key={name} className="hover:bg-gray-50 transition-colors">
                                    <td className="py-4 px-4 whitespace-nowrap">
                                        <div className="font-medium text-gray-900">{name}</div>
                                    </td>
                                    <td className="py-4 px-4 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="flex justify-end items-center gap-2 sm:gap-4">
                                            <button onClick={() => handleModify(name)} className="px-3 py-1 text-xs sm:text-sm font-semibold text-blue-700 bg-blue-100 rounded-full hover:bg-blue-200 transition-colors">Modify</button>
                                            <button onClick={() => handleView(name)} className="px-3 py-1 text-xs sm:text-sm font-semibold text-indigo-700 bg-indigo-100 rounded-full hover:bg-indigo-200 transition-colors">View</button>
                                            <button onClick={() => handleDelete(name)} className="px-3 py-1 text-xs sm:text-sm font-semibold text-red-700 bg-red-100 rounded-full hover:bg-red-200 transition-colors">Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            <InventoryFormModal
                isOpen={isFormModalOpen}
                onClose={() => setFormModalOpen(false)}
                item={editingItem}
                isFullScreen
            />
            <ItemActionModal
                isOpen={isActionModalOpen}
                onClose={() => setActionModalOpen(false)}
                item={selectedItem}
                onEdit={(itemToEdit) => {
                    setEditingItem(itemToEdit);
                    setActionModalOpen(false);
                    setFormModalOpen(true);
                }}
            />
            <ConfirmDeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete Stock Group"
                message={`Are you sure you want to delete "${itemNameToDelete}" and all its variants? This action cannot be undone.`}
            />
        </div>
    );
};

export default StockItemsPage;