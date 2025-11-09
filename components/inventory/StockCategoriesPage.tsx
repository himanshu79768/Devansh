import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import StockCategoryFormModal from './StockCategoryFormModal';
import ConfirmDeleteModal from '../shared/ConfirmDeleteModal';

const AddIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
    </svg>
);

const StockCategoriesPage: React.FC = () => {
    const { stockCategories, addStockCategory, updateStockCategory, deleteStockCategory, showToast } = useAppContext();
    const [isModalOpen, setModalOpen] = useState(false);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
    const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);
    const [editingCategory, setEditingCategory] = useState<string | undefined>(undefined);

    const handleAddNew = () => {
        setEditingCategory(undefined);
        setModalOpen(true);
    };

    const handleModify = (categoryName: string) => {
        setEditingCategory(categoryName);
        setModalOpen(true);
    };

    const handleDelete = (categoryName: string) => {
        setCategoryToDelete(categoryName);
        setDeleteModalOpen(true);
    };
    
    const confirmDelete = async () => {
        if (categoryToDelete) {
            try {
                await deleteStockCategory(categoryToDelete);
                showToast(`Category "${categoryToDelete}" deleted.`, 'success');
            } catch (error) {
                showToast(`Error deleting category: ${(error as Error).message}`, 'error');
            }
            setCategoryToDelete(null);
        }
    };
    
    const handleSave = async (oldName: string | undefined, newName: string) => {
        try {
            if (oldName) {
                await updateStockCategory(oldName, newName);
                showToast('Category updated successfully.', 'success');
            } else {
                await addStockCategory(newName);
                showToast('Category created successfully.', 'success');
            }
        } catch (error) {
            showToast(`Error saving category: ${(error as Error).message}`, 'error');
        }
    };

    return (
        <div className="bg-white pt-6 px-6 rounded-xl min-h-full">
            <div className="mb-4">
                 <div className="flex items-center justify-between gap-4">
                    <h1 className="text-2xl font-bold text-gray-900">Stock Categories</h1>
                    <button
                        onClick={handleAddNew}
                        className="flex items-center gap-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 active:scale-95 px-4 py-2"
                    >
                        <AddIcon />
                        <span className="hidden sm:inline">Create New</span>
                    </button>
                </div>
                 <p className="mt-1 text-gray-500">Manage categories used to classify stock groups.</p>
            </div>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full bg-white">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category Name</th>
                                <th className="py-3 px-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {stockCategories.map((name) => (
                                <tr key={name} className="hover:bg-gray-50 transition-colors">
                                    <td className="py-4 px-4 whitespace-nowrap">
                                        <div className="font-medium text-gray-900">{name}</div>
                                    </td>
                                    <td className="py-4 px-4 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="flex justify-end items-center gap-2 sm:gap-4">
                                            <button onClick={() => handleModify(name)} className="px-3 py-1 text-xs sm:text-sm font-semibold text-blue-700 bg-blue-100 rounded-full hover:bg-blue-200 transition-colors">Modify</button>
                                            <button onClick={() => handleDelete(name)} className="px-3 py-1 text-xs sm:text-sm font-semibold text-red-700 bg-red-100 rounded-full hover:bg-red-200 transition-colors">Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            <StockCategoryFormModal
                isOpen={isModalOpen}
                onClose={() => setModalOpen(false)}
                onSave={handleSave}
                categoryToEdit={editingCategory}
            />
            <ConfirmDeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete Stock Category"
                message={`Are you sure you want to delete "${categoryToDelete}"? This will remove the category from all associated stock items.`}
            />
        </div>
    );
};

export default StockCategoriesPage;