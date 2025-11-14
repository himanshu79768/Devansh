import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAppContext } from '../../context/AppContext';
import { useHotkeys } from '../../App';

interface UnitFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (oldName: string | undefined, newUnit: { name: string; alias?: string; }) => void;
  unitToEdit?: { name: string; alias?: string; };
}

const UnitFormModal: React.FC<UnitFormModalProps> = ({ isOpen, onClose, onSave, unitToEdit }) => {
    const { addUnit } = useAppContext();
    const [unit, setUnit] = useState({ name: '', alias: '' });
    const firstInputRef = useRef<HTMLInputElement>(null);
    const formRef = useRef<HTMLFormElement>(null);
    const hotkeys = useHotkeys();

    useEffect(() => {
        if (isOpen) {
            setUnit({
                name: unitToEdit?.name || '',
                alias: unitToEdit?.alias || ''
            });
            setTimeout(() => {
                firstInputRef.current?.focus();
            }, 100);
        }
    }, [isOpen, unitToEdit]);

    const handleSave = useCallback(() => {
        if (formRef.current) {
            formRef.current.requestSubmit();
        }
    }, []);
    
    useEffect(() => {
        if (isOpen && hotkeys) {
            hotkeys.registerSave(handleSave, 'unit-form-modal');
            return () => {
                hotkeys.unregisterSave('unit-form-modal');
            };
        }
    }, [isOpen, hotkeys, handleSave]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setUnit(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedUnit = {
            name: unit.name.trim(),
            alias: unit.alias.trim()
        };
        if (trimmedUnit.name) {
            if (onSave) {
                onSave(unitToEdit?.name, trimmedUnit);
            } else {
                addUnit(trimmedUnit);
            }
            onClose();
        }
    };
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
        if (e.key === 'Enter') {
            const target = e.target as HTMLElement;
            if (target.tagName !== 'BUTTON') {
                e.preventDefault();
                const form = e.currentTarget;
                const focusable = Array.from(
                    form.querySelectorAll('input, textarea, select, button')
                ).filter(
                    (el: any) => !el.disabled && el.offsetParent !== null
                ) as HTMLElement[];

                const index = focusable.indexOf(target);
                if (index > -1 && index < focusable.length - 1) {
                    focusable[index + 1].focus();
                } else if (index === focusable.length - 1) {
                    handleSave();
                }
            }
        }
    };

    if (!isOpen) return null;
    
    const inputStyle = "w-full px-3 py-2 bg-gray-100 text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-xs" onClick={onClose}>
            <div className="bg-white rounded-xl shadow-xl p-6 md:p-8 w-full max-w-sm" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">{unitToEdit ? 'Edit Unit' : 'Create New Unit'}</h2>
                <form ref={formRef} onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="space-y-4">
                    <div>
                        <label htmlFor="unit-name" className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Unit Name (Short Form)</label>
                        <input
                            id="unit-name"
                            name="name"
                            value={unit.name}
                            onChange={handleChange}
                            placeholder="e.g., PCS, BOX, SQFT"
                            className={inputStyle}
                            ref={firstInputRef}
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="unit-alias" className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Alias (Full Form - Optional)</label>
                        <input
                            id="unit-alias"
                            name="alias"
                            value={unit.alias}
                            onChange={handleChange}
                            placeholder="e.g., Pieces, Box, Square Feet"
                            className={inputStyle}
                        />
                    </div>
                     <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="px-5 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
                        <button type="submit" className="px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UnitFormModal;