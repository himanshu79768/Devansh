import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { AppSettings, BankDetails } from '../../types';
import EntityEditModal from '../setup/EntityEditModal';
import HelpModal from '../shared/HelpModal';
import ConfirmDeleteModal from '../shared/ConfirmDeleteModal';

const PREDEFINED_BANKS = [
  'State Bank of India (SBI)', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank',
  'Bank of Baroda', 'Punjab National Bank (PNB)', 'Canara Bank', 'Union Bank of India',
  'IndusInd Bank', 'Yes Bank', 'IDFC First Bank', 'Federal Bank', 'South Indian Bank',
  'RBL Bank', 'Bandhan Bank', 'DCB Bank', 'City Union Bank', 'Tamilnad Mercantile Bank',
  'Karur Vysya Bank', 'Karnataka Bank', 'J&K Bank', 'AU Small Finance Bank',
  'Ujjivan Small Finance Bank', 'Jana Small Finance Bank', 'Bank of Maharashtra',
  'Bank of India', 'Saraswat Bank'
];

const SettingsCard: React.FC<{ title: string, description: string, children: React.ReactNode }> = ({ title, description, children }) => (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-subtle">
        <div className="p-5 border-b">
            <h3 className="text-lg font-bold text-gray-900">{title}</h3>
            <p className="mt-1 text-sm text-gray-500">{description}</p>
        </div>
        <div className="p-5">
            {children}
        </div>
    </div>
);

const DetailRow: React.FC<{ label: string; value: string | undefined }> = ({ label, value }) => (
    <div className="flex justify-between items-start py-2">
        <span className="text-sm text-gray-600">{label}</span>
        <span className="text-sm text-right text-gray-800 font-semibold break-words">{value || 'N/A'}</span>
    </div>
);

const SegmentedControl = <T extends string>({ options, value, onChange }: { options: { id: T, label: string }[], value: T, onChange: (value: T) => void }) => {
    return (
        <div className="relative bg-gray-100 p-1 rounded-lg flex items-center w-full">
            {options.map((option) => (
                <button
                    key={option.id}
                    onClick={() => onChange(option.id)}
                    className={`relative z-10 w-full py-1.5 text-sm font-semibold rounded-md transition-colors duration-300 outline-none ${
                        value === option.id ? 'text-blue-600' : 'text-gray-600 hover:text-gray-800'
                    }`}
                >
                    {option.label}
                </button>
            ))}
            <div 
                className="absolute bg-white rounded-md shadow-sm transition-all duration-300 ease-in-out"
                style={{
                    left: `${(options.findIndex(opt => opt.id === value) / options.length) * 100}%`,
                    width: `${100 / options.length}%`,
                    height: 'calc(100% - 8px)',
                    margin: '4px',
                }}
            />
        </div>
    );
};

// --- Custom UI Dropdown Component ---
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


const SettingsPage: React.FC = () => {
    const navigate = useNavigate();
    const { entityDetails, userName, appSettings, updateAppSettings, updateEntityDetails, users, isAdmin, currentUser, deleteUser } = useAppContext();

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
    const [nameInput, setNameInput] = useState(userName);
    const [bankDetails, setBankDetails] = useState<BankDetails>(entityDetails.bankDetails || { name: '', branch: '', accountNumber: '', ifsc: '' });
    const [tempUpiId, setTempUpiId] = useState(entityDetails.upiId || '');
    const [terms, setTerms] = useState(entityDetails.termsAndConditions || '');
    const [isNewBankModalOpen, setIsNewBankModalOpen] = useState(false);
    const [isDeleteMyAccountModalOpen, setDeleteMyAccountModalOpen] = useState(false);
    
    const [allBankNames, setAllBankNames] = useState<string[]>(() => {
        const options = new Set(PREDEFINED_BANKS);
        if (entityDetails.bankDetails?.name && !PREDEFINED_BANKS.includes(entityDetails.bankDetails.name)) {
            options.add(entityDetails.bankDetails.name);
        }
        return Array.from(options).sort();
    });
    
    const bankNameOptions = useMemo(() => allBankNames.map(name => ({ value: name, label: name })), [allBankNames]);

    useEffect(() => {
        setBankDetails(entityDetails.bankDetails || { name: '', branch: '', accountNumber: '', ifsc: '' });
        setTempUpiId(entityDetails.upiId || '');
        setTerms(entityDetails.termsAndConditions || '');
    }, [entityDetails]);

    const inputStyle = "w-full px-3 py-2 bg-gray-100 text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";
    const saveButtonStyle = "px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg text-sm hover:bg-blue-700";

    const AddNewBankModal: React.FC<{
        isOpen: boolean; onClose: () => void; onSave: (value: string) => void; title: string;
    }> = ({ isOpen, onClose, onSave, title }) => {
        const [value, setValue] = useState('');

        const handleSubmit = (e: React.FormEvent) => {
            e.preventDefault();
            if (value.trim()) {
                onSave(value.trim());
                setValue('');
            }
        };

        if (!isOpen) return null;

        return (
            <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={onClose}>
                <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
                    <h2 className="text-xl font-bold text-gray-900 mb-4">{title}</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <input value={value} onChange={e => setValue(e.target.value)} className={inputStyle} autoFocus required />
                        <div className="flex justify-end gap-3 pt-2">
                            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 font-semibold rounded-lg">Cancel</button>
                            <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg">Save</button>
                        </div>
                    </form>
                </div>
            </div>
        );
    };

    const handleSettingsChange = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
        updateAppSettings({ [key]: value });
    };

    const handleSaveUserName = () => {
        // User name change is handled via login now. This is for display name only.
        // The actual login name remains.
        alert("Changing user name is not supported after login. Please log out and log in with a new name.");
    };

    const handleBankDetailsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setBankDetails(prev => ({ ...prev, [name]: value }));
    };
    
    const handleBankNameChange = (name: string) => {
        setBankDetails(prev => ({ ...prev, name }));
    };
    
    const handleAddNewBank = (newBankName: string) => {
        if (newBankName && !allBankNames.includes(newBankName)) {
            setAllBankNames(prev => [...prev, newBankName].sort());
        }
        setBankDetails(prev => ({...prev, name: newBankName}));
        setIsNewBankModalOpen(false);
    };

    const handleSaveBankAndUpiDetails = () => {
        updateEntityDetails({ bankDetails, upiId: tempUpiId });
    };

    const handleSaveTerms = () => {
        updateEntityDetails({ termsAndConditions: terms });
    };
    
    const handleSelfDelete = () => {
        if (currentUser) {
            deleteUser(currentUser.id);
            // Auto-logout will be triggered by the context listener
        }
    };

    return (
        <div className="bg-white min-h-full">
            <div>
                <header className="flex items-center gap-4 mb-6">
                    <button onClick={() => navigate(-1)} className="p-2 text-gray-700 hover:text-gray-900 rounded-full hover:bg-gray-200 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
                </header>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Settings Column */}
                    <div className="lg:col-span-2 space-y-6">
                        {isAdmin && (
                            <SettingsCard title="User Management" description={`There are ${users.length} users in the system.`}>
                                <div className="mt-4 flex justify-end">
                                    <Link to="/settings/user-management" className={saveButtonStyle}>
                                        Manage Users
                                    </Link>
                                </div>
                            </SettingsCard>
                        )}

                        <SettingsCard title="Business Entity Details" description="Manage your company's core information.">
                            <div className="space-y-2">
                                <DetailRow label="Business Name" value={entityDetails.name} />
                                <DetailRow label="Address" value={entityDetails.address} />
                                <DetailRow label="GSTIN" value={entityDetails.gstin} />
                                <DetailRow label="PAN" value={entityDetails.pan} />
                                <DetailRow label="Phone" value={entityDetails.phone} />
                                <DetailRow label="Email" value={entityDetails.email} />
                                <DetailRow label="Vehicle No." value={entityDetails.vehicleNumber} />
                            </div>
                            <div className="mt-4 pt-4 border-t flex justify-end">
                                <button onClick={() => setIsEditModalOpen(true)} className={saveButtonStyle}>
                                    Edit Details
                                </button>
                            </div>
                        </SettingsCard>
                        
                        <SettingsCard title="Bank & UPI Details" description="Your payment information for display on invoices.">
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1">Bank Name</label>
                                        <CustomDropdown
                                            options={bankNameOptions}
                                            value={bankDetails.name}
                                            onChange={handleBankNameChange}
                                            placeholder="Select or type a bank name"
                                            onAddNew={() => setIsNewBankModalOpen(true)}
                                            addNewLabel="Add New Bank"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1">Branch</label>
                                        <input name="branch" value={bankDetails.branch} onChange={handleBankDetailsChange} className={inputStyle} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1">Account Number</label>
                                        <input name="accountNumber" value={bankDetails.accountNumber} onChange={handleBankDetailsChange} className={inputStyle} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1">IFSC Code</label>
                                        <input name="ifsc" value={bankDetails.ifsc} onChange={handleBankDetailsChange} className={inputStyle} />
                                    </div>
                                </div>
                                <div className="pt-4 border-t">
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">UPI ID (for QR Code)</label>
                                    <input name="upiId" value={tempUpiId} onChange={(e) => setTempUpiId(e.target.value)} className={inputStyle} placeholder="your-business-id@okhdfcbank" />
                                </div>
                            </div>
                            <div className="mt-4 pt-4 border-t flex justify-end">
                                <button onClick={handleSaveBankAndUpiDetails} className={saveButtonStyle}>Save Bank & UPI Details</button>
                            </div>
                        </SettingsCard>
                        
                        <SettingsCard title="Invoice Terms & Conditions" description="Set the default terms that appear on your invoices.">
                            <textarea
                                value={terms}
                                onChange={(e) => setTerms(e.target.value)}
                                rows={4}
                                className={inputStyle}
                                placeholder="e.g., Goods once sold will not be taken back."
                            />
                            <div className="mt-4 pt-4 border-t flex justify-end">
                                <button onClick={handleSaveTerms} className={saveButtonStyle}>Save Terms</button>
                            </div>
                        </SettingsCard>

                        <SettingsCard title="Customization & Account" description="Adjust settings to fit your workflow.">
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Application Font Size</label>
                                    <SegmentedControl 
                                        options={[{id: 'small', label: 'Extra Small'}, {id: 'medium', label: 'Small'}, {id: 'large', label: 'Medium'}]}
                                        value={appSettings.fontSize}
                                        onChange={(value) => handleSettingsChange('fontSize', value)}
                                    />
                                </div>
                                <div>
                                    <label htmlFor="userName" className="block text-sm font-semibold text-gray-700 mb-1">Your Name</label>
                                    <div className="flex gap-2">
                                        <input 
                                            id="userName" 
                                            value={nameInput}
                                            onChange={(e) => setNameInput(e.target.value)}
                                            className="flex-grow w-full px-3 py-2 bg-gray-200 cursor-not-allowed text-gray-900 border border-gray-300 rounded-lg" 
                                            readOnly
                                        />
                                        <button onClick={handleSaveUserName} className={`${saveButtonStyle} bg-gray-400 hover:bg-gray-400 cursor-not-allowed`}>
                                            Save
                                        </button>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">To change your name, please log out and sign in with a new name.</p>
                                </div>
                                <div className="mt-4 pt-4 border-t">
                                    <h4 className="text-md font-semibold text-red-600">Delete Account</h4>
                                    <p className="text-sm text-gray-500 mt-1">Permanently delete your account. This action cannot be undone.</p>
                                    <div className="flex justify-end mt-2">
                                        <button onClick={() => setDeleteMyAccountModalOpen(true)} className="px-4 py-2 bg-red-600 text-white font-semibold rounded-lg text-sm hover:bg-red-700">
                                            Delete My Account
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </SettingsCard>
                    </div>

                    {/* Sidebar Column */}
                    <div className="space-y-6">
                        <SettingsCard title="Help & Information" description="Get help or view legal information.">
                           <div className="space-y-2">
                                <button onClick={() => setIsHelpModalOpen(true)} className="w-full text-left px-4 py-2.5 bg-gray-100 text-gray-800 font-semibold rounded-lg text-sm hover:bg-gray-200 transition-colors">
                                    Contact Support
                                </button>
                                <Link to="/privacy" className="block w-full text-left px-4 py-2.5 bg-gray-100 text-gray-800 font-semibold rounded-lg text-sm hover:bg-gray-200 transition-colors">
                                    Privacy Policy
                                </Link>
                                <Link to="/terms" className="block w-full text-left px-4 py-2.5 bg-gray-100 text-gray-800 font-semibold rounded-lg text-sm hover:bg-gray-200 transition-colors">
                                    Terms & Conditions
                                </Link>
                           </div>
                        </SettingsCard>
                    </div>
                </div>
            </div>

            <EntityEditModal 
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
            />
            <HelpModal
                isOpen={isHelpModalOpen}
                onClose={() => setIsHelpModalOpen(false)}
            />
            <AddNewBankModal
                isOpen={isNewBankModalOpen}
                onClose={() => setIsNewBankModalOpen(false)}
                onSave={handleAddNewBank}
                title="Add New Bank"
            />
            <ConfirmDeleteModal
                isOpen={isDeleteMyAccountModalOpen}
                onClose={() => setDeleteMyAccountModalOpen(false)}
                onConfirm={handleSelfDelete}
                title="Delete Your Account?"
                message="Are you sure? This will permanently remove your user profile. This action cannot be undone."
            />
        </div>
    );
};

export default SettingsPage;