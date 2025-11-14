import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';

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
  onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void;
}

const CustomDropdown: React.FC<CustomDropdownProps> = ({ options, value, onChange, placeholder, className, disabled, onAddNew, addNewLabel = "Create New", onFocus }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const selectedOption = useMemo(() => options.find(opt => opt.value === value), [options, value]);

  useEffect(() => {
    if (isOpen) {
        setActiveIndex(value ? options.findIndex(o => o.value === value) : 0);
    } else {
        setActiveIndex(-1);
    }
  }, [isOpen, value, options]);
  
  useEffect(() => {
    if (activeIndex !== -1 && listRef.current) {
        const item = listRef.current.children[activeIndex] as HTMLLIElement;
        if (item) {
            item.scrollIntoView({ block: 'nearest' });
        }
    }
  }, [activeIndex]);

  const handleSelect = useCallback((option: DropdownOption) => {
    onChange(String(option.value));
    setIsOpen(false);
    inputRef.current?.blur();
  }, [onChange]);
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!isOpen) setIsOpen(true);
        setActiveIndex(prev => (prev + 1) % options.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!isOpen) setIsOpen(true);
        setActiveIndex(prev => (prev - 1 + options.length) % options.length);
        break;
      case 'Enter':
        e.preventDefault();
        if (isOpen && activeIndex >= 0 && options[activeIndex]) {
          handleSelect(options[activeIndex]);
        } else if (!isOpen) {
          setIsOpen(true);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        break;
      case 'Tab':
        setIsOpen(false);
        break;
    }
  };

  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsOpen(true);
    if(onFocus) onFocus(e);
  };
  
  const handleBlur = () => {
      setTimeout(() => {
          if (document.activeElement !== inputRef.current && !dropdownRef.current?.contains(document.activeElement)) {
              setIsOpen(false);
          }
      }, 200);
  };

  useEffect(() => {
    const preventScroll = (e: KeyboardEvent) => {
        if (isOpen && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
            e.preventDefault();
        }
    };
    if (document.activeElement === inputRef.current) {
        window.addEventListener('keydown', preventScroll);
    }
    return () => window.removeEventListener('keydown', preventScroll);
  }, [isOpen]);

  return (
    <div className={`relative ${className} no-enter-nav`} ref={dropdownRef} onBlur={handleBlur}>
      <input
        ref={inputRef}
        type="text"
        value={selectedOption ? selectedOption.label : ''}
        readOnly
        onClick={handleInputFocus}
        onFocus={handleInputFocus}
        onKeyDown={handleKeyDown}
        placeholder={placeholder || 'Select...'}
        className="w-full px-3 py-2 bg-gray-100 text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        disabled={disabled}
      />
      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
      </div>

      <div className={`absolute z-20 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg flex flex-col max-h-64 transition-all duration-200 ease-out origin-top ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
          <ul className="flex-1 overflow-y-auto" ref={listRef}>
            {options.length > 0 ? (
              options.map((option, index) => (
                <li
                  key={option.value}
                  className={`px-4 py-2 cursor-pointer hover:bg-blue-50 text-gray-900 ${activeIndex === index ? 'bg-blue-100' : ''}`}
                  onMouseDown={(e) => { e.preventDefault(); handleSelect(option); }}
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

export default CustomDropdown;