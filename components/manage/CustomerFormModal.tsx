import React, { useState } from 'react';
import { Customer } from '../../types';
import { useAppContext } from '../../context/AppContext';

interface CustomerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer?: Customer;
}

const CustomerFormModal: React.FC<CustomerFormModalProps> = ({ isOpen, onClose, customer }) => {
    const { addCustomer } = useAppContext();
    const [formState, setFormState] = useState<Omit<Customer, 'id'>>({ name: '', gstin: '', address: '', stateCode: '', openingBalance: 0 });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        setFormState(prev => ({ ...prev, [name]: type === 'number' ? parseFloat(value) || 0 : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addCustomer(formState);
        onClose();
        setFormState({ name: '', gstin: '', address: '', stateCode: '', openingBalance: 0 }); // Reset form
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-xl shadow-xl p-6 md:p-8 w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Add New Customer</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input name="name" value={formState.name} onChange={handleChange} placeholder="Customer Name" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                    <input name="gstin" value={formState.gstin} onChange={handleChange} placeholder="GSTIN (Optional)" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <textarea name="address" value={formState.address} onChange={handleChange} placeholder="Address" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" rows={2}></textarea>
                    <input name="openingBalance" type="number" value={formState.openingBalance} onChange={handleChange} placeholder="Opening Balance" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                     <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="px-5 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
                        <button type="submit" className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">Save Customer</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CustomerFormModal;