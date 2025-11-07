import React, { useEffect, useState } from 'react';
import { useAppContext } from '../../context/AppContext';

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
    <div className={`fixed bottom-5 left-1/2 -translate-x-1/2 ${styleClasses} font-semibold py-3 px-6 rounded-full shadow-lg z-50 ${animationClass}`}>
      {toast.message}
    </div>
  );
};

export default Toast;