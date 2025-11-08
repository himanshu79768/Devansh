import React, { useState, useEffect } from 'react';
// FIX: The 'Supplier' type does not exist. The 'Customer' type is used for both customers and suppliers.
import { Customer } from '../../types';
import { useAppContext } from '../../context/AppContext';
import { INDIAN_STATES } from '../../constants';

interface SupplierFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  // FIX: Changed type from 'Supplier' to 'Customer'.
  supplier?: Customer;
}

// FIX: Changed type from 'Supplier' to 'Customer'.
const initialFormState: Omit<Customer, 'id'> = {
  name: '',
  gstin: '',
  address: '',
  state: 'Goa (GA)',
  openingBalance: 0,
};

const SupplierFormModal: React.FC<SupplierFormModalProps> = ({ isOpen, onClose, supplier }) => {
    // FIX: 'addSupplier' does not exist in AppContext. Using 'addCustomer' instead.
    const { addCustomer } = useAppContext();
    const [formState, setFormState] = useState<Omit<Customer, 'id'>>(initialFormState);

    useEffect(() => {
        if (supplier && isOpen) {
            const { id, ...rest } = supplier;
            setFormState(rest);
        } else {
            setFormState(initialFormState);
        }
    }, [supplier, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const isNumberInput = e.target.nodeName === 'INPUT' && (e.target as HTMLInputElement).type === 'number';
        setFormState(prev => ({ ...prev, [name]: isNumberInput ? parseFloat(value) || 0 : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // FIX: Using 'addCustomer' to save the new supplier/ledger.
        addCustomer(formState);
        onClose();
        setFormState(initialFormState); // Reset form
    };

    if (!isOpen) return null;
    
    const inputStyle = "w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-xl shadow-xl p-6 md:p-8 w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">{supplier ? 'Edit Supplier' : 'Add New Supplier'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input name="name" value={formState.name} onChange={handleChange} placeholder="Supplier Name" className={inputStyle} required />
                    <input name="gstin" value={formState.gstin} onChange={handleChange} placeholder="GSTIN (Optional)" className={inputStyle} />
                    <textarea name="address" value={formState.address} onChange={handleChange} placeholder="Address" className={inputStyle} rows={2}></textarea>
                     <select name="state" value={formState.state} onChange={handleChange} className={inputStyle}>
                        {INDIAN_STATES.map(state => <option key={state} value={state}>{state}</option>)}
                    </select>
                    <input name="openingBalance" type="number" value={formState.openingBalance} onChange={handleChange} placeholder="Opening Balance" className={inputStyle} />
                     <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="px-5 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
                        <button type="submit" className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">Save Supplier</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SupplierFormModal;
