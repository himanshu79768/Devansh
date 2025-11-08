import React, { useState, useEffect } from 'react';
import { StockItem } from '../../types';
import { useAppContext } from '../../context/AppContext';

interface InventoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  item?: StockItem;
  isFullScreen?: boolean;
}

const initialFormState: Omit<StockItem, 'id'> = {
  name: '',
  stockGroup: '',
  stockCategory: '',
  unit: '',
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

const InventoryFormModal: React.FC<InventoryFormModalProps> = ({ isOpen, onClose, item, isFullScreen = false }) => {
  const [formData, setFormData] = useState(initialFormState);
  const { addStockItem, updateStockItem, stockGroups, stockCategories, units, addStockGroup, addStockCategory, addUnit } = useAppContext();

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
    
    // Automatically add new group/category/unit if they don't exist
    addStockGroup(formData.stockGroup);
    addStockCategory(formData.stockCategory);
    addUnit(formData.unit);

    if (item) {
      updateStockItem(formData as StockItem);
    } else {
      addStockItem(formData);
    }
    onClose();
  };

  if (!isOpen) return null;

  const formContent = (
    <form onSubmit={handleSubmit} className="flex flex-col h-full">
      {isFullScreen && (
        <header className="flex-shrink-0 flex items-center justify-between p-4 border-b bg-white">
           <button type="button" onClick={onClose} className="p-2 text-gray-600 hover:text-gray-900">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <h2 className="text-xl font-bold text-gray-900">{item ? 'Edit Item' : 'Add New Item'}</h2>
          <div className="w-10"></div> {/* Spacer */}
        </header>
      )}

      <div className={`flex-grow overflow-y-auto ${isFullScreen ? 'p-6' : ''}`}>
        {!isFullScreen && (
            <h2 className="text-2xl font-bold text-gray-900 mb-6">{item ? 'Edit Item' : 'Add New Item'}</h2>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          <div>
            <label htmlFor="itemName" className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Item Name</label>
            <InputField id="itemName" name="name" value={formData.name} onChange={handleChange} placeholder="e.g., Century Plywood" required />
          </div>
          <div>
            <label htmlFor="itemSize" className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Size / Dimensions</label>
            <InputField id="itemSize" name="size" value={formData.size} onChange={handleChange} placeholder="e.g., 8x4 ft" />
          </div>
          <div>
            <label htmlFor="unit" className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Unit</label>
            <DatalistInputField id="unit" options={units} name="unit" value={formData.unit} onChange={handleChange} placeholder="e.g., Pcs" required />
          </div>
            <div>
            <label htmlFor="stockGroup" className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Stock Group</label>
            <DatalistInputField id="stockGroup" options={stockGroups} name="stockGroup" value={formData.stockGroup} onChange={handleChange} placeholder="e.g., Plywood" />
          </div>
          <div>
            <label htmlFor="stockCategory" className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Stock Category</label>
            <DatalistInputField id="stockCategory" options={stockCategories} name="stockCategory" value={formData.stockCategory} onChange={handleChange} placeholder="e.g., Commercial" />
          </div>
          <div>
            <label htmlFor="hsnCode" className="block text-sm font-semibold text-gray-700 mb-1 ml-1">HSN Code</label>
            <InputField id="hsnCode" name="hsnCode" value={formData.hsnCode} onChange={handleChange} placeholder="e.g., 4412" />
          </div>
          <div>
            <label htmlFor="gstPercentage" className="block text-sm font-semibold text-gray-700 mb-1 ml-1">GST %</label>
            <InputField id="gstPercentage" name="gstPercentage" type="number" value={formData.gstPercentage} onChange={handleChange} placeholder="e.g., 18" />
          </div>
          <div>
            <label htmlFor="quantity" className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Current Stock Quantity</label>
            <InputField id="quantity" name="quantity" type="number" value={formData.quantity} onChange={handleChange} placeholder="e.g., 50" />
          </div>
          <div>
            <label htmlFor="mrp" className="block text-sm font-semibold text-gray-700 mb-1 ml-1">MRP</label>
            <InputField id="mrp" name="mrp" type="number" value={formData.mrp} onChange={handleChange} placeholder="e.g., 1200" />
          </div>
          <div>
            <label htmlFor="rateA" className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Rate A</label>
            <InputField id="rateA" name="rateA" type="number" value={formData.rateA} onChange={handleChange} placeholder="e.g., 1050" />
          </div>
          <div>
            <label htmlFor="rateB" className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Rate B</label>
            <InputField id="rateB" name="rateB" type="number" value={formData.rateB} onChange={handleChange} placeholder="e.g., 1000" />
          </div>
          <div>
            <label htmlFor="rateC" className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Rate C</label>
            <InputField id="rateC" name="rateC" type="number" value={formData.rateC} onChange={handleChange} placeholder="e.g., 950" />
          </div>
        </div>
      </div>
      
       <div className={`flex-shrink-0 flex justify-end gap-4 ${isFullScreen ? 'p-4 border-t bg-white' : 'mt-8'}`}>
          <button type="button" onClick={onClose} className="px-5 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
          <button type="submit" className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">{item ? 'Update' : 'Save'}</button>
        </div>
    </form>
  );

  if (isFullScreen) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex flex-col animate-fade-in-up">
        {formContent}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl p-6 md:p-8 w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        {formContent}
      </div>
    </div>
  );
};

export default InventoryFormModal;