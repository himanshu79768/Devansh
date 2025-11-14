import React, { useState, useEffect, useRef, useCallback } from 'react';
import { StockItem } from '../../types';
import { useAppContext } from '../../context/AppContext';
import { useHotkeys } from '../../App';

interface StockGroupFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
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

interface FormState {
    name: string;
    stockCategory: string;
    unit: string;
    hsnCode: string;
    gstPercentage: number;
}

const initialFormState: FormState = {
  name: '',
  stockCategory: '',
  unit: '',
  hsnCode: HSN_CODES[0],
  gstPercentage: 18,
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
  onAddNew?: () => void;
  addNewLabel?: string;
}

const CustomDropdown: React.FC<CustomDropdownProps> = ({ options, value, onChange, placeholder, className, disabled, onAddNew, addNewLabel = "Create New" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(opt => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const handleSelect = (optionValue: string | number) => {
    onChange(String(optionValue));
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className} no-enter-nav`} ref={dropdownRef}>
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
          <ul className="flex-1 overflow-y-auto">
            {options.length > 0 ? (
              options.map(option => (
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
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={onClose}>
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

const StockGroupFormModal: React.FC<StockGroupFormModalProps> = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState<FormState>(initialFormState);
  const { addStockItem, stockCategories, units, addStockCategory, addUnit } = useAppContext();
  const formRef = useRef<HTMLFormElement>(null);
  const hotkeys = useHotkeys();

  // Local state for dynamic HSN codes
  const [localHsnCodes, setLocalHsnCodes] = useState<string[]>(HSN_CODES);
  const [isUnitModalOpen, setUnitModalOpen] = useState(false);
  const [isCategoryModalOpen, setCategoryModalOpen] = useState(false);
  const [isHsnModalOpen, setHsnModalOpen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData(initialFormState);
    }
  }, [isOpen]);

  const handleSave = useCallback(() => {
    if (formRef.current) {
        formRef.current.requestSubmit();
    }
  }, []);

  useEffect(() => {
    if (isOpen && hotkeys) {
        hotkeys.registerSave(handleSave, 'stock-group-form-modal');
        return () => {
            hotkeys.unregisterSave('stock-group-form-modal');
        };
    }
  }, [isOpen, hotkeys, handleSave]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: keyof FormState, value: string) => {
    let processedValue: string | number = value;
    if (name === 'gstPercentage') {
        processedValue = parseFloat(value) || 0;
    }
    setFormData(prev => ({ ...prev, [name]: processedValue }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Create a "prototype" stock item to establish the new group.
    // The user will provide size/mrp/price details on the invoice itself.
    const itemToSave: Omit<StockItem, 'id'> = {
        name: formData.name,
        stockCategory: formData.stockCategory,
        unit: formData.unit,
        hsnCode: formData.hsnCode,
        gstPercentage: formData.gstPercentage,
        size: '', 
        mrp: 0,
        rateA: 0,
        rateB: 0,
        rateC: 0,
        quantity: 0,
        purchaseRate: 0,
        volumeDiscount: 0,
        purchaseDiscount: 0,
    };
    
    await addStockItem(itemToSave);
    onSave(formData.name);
    onClose();
  };
  
  const handleAddNew = (type: 'unit' | 'category' | 'hsn') => {
      if (type === 'unit') setUnitModalOpen(true);
      if (type === 'category') setCategoryModalOpen(true);
      if (type === 'hsn') setHsnModalOpen(true);
  };
  
  const handleSaveNew = (type: 'unit' | 'category' | 'hsn', value: string) => {
      if (type === 'unit') {
          // FIX: The `addUnit` function expects an object of type `Unit`, not a string.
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === 'Enter') {
        const target = e.target as HTMLElement;
        const isCustomDropdown = target.closest('.no-enter-nav');
        if (target.tagName !== 'TEXTAREA' && target.tagName !== 'BUTTON' && !isCustomDropdown) {
            e.preventDefault();
            const form = e.currentTarget;
            const focusable = Array.from(
                form.querySelectorAll('input, textarea, select, button, [tabindex]:not([tabindex="-1"])')
            ).filter(
                (el: any) => !el.disabled && el.offsetParent !== null
            ) as HTMLElement[];

            const index = focusable.indexOf(target);
            if (index > -1 && index < focusable.length - 1) {
                focusable[index + 1].focus();
            }
        }
    }
  };

  if (!isOpen) return null;
  
  // FIX: `units` is an array of `Unit` objects. We need to map `u.name` to the value and label properties.
  const unitOptions: DropdownOption[] = units.map(u => ({ value: u.name, label: u.name }));
  const stockCategoryOptions: DropdownOption[] = stockCategories.map(g => ({ value: g, label: g }));
  const hsnCodeOptions: DropdownOption[] = localHsnCodes.map(h => ({ value: h, label: h }));
  
  const formContent = (
    <form ref={formRef} onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="flex flex-col h-full">
      <header className="flex-shrink-0 flex items-center justify-between p-4 bg-white border-b">
        <button type="button" onClick={onClose} className="p-2 text-gray-600 hover:text-gray-900">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h2 className="text-xl font-bold text-gray-900">Create New Stock Group</h2>
        <div className="w-10"></div>
      </header>

      <div className="flex-grow overflow-y-auto p-6 space-y-4">
          <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Stock Group Name</label>
              <InputField name="name" value={formData.name} onChange={handleChange} placeholder="e.g., Century Plywood" required autoFocus />
          </div>
          <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Unit</label>
              <CustomDropdown options={unitOptions} value={formData.unit} onChange={(val) => handleSelectChange('unit', val)} placeholder="Select Unit" onAddNew={() => handleAddNew('unit')} />
          </div>
          <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Stock Category</label>
              <CustomDropdown options={stockCategoryOptions} value={formData.stockCategory} onChange={(val) => handleSelectChange('stockCategory', val)} placeholder="Select Category" onAddNew={() => handleAddNew('category')} />
          </div>
          <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">HSN</label>
              <CustomDropdown options={hsnCodeOptions} value={formData.hsnCode} onChange={(val) => handleSelectChange('hsnCode', val)} placeholder="Select HSN" onAddNew={() => handleAddNew('hsn')} />
          </div>
          <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Tax Slab</label>
              <CustomDropdown options={TAX_SLABS} value={formData.gstPercentage} onChange={(val) => handleSelectChange('gstPercentage', val)} />
          </div>
          <div className="grid grid-cols-3 gap-x-4">
              <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">SGST</label>
                  <InputField value={`${(formData.gstPercentage / 2).toFixed(2)}%`} readOnly disabled />
              </div>
              <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">CGST</label>
                  <InputField value={`${(formData.gstPercentage / 2).toFixed(2)}%`} readOnly disabled />
              </div>
              <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">IGST</label>
                  <InputField value={`${(formData.gstPercentage).toFixed(2)}%`} readOnly disabled />
              </div>
          </div>
      </div>
      
      <div className="flex-shrink-0 flex justify-end gap-4 p-4 border-t bg-white">
          <button type="button" onClick={onClose} className="px-5 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
          <button type="submit" className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">Save Group</button>
      </div>
    </form>
  );

  return (
    <div className="fixed inset-0 z-40 bg-white flex flex-col animate-fade-in-up">
        {formContent}
        <AddNewModal isOpen={isUnitModalOpen} onClose={() => setUnitModalOpen(false)} onSave={(v) => handleSaveNew('unit', v)} title="Add New Unit" />
        <AddNewModal isOpen={isCategoryModalOpen} onClose={() => setCategoryModalOpen(false)} onSave={(v) => handleSaveNew('category', v)} title="Add New Stock Category" />
        <AddNewModal isOpen={isHsnModalOpen} onClose={() => setHsnModalOpen(false)} onSave={(v) => handleSaveNew('hsn', v)} title="Add New HSN Code" />
    </div>
  );
};

export default StockGroupFormModal;