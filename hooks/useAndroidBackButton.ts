import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export const useAndroidBackButton = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleBackButton = (event: Event) => {
      event.preventDefault();
      
      const isRootPath = location.pathname === '/' || location.pathname === '/dashboard';
      
      if (!isRootPath && window.history.length > 1) {
        navigate(-1);
      }
    };

    window.addEventListener('android-back-button', handleBackButton);

    return () => {
      window.removeEventListener('android-back-button', handleBackButton);
    };
  }, [navigate, location]);
};
