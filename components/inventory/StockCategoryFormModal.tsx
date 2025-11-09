import React, { useState, useEffect } from 'react';

interface StockCategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (oldName: string | undefined, newName: string) => void;
  categoryToEdit?: string;
}

const StockCategoryFormModal: React.FC<StockCategoryFormModalProps> = ({ isOpen, onClose, onSave, categoryToEdit }) => {
    const [name, setName] = useState('');

    useEffect(() => {
        if (isOpen) {
            setName(categoryToEdit || '');
        }
    }, [isOpen, categoryToEdit]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            onSave(categoryToEdit, name.trim());
            onClose();
        }
    };

    if (!isOpen) return null;
    
    const inputStyle = "w-full px-3 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-xs" onClick={onClose}>
            <div className="bg-white rounded-xl shadow-xl p-6 md:p-8 w-full max-w-sm" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">{categoryToEdit ? 'Edit Category' : 'Create New Category'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="category-name" className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Category Name</label>
                        <input
                            id="category-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g., Plywood, Laminates"
                            className={inputStyle}
                            required
                            autoFocus
                        />
                    </div>
                     <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="px-5 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
                        <button type="submit" className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default StockCategoryFormModal;