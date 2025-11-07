
import React, { useState, useEffect } from 'react';
import { StockItem } from '../../types';
import { useAppContext } from '../../context/AppContext';

interface InventoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  item?: StockItem;
}

const initialFormState: Omit<StockItem, 'id'> = {
  name: '',
  stockGroup: '',
  stockCategory: '',
  size: '',
  mrp: 0,
  rateA: 0,
  rateB: 0,
  rateC: 0,
  hsnCode: '',
  gstPercentage: 18,
  quantity: 0,
};

// FIX: Renamed prop 'list' to 'options' to avoid conflict with the standard HTML 'list' attribute on input elements.
const DatalistInputField = ({ options, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { options: string[] }) => {
    const dataListId = `${props.name}-list`;
    return (
        <div>
            <input 
                {...props} 
                list={dataListId}
                className="w-full px-3 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
            />
            <datalist id={dataListId}>
                {options.map(option => <option key={option} value={option} />)}
            </datalist>
        </div>
    );
};

const InputField = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input 
        {...props} 
        className="w-full px-3 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
    />
);

const InventoryFormModal: React.FC<InventoryFormModalProps> = ({ isOpen, onClose, item }) => {
  const [formData, setFormData] = useState(initialFormState);
  const { addStockItem, updateStockItem, stockGroups, stockCategories, addStockGroup, addStockCategory } = useAppContext();

  useEffect(() => {
    if (item) {
      setFormData(item);
    } else {
      setFormData(initialFormState);
    }
  }, [item, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'number' ? parseFloat(value) || 0 : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Automatically add new group/category if they don't exist
    addStockGroup(formData.stockGroup);
    addStockCategory(formData.stockCategory);

    if (item) {
      updateStockItem(formData as StockItem);
    } else {
      addStockItem(formData);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl p-6 md:p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">{item ? 'Edit Item' : 'Add New Item'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
            <InputField name="name" value={formData.name} onChange={handleChange} placeholder="Item Name" required />
            {/* FIX: Changed prop from 'list' to 'options' to match the updated DatalistInputField component definition. */}
            <DatalistInputField options={stockGroups} name="stockGroup" value={formData.stockGroup} onChange={handleChange} placeholder="Stock Group" />
            {/* FIX: Changed prop from 'list' to 'options' to match the updated DatalistInputField component definition. */}
            <DatalistInputField options={stockCategories} name="stockCategory" value={formData.stockCategory} onChange={handleChange} placeholder="Stock Category" />
            <InputField name="size" value={formData.size} onChange={handleChange} placeholder="Size / Dimensions" />
            <InputField name="hsnCode" value={formData.hsnCode} onChange={handleChange} placeholder="HSN Code" />
            <InputField name="gstPercentage" type="number" value={formData.gstPercentage} onChange={handleChange} placeholder="GST %" />
            <InputField name="quantity" type="number" value={formData.quantity} onChange={handleChange} placeholder="Current Stock Quantity" />
            <InputField name="mrp" type="number" value={formData.mrp} onChange={handleChange} placeholder="MRP" />
            <InputField name="rateA" type="number" value={formData.rateA} onChange={handleChange} placeholder="Rate A" />
            <InputField name="rateB" type="number" value={formData.rateB} onChange={handleChange} placeholder="Rate B" />
            <InputField name="rateC" type="number" value={formData.rateC} onChange={handleChange} placeholder="Rate C" />
          </div>
          <div className="flex justify-end gap-4 mt-8">
            <button type="button" onClick={onClose} className="px-5 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
            <button type="submit" className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">{item ? 'Update' : 'Save'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InventoryFormModal;