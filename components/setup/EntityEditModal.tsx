import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAppContext } from '../../context/AppContext';
import { EntityDetails } from '../../types';
import { useHotkeys } from '../../App';

interface EntityEditModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const InputField = React.forwardRef<HTMLInputElement | HTMLTextAreaElement, React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> & { as?: 'input' | 'textarea' }>((props, ref) => {
    const { as = 'input', ...rest } = props;
    const inputRef = ref as React.Ref<HTMLInputElement>;
    const textareaRef = ref as React.Ref<HTMLTextAreaElement>;
    const baseClasses = "w-full bg-gray-100 text-[#2b1f13] placeholder:text-[#2b1f13]/60 font-medium py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0f3a29]/50";
    if (as === 'textarea') {
        return <textarea {...rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>} ref={textareaRef} className={baseClasses} />;
    }
    return <input {...rest as React.InputHTMLAttributes<HTMLInputElement>} ref={inputRef} className={baseClasses} />;
});


const EntityEditModal: React.FC<EntityEditModalProps> = ({ isOpen, onClose }) => {
  const { entityDetails, updateEntityDetails } = useAppContext();
  const [formData, setFormData] = useState<EntityDetails>(entityDetails);
  const firstInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const hotkeys = useHotkeys();

  useEffect(() => {
    if (isOpen) {
      setFormData(entityDetails);
      setTimeout(() => {
          firstInputRef.current?.focus();
      }, 100);
    }
  }, [entityDetails, isOpen]);

  const handleSave = useCallback(() => {
    if (formRef.current) {
        formRef.current.requestSubmit();
    }
  }, []);

  useEffect(() => {
    if (isOpen && hotkeys) {
        hotkeys.registerSave(handleSave, 'entity-edit-modal');
        return () => hotkeys.unregisterSave('entity-edit-modal');
    }
  }, [isOpen, hotkeys, handleSave]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateEntityDetails(formData);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === 'Enter') {
        const target = e.target as HTMLElement;
        if (target.tagName !== 'TEXTAREA' && target.tagName !== 'BUTTON') {
            e.preventDefault();
            const form = e.currentTarget;
            const focusable = Array.from(
                form.querySelectorAll('input, textarea, select, button')
            ).filter(
                (el: any) => !el.disabled && el.tabIndex !== -1 && el.offsetParent !== null
            ) as HTMLElement[];

            const index = focusable.indexOf(target);
            if (index > -1 && index < focusable.length - 1) {
                focusable[index + 1].focus();
            }
        }
    }
  };

  return (
    <div 
        className={`fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-xs transition-opacity duration-300 ease-in-out ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
    >
      <div 
        className={`bg-white/95 rounded-xl shadow-2xl p-6 w-full max-w-md m-4 transition-all duration-300 ease-soft-bounce ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold text-[#2b1f13] mb-6 text-center">Edit Entity Details</h2>
        <form ref={formRef} onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="space-y-3">
            <div>
                <label className="text-sm font-semibold text-[#2b1f13]/80 ml-1 mb-1 block">Business Name</label>
                <InputField name="name" value={formData.name} onChange={handleChange} ref={firstInputRef} required />
            </div>
             <div>
                <label className="text-sm font-semibold text-[#2b1f13]/80 ml-1 mb-1 block">Address</label>
                <InputField as="textarea" name="address" value={formData.address} onChange={handleChange} rows={2} />
            </div>
            <div>
                <label className="text-sm font-semibold text-[#2b1f13]/80 ml-1 mb-1 block">GSTIN</label>
                <InputField name="gstin" value={formData.gstin} onChange={handleChange} />
            </div>
            <div>
                <label className="text-sm font-semibold text-[#2b1f13]/80 ml-1 mb-1 block">PAN</label>
                <InputField name="pan" value={formData.pan || ''} onChange={handleChange} />
            </div>
            <div>
                <label className="text-sm font-semibold text-[#2b1f13]/80 ml-1 mb-1 block">Phone</label>
                <InputField name="phone" value={formData.phone} onChange={handleChange} />
            </div>
             <div>
                <label className="text-sm font-semibold text-[#2b1f13]/80 ml-1 mb-1 block">Email</label>
                <InputField name="email" type="email" value={formData.email} onChange={handleChange} />
            </div>
            <div>
                <label className="text-sm font-semibold text-[#2b1f13]/80 ml-1 mb-1 block">UPI ID</label>
                <InputField name="upiId" value={formData.upiId || ''} onChange={handleChange} placeholder="your-business-id@upi" />
            </div>
            <div>
                <label className="text-sm font-semibold text-[#2b1f13]/80 ml-1 mb-1 block">Vehicle No.</label>
                <InputField name="vehicleNumber" value={formData.vehicleNumber || ''} onChange={handleChange} placeholder="e.g., GA 01 AB 1234" />
            </div>

            <div className="flex justify-end gap-4 pt-4">
                <button 
                    type="button" 
                    onClick={onClose} 
                    className="px-6 py-3 bg-white/50 text-[#2b1f13] font-bold rounded-full hover:bg-white/80 transition-colors"
                >
                    Cancel
                </button>
                <button 
                    type="submit" 
                    className="px-6 py-3 bg-[#0f3a29] text-white font-bold rounded-full hover:bg-[#0f3a29]/90 transition-colors"
                >
                    Save Changes
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default EntityEditModal;