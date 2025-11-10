import React, { useEffect, useState } from 'react';
import { useAppContext } from '../../context/AppContext';

const SuccessIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const ErrorIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);


const Toast: React.FC = () => {
  const { toast, hideToast } = useAppContext();
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (toast.show) {
      setIsExiting(false); // Reset exit state for new toasts
      const exitTimer = setTimeout(() => {
        setIsExiting(true); // Trigger exit animation
      }, 2600); // Start animation slightly before hiding

      const hideTimer = setTimeout(() => {
        hideToast();
      }, 3000); // Total visibility duration

      return () => {
        clearTimeout(exitTimer);
        clearTimeout(hideTimer);
      };
    }
  }, [toast.show, toast.message, hideToast]); // Dependency on message resets timers for rapid new toasts

  if (!toast.show) return null;

  const styleClasses = toast.type === 'success' 
    ? 'bg-blue-100 text-blue-800 border border-blue-200' 
    : 'bg-red-100 text-red-800 border border-red-200';
    
  const animationClass = isExiting ? 'animate-toast-out' : 'animate-fade-in-up';

  return (
    <div className={`fixed bottom-8 left-1/2 -translate-x-1/2 ${styleClasses} font-semibold py-3 px-6 rounded-full shadow-lg z-60 flex items-center ${animationClass}`}>
      {toast.type === 'success' ? <SuccessIcon /> : <ErrorIcon />}
      {toast.message}
    </div>
  );
};

export default Toast;