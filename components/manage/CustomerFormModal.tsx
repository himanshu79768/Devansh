import React, { useState, useEffect, useRef } from 'react';
import { Customer } from '../../types';
import { useAppContext } from '../../context/AppContext';
import { INDIAN_STATES } from '../../constants';
import StationFormModal from './StationFormModal';
import GroupFormModal from './GroupFormModal';

interface CustomerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer?: Customer;
  isFullScreen?: boolean;
}

// A custom, searchable dropdown component to replace native selects.
interface DropdownOption {
  value: string;
  label: string;
}

interface CustomDropdownProps {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  searchable?: boolean;
  onAddNew?: () => void;
  addNewLabel?: string;
}

const CustomDropdown: React.FC<CustomDropdownProps> = ({ options, value, onChange, placeholder, className, disabled, searchable = true, onAddNew, addNewLabel = "Create New Item" }) => {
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
  
  const filteredOptions = options.filter(option =>
    (option.label || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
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
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelect(option.value);
                  }}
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
                onMouseDown={(e) => {
                    e.preventDefault();
                    onAddNew();
                    setIsOpen(false);
                }}
              >
                + {addNewLabel}
              </div>
            </div>
          )}
        </div>
    </div>
  );
};

type FormState = Omit<Customer, 'id' | 'openingBalance'> & { openingBalance: number | '' };

const initialFormState: FormState = {
    name: '',
    gstin: '',
    address: '',
    state: 'Goa (GA)',
    openingBalance: '',
    station: '',
    group: '',
    pincode: '',
    email: '',
    fax: '',
    telephone: '',
    mobile: '',
    pan: ''
};

const CustomerFormModal: React.FC<CustomerFormModalProps> = ({ isOpen, onClose, customer, isFullScreen = false }) => {
    const { addCustomer, stations, customerGroups } = useAppContext();
    const [formState, setFormState] = useState<FormState>(initialFormState);
    const [isStationModalOpen, setIsStationModalOpen] = useState(false);
    const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);

    useEffect(() => {
        if(isOpen) {
            if (customer) {
                setFormState({ ...initialFormState, ...customer });
            } else {
                setFormState(initialFormState);
            }
        }
    }, [customer, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const customerData: Omit<Customer, 'id'> = {
            ...formState,
            openingBalance: parseFloat(String(formState.openingBalance)) || 0,
        };
        addCustomer(customerData);
        onClose();
    };

    if (!isOpen) return null;
    
    const inputStyle = "w-full px-3 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";
    const stationOptions = stations.map(s => ({ value: s, label: s }));
    const groupOptions = customerGroups.map(g => ({ value: g, label: g }));
    const stateOptions = INDIAN_STATES.map(s => ({ value: s, label: s }));

    const formContent = (
      <>
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          {isFullScreen && (
            <header className="flex-shrink-0 flex items-center justify-between p-4 border-b bg-white">
              <button type="button" onClick={onClose} className="p-2 text-gray-600 hover:text-gray-900">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
              </button>
              <h2 className="text-xl font-bold text-gray-900">Create New Ledger</h2>
              <div className="w-10"></div> {/* Spacer */}
            </header>
          )}
          
          <div className={`flex-grow overflow-y-auto ${isFullScreen ? 'p-6' : ''}`}>
               {!isFullScreen && (
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Create New Ledger</h2>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                  
                  <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-[1fr_3fr] items-center gap-2">
                      <label htmlFor="name" className="text-sm font-semibold text-gray-700">Name</label>
                      <input id="name" name="name" value={formState.name} onChange={handleChange} className={inputStyle} required autoFocus />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_2fr] items-center gap-2">
                      <label htmlFor="station" className="text-sm font-semibold text-gray-700">Station</label>
                      <CustomDropdown
                          options={stationOptions}
                          value={formState.station || ''}
                          onChange={value => setFormState(prev => ({...prev, station: value}))}
                          placeholder="Select Station"
                          searchable={false}
                          onAddNew={() => setIsStationModalOpen(true)}
                          addNewLabel="Create New Station"
                      />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_2fr] items-center gap-2">
                      <label htmlFor="group" className="text-sm font-semibold text-gray-700">Group</label>
                      <CustomDropdown
                          options={groupOptions}
                          value={formState.group || ''}
                          onChange={value => setFormState(prev => ({...prev, group: value}))}
                          placeholder="Select Group"
                          searchable={false}
                          onAddNew={() => setIsGroupModalOpen(true)}
                          addNewLabel="Create New Group"
                      />
                  </div>
                  
                   <div className="grid grid-cols-1 sm:grid-cols-[1fr_2fr] items-center gap-2">
                      <label htmlFor="openingBalance" className="text-sm font-semibold text-gray-700">Opening Balance</label>
                      <input id="openingBalance" name="openingBalance" type="number" value={formState.openingBalance} onChange={handleChange} className={inputStyle} placeholder="0.00" />
                  </div>
                  
                  <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-[1fr_3fr] items-start gap-2">
                      <label htmlFor="address" className="text-sm font-semibold text-gray-700 pt-2">Address</label>
                      <textarea id="address" name="address" value={formState.address} onChange={handleChange} className={inputStyle} rows={2}></textarea>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_2fr] items-center gap-2">
                      <label htmlFor="pincode" className="text-sm font-semibold text-gray-700">Pincode</label>
                      <input id="pincode" name="pincode" value={formState.pincode} onChange={handleChange} className={inputStyle} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_2fr] items-center gap-2">
                      <label htmlFor="email" className="text-sm font-semibold text-gray-700">Email</label>
                      <input id="email" name="email" type="email" value={formState.email} onChange={handleChange} className={inputStyle} />
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_2fr] items-center gap-2">
                      <label htmlFor="fax" className="text-sm font-semibold text-gray-700">Fax</label>
                      <input id="fax" name="fax" value={formState.fax} onChange={handleChange} className={inputStyle} />
                  </div>

                  <div className="md:col-span-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-[1fr_2fr] items-center gap-2">
                             <label htmlFor="telephone" className="text-sm font-semibold text-gray-700">Teleph. No.</label>
                             <input id="telephone" name="telephone" value={formState.telephone} onChange={handleChange} className={inputStyle} />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-[1fr_2fr] items-center gap-2">
                              <label htmlFor="mobile" className="text-sm font-semibold text-gray-700">Mobile No.</label>
                              <input id="mobile" name="mobile" value={formState.mobile} onChange={handleChange} className={inputStyle} />
                          </div>
                      </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_2fr] items-center gap-2">
                      <label htmlFor="gstin" className="text-sm font-semibold text-gray-700">GSTIN</label>
                      <input id="gstin" name="gstin" value={formState.gstin} onChange={handleChange} className={inputStyle} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_2fr] items-center gap-2">
                      <label htmlFor="pan" className="text-sm font-semibold text-gray-700">PAN</label>
                      <input id="pan" name="pan" value={formState.pan} onChange={handleChange} className={inputStyle} />
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_2fr] items-center gap-2">
                      <label htmlFor="state" className="text-sm font-semibold text-gray-700">State</label>
                      <CustomDropdown
                          options={stateOptions}
                          value={formState.state || ''}
                          onChange={value => setFormState(prev => ({...prev, state: value}))}
                          placeholder="Select State"
                      />
                  </div>
              </div>
          </div>

          <div className={`flex-shrink-0 flex justify-end gap-4 ${isFullScreen ? 'p-4 border-t bg-white' : 'pt-8'}`}>
              <button type="button" onClick={onClose} className="px-5 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
              <button type="submit" className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">Save Ledger</button>
          </div>
        </form>
        <StationFormModal isOpen={isStationModalOpen} onClose={() => setIsStationModalOpen(false)} />
        <GroupFormModal isOpen={isGroupModalOpen} onClose={() => setIsGroupModalOpen(false)} />
      </>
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
            <div className="bg-white rounded-xl shadow-xl p-6 md:p-8 w-full max-w-2xl" onClick={e => e.stopPropagation()}>
                {formContent}
            </div>
        </div>
    );
};

export default CustomerFormModal;
