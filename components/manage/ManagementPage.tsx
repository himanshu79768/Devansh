import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Customer, Supplier } from '../../types';
import { INDIAN_STATES } from '../../constants';

type Tab = 'customers' | 'suppliers' | 'groups' | 'categories';

const inputStyle = "w-full px-3 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";
const buttonStyle = "w-full px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors";

// --- Reusable Form and List Components ---

const StateDropdown: React.FC<{ value: string, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void, disabled?: boolean }> = ({ value, onChange, disabled }) => (
    <select name="state" value={value} onChange={onChange} className={inputStyle} disabled={disabled}>
        {INDIAN_STATES.map(state => <option key={state} value={state}>{state}</option>)}
    </select>
);


const CustomerForm: React.FC = () => {
    const { addCustomer } = useAppContext();
    const [formState, setFormState] = useState<Omit<Customer, 'id'>>({ name: '', gstin: '', address: '', state: 'Goa (GA)', openingBalance: 0 });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const isNumberInput = e.target.nodeName === 'INPUT' && (e.target as HTMLInputElement).type === 'number';
        setFormState(prev => ({ ...prev, [name]: isNumberInput ? parseFloat(value) || 0 : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addCustomer(formState);
        setFormState({ name: '', gstin: '', address: '', state: 'Goa (GA)', openingBalance: 0 }); // Reset form
    };

    async function fetchGST(gstin: string) {
      try {
        const response = await fetch(
          `https://proxy.cors.sh/https://app.ecuzen.in/api/public/gstNumber?gstNumber=${gstin}`
        );
        const data = await response.json();
        return data;
      } catch (error) {
        console.error("GST API Error:", error);
        return null;
      }
    }
    
    return (
        <form onSubmit={handleSubmit} className="p-4 bg-gray-50 rounded-lg space-y-3">
            <h3 className="font-semibold text-lg text-gray-800">Add New Customer</h3>
            <input name="name" value={formState.name} onChange={handleChange} placeholder="Customer Name" className={inputStyle} required />
            <input 
              name="gstin" 
              type="text" 
              placeholder="GSTIN (Optional)" 
              value={formState.gstin || ''}
              className={inputStyle}
              onChange={async (e) => {
                const value = e.target.value.toUpperCase();
                setFormState(prev => ({ ...prev, gstin: value }));
            
                if (value.length === 15) {
                  const details = await fetchGST(value);
                  if (details && (details.tradeName || details.legalName)) {
                    const autoName = details.tradeName || details.legalName || "";
                    const autoAddress = [
                      details.addrBno,
                      details.addrBnm,
                      details.addrFlno,
                      details.addrSt,
                      details.addrLoc,
                      details.pincode
                    ].filter(Boolean).join(", ");
            
                    setFormState(prev => ({
                        ...prev,
                        gstin: value,
                        name: autoName,
                        address: autoAddress,
                    }));
                  }
                }
              }}
            />
            <textarea name="address" value={formState.address} onChange={handleChange} placeholder="Address" className={inputStyle} rows={2}></textarea>
            <StateDropdown value={formState.state || 'Goa (GA)'} onChange={handleChange} />
            <input name="openingBalance" type="number" value={formState.openingBalance} onChange={handleChange} placeholder="Opening Balance" className={inputStyle} />
            <button type="submit" className={buttonStyle}>Save Customer</button>
        </form>
    );
};

const SupplierForm: React.FC = () => {
    const { addSupplier } = useAppContext();
    const [formState, setFormState] = useState<Omit<Supplier, 'id'>>({ name: '', gstin: '', address: '', state: 'Goa (GA)', openingBalance: 0 });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const isNumberInput = e.target.nodeName === 'INPUT' && (e.target as HTMLInputElement).type === 'number';
        setFormState(prev => ({ ...prev, [name]: isNumberInput ? parseFloat(value) || 0 : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addSupplier(formState);
        setFormState({ name: '', gstin: '', address: '', state: 'Goa (GA)', openingBalance: 0 });
    };

    return (
        <form onSubmit={handleSubmit} className="p-4 bg-gray-50 rounded-lg space-y-3">
            <h3 className="font-semibold text-lg text-gray-800">Add New Supplier</h3>
            <input name="name" value={formState.name} onChange={handleChange} placeholder="Supplier Name" className={inputStyle} required />
            <input name="gstin" value={formState.gstin} onChange={handleChange} placeholder="GSTIN (Optional)" className={inputStyle} />
            <textarea name="address" value={formState.address} onChange={handleChange} placeholder="Address" className={inputStyle} rows={2}></textarea>
            <StateDropdown value={formState.state || 'Goa (GA)'} onChange={handleChange} />
            <input name="openingBalance" type="number" value={formState.openingBalance} onChange={handleChange} placeholder="Opening Balance" className={inputStyle} />
            <button type="submit" className={buttonStyle}>Save Supplier</button>
        </form>
    );
};

const StringListForm: React.FC<{ title: string, onAdd: (value: string) => void }> = ({ title, onAdd }) => {
    const [value, setValue] = useState('');
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (value.trim()) {
            onAdd(value.trim());
            setValue('');
        }
    };
    
    return (
         <form onSubmit={handleSubmit} className="p-4 bg-gray-50 rounded-lg space-y-3">
            <h3 className="font-semibold text-lg text-gray-800">{title}</h3>
            <input value={value} onChange={e => setValue(e.target.value)} placeholder="New name..." className={inputStyle} required />
            <button type="submit" className={buttonStyle}>Add</button>
        </form>
    );
};

const ManagementPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('customers');
    const { customers, suppliers, stockGroups, stockCategories, addStockGroup, addStockCategory } = useAppContext();

    const renderContent = () => {
        switch (activeTab) {
            case 'customers':
                return (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-2 bg-gray-50 p-4 rounded-lg overflow-y-auto">
                            <h3 className="font-semibold text-lg text-gray-800 mb-2">Existing Customers</h3>
                            <ul className="divide-y">
                                {customers.map(c => <li key={c.id} className="p-2">{c.name} {c.gstin && `(${c.gstin})`}</li>)}
                            </ul>
                        </div>
                        <CustomerForm />
                    </div>
                );
            case 'suppliers':
                return (
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-2 bg-gray-50 p-4 rounded-lg overflow-y-auto">
                            <h3 className="font-semibold text-lg text-gray-800 mb-2">Existing Suppliers</h3>
                            <ul className="divide-y">
                                {suppliers.map(s => <li key={s.id} className="p-2">{s.name}</li>)}
                            </ul>
                        </div>
                        <SupplierForm />
                    </div>
                );
            case 'groups':
                return (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-2 bg-gray-50 p-4 rounded-lg overflow-y-auto">
                            <h3 className="font-semibold text-lg text-gray-800 mb-2">Existing Stock Groups</h3>
                            <ul className="divide-y">{stockGroups.map(g => <li key={g} className="p-2">{g}</li>)}</ul>
                        </div>
                        <StringListForm title="Add New Stock Group" onAdd={addStockGroup} />
                    </div>
                );
            case 'categories':
                 return (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-2 bg-gray-50 p-4 rounded-lg overflow-y-auto">
                            <h3 className="font-semibold text-lg text-gray-800 mb-2">Existing Stock Categories</h3>
                            <ul className="divide-y">{stockCategories.map(c => <li key={c} className="p-2">{c}</li>)}</ul>
                        </div>
                        <StringListForm title="Add New Stock Category" onAdd={addStockCategory} />
                    </div>
                );
            default:
                return null;
        }
    };
    
    const TabButton: React.FC<{ tabId: Tab, children: React.ReactNode }> = ({ tabId, children }) => (
        <button
            onClick={() => setActiveTab(tabId)}
            className={`px-4 py-2 font-semibold rounded-t-lg transition-colors ${
                activeTab === tabId ? 'bg-white text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:bg-gray-100'
            }`}
        >
            {children}
        </button>
    );

    return (
        <div className="bg-white pt-6 px-6 rounded-xl min-h-full">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Manage Masters</h1>
            
            <div className="mb-4">
                <nav className="-mb-px flex space-x-4 border-b border-gray-200">
                    <TabButton tabId="customers">Customers</TabButton>
                    <TabButton tabId="suppliers">Suppliers</TabButton>
                    <TabButton tabId="groups">Stock Groups</TabButton>
                    <TabButton tabId="categories">Stock Categories</TabButton>
                </nav>
            </div>
            
            <div>{renderContent()}</div>
        </div>
    );
};

export default ManagementPage;