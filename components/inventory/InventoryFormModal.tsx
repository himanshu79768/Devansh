import React, { useState, useEffect, useRef } from 'react';
import { StockItem } from '../../types';
import { useAppContext } from '../../context/AppContext';

interface InventoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  item?: StockItem;
  isFullScreen?: boolean;
}

// HSN Codes are now a simple list, managed in component state to allow additions.
const HSN_CODES = [
    '4401', '4402', '4403', '4404', '4405', '4406', '4407', '4408', '4409', 
    '4410', '4411', '4412', '4413', '4414', '4415', '4416', '4417', '4418', 
    '4419', '4420', '4421'
];

const TAX_SLABS = [
    { value: 0, label: '0%' },
    { value: 5, label: '5%' },
    { value: 12, label: '12%' },
    { value: 18, label: '18%' },
    { value: 28, label: '28%' },
];

type FormState = Omit<StockItem, 'id' | 'mrp' | 'rateA' | 'rateB' | 'rateC' | 'quantity' | 'purchaseRate' | 'volumeDiscount' | 'purchaseDiscount' | 'gstPercentage'> & {
  mrp: number | '';
  rateA: number | '';
  rateB: number | '';
  rateC: number | '';
  quantity: number | '';
  purchaseRate: number | '';
  volumeDiscount: number | '';
  purchaseDiscount: number | '';
  gstPercentage: number | '';
};

const initialFormState: FormState = {
  name: '',
  stockCategory: '',
  unit: '',
  size: '',
  mrp: '',
  rateA: '',
  rateB: '',
  rateC: '',
  hsnCode: HSN_CODES[0],
  gstPercentage: 18,
  quantity: '',
  purchaseRate: '',
  volumeDiscount: '',
  purchaseDiscount: '',
};

// --- Custom UI Dropdown Component (copied from other forms for consistency) ---
interface DropdownOption {
  value: string | number;
  label: string;
}

interface CustomDropdownProps {
  options: DropdownOption[];
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  searchable?: boolean;
  onAddNew?: () => void;
  addNewLabel?: string;
}

const CustomDropdown: React.FC<CustomDropdownProps> = ({ options, value, onChange, placeholder, className, disabled, searchable = true, onAddNew, addNewLabel = "Create New" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(opt => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const filteredOptions = searchable 
    ? options.filter(option => (option.label || '').toLowerCase().includes(searchTerm.toLowerCase()))
    : options;

  const handleSelect = (optionValue: string | number) => {
    onChange(String(optionValue));
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <div
        className={`w-full px-3 py-2 bg-gray-100 text-gray-900 border border-gray-300 rounded-lg flex justify-between items-center ${disabled ? 'cursor-not-allowed bg-gray-200' : 'cursor-pointer'}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        <span className={selectedOption ? 'text-gray-900' : 'text-gray-500'}>
          {selectedOption ? selectedOption.label : placeholder || 'Select...'}
        </span>
        <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      <div className={`absolute z-20 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg flex flex-col max-h-64 transition-all duration-200 ease-out origin-top ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
          {searchable && (
            <div className="p-2 border-b border-gray-200">
              <input
                type="text"
                placeholder="Search..."
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          )}
          <ul className="flex-1 overflow-y-auto">
            {filteredOptions.length > 0 ? (
              filteredOptions.map(option => (
                <li
                  key={option.value}
                  className={`px-4 py-2 cursor-pointer hover:bg-blue-50 text-gray-900 ${value === option.value ? 'bg-blue-100' : ''}`}
                  onMouseDown={(e) => { e.preventDefault(); handleSelect(option.value); }}
                >
                  {option.label}
                </li>
              ))
            ) : (
              <li className="px-4 py-2 text-gray-500">No options found</li>
            )}
          </ul>
          {onAddNew && (
            <div className="border-t border-gray-200">
              <div
                className="px-4 py-2 cursor-pointer text-blue-600 font-semibold hover:bg-blue-50 text-sm"
                onMouseDown={(e) => { e.preventDefault(); onAddNew(); setIsOpen(false); }}
              >
                + {addNewLabel}
              </div>
            </div>
          )}
        </div>
    </div>
  );
};

// --- Simple Modal for adding new dropdown items ---
const AddNewModal: React.FC<{
    isOpen: boolean; onClose: () => void; onSave: (value: string) => void; title: string;
}> = ({ isOpen, onClose, onSave, title }) => {
    const [value, setValue] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (value.trim()) {
            onSave(value.trim());
            setValue('');
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
                <h2 className="text-xl font-bold text-gray-900 mb-4">{title}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input value={value} onChange={e => setValue(e.target.value)} className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" autoFocus required />
                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 font-semibold rounded-lg">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const InputField = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input 
        {...props} 
        className="w-full px-3 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-200" 
    />
);

const InventoryFormModal: React.FC<InventoryFormModalProps> = ({ isOpen, onClose, item, isFullScreen = false }) => {
  const [formData, setFormData] = useState<FormState>(initialFormState);
  const { addStockItem, updateStockItem, stockCategories, units, addStockCategory, addUnit } = useAppContext();

  // Local state for dynamic HSN codes
  const [localHsnCodes, setLocalHsnCodes] = useState<string[]>(HSN_CODES);
  const [isUnitModalOpen, setUnitModalOpen] = useState(false);
  const [isCategoryModalOpen, setCategoryModalOpen] = useState(false);
  const [isHsnModalOpen, setHsnModalOpen] = useState(false);

  useEffect(() => {
    if (item) {
      // Create a mutable copy to transform
      const formValues: any = { ...initialFormState, ...item };
      
      // Convert zero values to empty strings for a better editing experience, except for quantity
      const fieldsToClearIfZero: (keyof StockItem)[] = ['mrp', 'rateA', 'rateB', 'rateC', 'purchaseRate', 'volumeDiscount', 'purchaseDiscount'];
      fieldsToClearIfZero.forEach(key => {
        if (formValues[key] === 0) {
          formValues[key] = '';
        }
      });
      // Handle quantity separately, show 0 if it is 0
      if (item.quantity === 0) {
        formValues.quantity = 0;
      }

      setFormData(formValues);

      if (item.hsnCode && !localHsnCodes.includes(item.hsnCode)) {
        setLocalHsnCodes(prev => [...prev, item.hsnCode]);
      }
    } else {
      setFormData(initialFormState);
    }
  }, [item, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: keyof StockItem, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Create a copy that matches the StockItem interface by converting numeric fields
    const itemToSave: Omit<StockItem, 'id'> = {
      ...formData,
      mrp: parseFloat(String(formData.mrp)) || 0,
      rateA: parseFloat(String(formData.rateA)) || 0,
      rateB: parseFloat(String(formData.rateB)) || 0,
      rateC: parseFloat(String(formData.rateC)) || 0,
      gstPercentage: parseFloat(String(formData.gstPercentage)) || 0,
      quantity: parseFloat(String(formData.quantity)) || 0,
      purchaseRate: parseFloat(String(formData.purchaseRate)) || 0,
      volumeDiscount: parseFloat(String(formData.volumeDiscount)) || 0,
      purchaseDiscount: parseFloat(String(formData.purchaseDiscount)) || 0,
    };

    if (item) {
      updateStockItem({ ...item, ...itemToSave });
    } else {
      addStockItem(itemToSave);
    }
    onClose();
  };
  
  const handleAddNew = (type: 'unit' | 'category' | 'hsn') => {
      if (type === 'unit') setUnitModalOpen(true);
      if (type === 'category') setCategoryModalOpen(true);
      if (type === 'hsn') setHsnModalOpen(true);
  };
  
  const handleSaveNew = (type: 'unit' | 'category' | 'hsn', value: string) => {
      if (type === 'unit') {
          addUnit({ name: value, alias: '' });
          handleSelectChange('unit', value);
      }
      if (type === 'category') {
          addStockCategory(value);
          handleSelectChange('stockCategory', value);
      }
      if (type === 'hsn') {
          if (!localHsnCodes.includes(value)) {
              setLocalHsnCodes(prev => [...prev, value]);
          }
          handleSelectChange('hsnCode', value);
      }
  };


  if (!isOpen) return null;
  
  const unitOptions: DropdownOption[] = units.map(u => ({ value: u.name, label: u.name }));
  const stockCategoryOptions: DropdownOption[] = stockCategories.map(g => ({ value: g, label: g }));
  const hsnCodeOptions: DropdownOption[] = localHsnCodes.map(h => ({ value: h, label: h }));
  
  const formContent = (
    <form onSubmit={handleSubmit} className="flex flex-col h-full">
      {isFullScreen && (
        <header className="flex-shrink-0 flex items-center justify-between p-4 bg-white">
           <button type="button" onClick={onClose} className="p-2 text-gray-600 hover:text-gray-900">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <h2 className="text-xl font-bold text-gray-900">{item ? 'Edit Stock Item' : 'Add New Stock Item'}</h2>
          <div className="w-10"></div>
        </header>
      )}

      <div className={`flex-grow overflow-y-auto ${isFullScreen ? 'p-6' : ''}`}>
        {!isFullScreen && (
            <h2 className="text-2xl font-bold text-gray-900 mb-6">{item ? 'Edit Stock Item' : 'Add New Stock Item'}</h2>
        )}
        {/* Adhering to the user's specified layout */}
        <div className="grid grid-cols-12 gap-x-4 gap-y-4">
            <div className="col-span-12">
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Stock Group</label>
                <InputField name="name" value={formData.name} onChange={handleChange} placeholder="e.g., Century Plywood" required />
            </div>
            {/* Line 1 */}
            <div className="col-span-6">
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Size</label>
                <InputField name="size" value={formData.size} onChange={handleChange} placeholder="e.g., 8x4 ft" />
            </div>
            <div className="col-span-6">
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Unit</label>
                <CustomDropdown options={unitOptions} value={formData.unit} onChange={(val) => handleSelectChange('unit', val)} placeholder="Select Unit" searchable={false} onAddNew={() => handleAddNew('unit')} />
            </div>
            {/* Line 2 */}
            <div className="col-span-6">
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Stock Category</label>
                <CustomDropdown options={stockCategoryOptions} value={formData.stockCategory} onChange={(val) => handleSelectChange('stockCategory', val)} placeholder="Select Category" searchable={false} onAddNew={() => handleAddNew('category')} />
            </div>
            <div className="col-span-6">
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">HSN</label>
                <CustomDropdown options={hsnCodeOptions} value={formData.hsnCode} onChange={(val) => handleSelectChange('hsnCode', val)} placeholder="Select HSN" searchable={false} onAddNew={() => handleAddNew('hsn')} />
            </div>
            {/* Line 3 */}
            <div className="col-span-6">
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Tax Slab</label>
                <CustomDropdown options={TAX_SLABS} value={formData.gstPercentage} onChange={(val) => handleSelectChange('gstPercentage', val)} searchable={false} />
            </div>
            <div className="col-span-6">
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">MRP</label>
                <InputField name="mrp" type="number" value={formData.mrp} onChange={handleChange} placeholder="e.g., 1200" />
            </div>
            {/* Line 4 */}
            <div className="col-span-4">
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">SGST</label>
                <InputField value={`${((parseFloat(String(formData.gstPercentage)) || 0) / 2).toFixed(2)}%`} readOnly disabled />
            </div>
            <div className="col-span-4">
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">CGST</label>
                <InputField value={`${((parseFloat(String(formData.gstPercentage)) || 0) / 2).toFixed(2)}%`} readOnly disabled />
            </div>
            <div className="col-span-4">
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">IGST</label>
                <InputField value={`${(parseFloat(String(formData.gstPercentage)) || 0).toFixed(2)}%`} readOnly disabled />
            </div>
            {/* Line 5 */}
            <div className="col-span-4">
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">P.RATE</label>
                <InputField name="purchaseRate" type="number" value={formData.purchaseRate} onChange={handleChange} placeholder="0.00" />
            </div>
            <div className="col-span-4">
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">RATE A</label>
                <InputField name="rateA" type="number" value={formData.rateA} onChange={handleChange} placeholder="0.00" />
            </div>
            <div className="col-span-4">
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">RATE B</label>
                <InputField name="rateB" type="number" value={formData.rateB} onChange={handleChange} placeholder="0.00" />
            </div>
            {/* Line 6 */}
            <div className="col-span-6">
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Volume Disc.</label>
                <InputField name="volumeDiscount" type="number" value={formData.volumeDiscount} onChange={handleChange} placeholder="0%" />
            </div>
            <div className="col-span-6">
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">PURC. DISC</label>
                <InputField name="purchaseDiscount" type="number" value={formData.purchaseDiscount} onChange={handleChange} placeholder="0%" />
            </div>
            {/* Last Line */}
            <div className="col-span-12">
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Current Stock</label>
                <InputField name="quantity" type="number" value={formData.quantity} onChange={handleChange} placeholder="e.g., 50" />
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
      <div className="fixed inset-0 z-40 bg-white flex flex-col animate-fade-in-up">
        {formContent}
        <AddNewModal isOpen={isUnitModalOpen} onClose={() => setUnitModalOpen(false)} onSave={(v) => handleSaveNew('unit', v)} title="Add New Unit" />
        <AddNewModal isOpen={isCategoryModalOpen} onClose={() => setCategoryModalOpen(false)} onSave={(v) => handleSaveNew('category', v)} title="Add New Stock Category" />
        <AddNewModal isOpen={isHsnModalOpen} onClose={() => setHsnModalOpen(false)} onSave={(v) => handleSaveNew('hsn', v)} title="Add New HSN Code" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-xs" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl p-6 md:p-8 w-full max-w-3xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        {formContent}
        <AddNewModal isOpen={isUnitModalOpen} onClose={() => setUnitModalOpen(false)} onSave={(v) => handleSaveNew('unit', v)} title="Add New Unit" />
        <AddNewModal isOpen={isCategoryModalOpen} onClose={() => setCategoryModalOpen(false)} onSave={(v) => handleSaveNew('category', v)} title="Add New Stock Category" />
        <AddNewModal isOpen={isHsnModalOpen} onClose={() => setHsnModalOpen(false)} onSave={(v) => handleSaveNew('hsn', v)} title="Add New HSN Code" />
      </div>
    </div>
  );
};

export default InventoryFormModal;