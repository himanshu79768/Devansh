import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { AppSettings } from '../../types';
import EntityEditModal from '../setup/EntityEditModal';
import HelpModal from '../shared/HelpModal';

const SettingsCard: React.FC<{ title: string, description: string, children: React.ReactNode }> = ({ title, description, children }) => (
    <div className="bg-white border border-gray-200 rounded-xl shadow-subtle">
        <div className="p-6 border-b">
            <h3 className="text-lg font-bold text-gray-900">{title}</h3>
            <p className="mt-1 text-sm text-gray-500">{description}</p>
        </div>
        <div className="p-6">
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

const SettingsPage: React.FC = () => {
    const navigate = useNavigate();
    const { entityDetails, userName, setUserName, showToast, appSettings, updateAppSettings } = useAppContext();

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
    const [nameInput, setNameInput] = useState(userName);
    
    const handleSettingsChange = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
        updateAppSettings({ [key]: value });
    };

    const handleSaveUserName = () => {
        if (nameInput.trim()) {
            setUserName(nameInput.trim());
            showToast('User name updated!', 'success');
        } else {
            showToast('User name cannot be empty.', 'error');
        }
    };

    return (
        <div className="bg-gray-50 -m-4 md:-m-6 lg:-m-8 p-4 md:p-6 lg:p-8 min-h-full">
            <div className="max-w-5xl mx-auto">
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
                        <SettingsCard title="Business Entity Details" description="Manage your company's core information.">
                            <div className="space-y-2">
                                <DetailRow label="Business Name" value={entityDetails.name} />
                                <DetailRow label="GSTIN" value={entityDetails.gstin} />
                                <DetailRow label="Address" value={entityDetails.address} />
                                <DetailRow label="Phone" value={entityDetails.phone} />
                                <DetailRow label="Email" value={entityDetails.email} />
                            </div>
                            <div className="mt-4 pt-4 border-t flex justify-end">
                                <button onClick={() => setIsEditModalOpen(true)} className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg text-sm hover:bg-blue-700">
                                    Edit Details
                                </button>
                            </div>
                        </SettingsCard>

                        <SettingsCard title="Customization & Personalization" description="Adjust settings to fit your workflow.">
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Application Font Size</label>
                                    <SegmentedControl 
                                        options={[{id: 'small', label: 'Small'}, {id: 'medium', label: 'Medium'}, {id: 'large', label: 'Large'}]}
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
                                            className="flex-grow w-full px-3 py-2 bg-gray-100 text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                                        />
                                        <button onClick={handleSaveUserName} className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg text-sm hover:bg-blue-700">
                                            Save
                                        </button>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">This name is displayed in the header.</p>
                                </div>
                            </div>
                        </SettingsCard>
                    </div>

                    {/* Sidebar Column */}
                    <div className="space-y-6">
                         <SettingsCard title="User Manual" description="Quick-start guide for main features.">
                            <div className="text-sm text-gray-600 space-y-2">
                                <p><strong>Sales/Purchases:</strong> Use the forms to create new invoices. Select a ledger and add items from your inventory.</p>
                                <p><strong>Inventory:</strong> Manage stock groups and items from the 'Stock Status' page. You can add new items or import them via CSV.</p>
                                <p><strong>Ledgers:</strong> Create and manage customer and supplier ledgers from the 'Ledger Book' page.</p>
                            </div>
                        </SettingsCard>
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
        </div>
    );
};

export default SettingsPage;
