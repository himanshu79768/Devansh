import React, { useState, useEffect, useRef } from 'react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SupportIcon: React.FC<{ className?: string }> = ({ className = 'h-12 w-12' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
);

const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  const [isRendered, setIsRendered] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen) {
        setIsRendered(true);
        setTimeout(() => {
            closeButtonRef.current?.focus();
        }, 100);
    }
  }, [isOpen]);

  const handleTransitionEnd = () => {
    if (!isOpen) setIsRendered(false);
  };

  if (!isRendered) return null;

  return (
    <div
      className={`fixed inset-0 z-60 flex items-center justify-center bg-black/20 backdrop-blur-xs transition-opacity duration-200 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
    >
      <div
        className={`bg-white rounded-xl shadow-xl p-6 md:p-8 w-full max-w-sm m-4 text-center transition-all duration-200 ease-out ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
        onClick={e => e.stopPropagation()}
        onTransitionEnd={handleTransitionEnd}
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 mb-4">
            <SupportIcon className="h-10 w-10 text-blue-600" />
        </div>
        <h2 id="help-modal-title" className="text-xl font-bold text-gray-900">Help & Support</h2>
        <p className="text-gray-600 mt-2">
            For any assistance, bugs, or feature requests, please contact the developer directly.
        </p>

        <div className="text-left mt-6 space-y-3">
            <div className="flex items-center">
                <span className="font-semibold text-gray-700 w-20">Admin:</span>
                <span className="text-gray-900 font-medium">Himanshu</span>
            </div>
            <div className="flex items-center">
                <span className="font-semibold text-gray-700 w-20">Phone:</span>
                <a href="tel:9216153546" className="text-blue-600 hover:underline font-medium">9216153546</a>
            </div>
            <div className="flex items-center">
                <span className="font-semibold text-gray-700 w-20">Email:</span>
                <a href="mailto:boranahiman45@gmail.com" className="text-blue-600 hover:underline font-medium break-all">boranahiman45@gmail.com</a>
            </div>
        </div>

        <div className="mt-8">
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="w-full px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default HelpModal;
