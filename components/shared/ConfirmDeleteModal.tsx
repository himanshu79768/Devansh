import React, { useState, useEffect, useRef } from 'react';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}

const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);

const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({ isOpen, onClose, onConfirm, title, message }) => {
  const [isRendered, setIsRendered] = useState(false);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen) {
        setIsRendered(true);
        setTimeout(() => {
            cancelButtonRef.current?.focus();
        }, 100);
    }
  }, [isOpen]);

  const handleTransitionEnd = () => {
    if (!isOpen) setIsRendered(false);
  };

  const handleConfirmClick = () => {
    onConfirm();
    onClose();
  };

  if (!isRendered) return null;

  return (
    <div 
        className={`fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-xs transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
    >
      <div 
        className={`bg-white rounded-xl shadow-xl p-6 md:p-8 w-full max-w-sm m-4 text-center transition-all duration-300 ease-soft-bounce ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
        onClick={e => e.stopPropagation()}
        onTransitionEnd={handleTransitionEnd}
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 mb-4 animate-subtle-pulse">
            <TrashIcon />
        </div>
        <h2 className="text-xl font-bold text-gray-900">{title}</h2>
        <p className="text-gray-600 mt-2">{message}</p>
        <div className="flex justify-center gap-4 mt-8">
          <button 
            ref={cancelButtonRef}
            type="button" 
            onClick={onClose} 
            className="w-full px-5 py-2.5 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-all transform hover:-translate-y-0.5"
          >
            Cancel
          </button>
          <button 
            type="button" 
            onClick={handleConfirmClick}
            className="w-full px-5 py-2.5 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-all transform hover:-translate-y-0.5 active:scale-95"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;
