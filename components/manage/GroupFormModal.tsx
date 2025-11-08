import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';

interface GroupFormModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GroupFormModal: React.FC<GroupFormModalProps> = ({ isOpen, onClose }) => {
    const { addCustomerGroup } = useAppContext();
    const [groupName, setGroupName] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (groupName.trim()) {
            addCustomerGroup(groupName.trim());
            onClose();
            setGroupName('');
        }
    };

    if (!isOpen) return null;
    
    const inputStyle = "w-full px-3 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";

    return (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/20 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-xl shadow-xl p-6 md:p-8 w-full max-w-sm" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Add New Group</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input name="groupName" value={groupName} onChange={(e) => setGroupName(e.target.value)} placeholder="e.g., Retail, Wholesale" className={inputStyle} required autoFocus />
                     <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="px-5 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
                        <button type="submit" className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">Save Group</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default GroupFormModal;