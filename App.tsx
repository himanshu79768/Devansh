import React, { useState, useRef, TouchEvent, CSSProperties, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, useNavigate, Link } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import Dashboard from './components/dashboard/Dashboard';
import InventoryPage from './components/inventory/InventoryPage';
import PurchaseInvoiceForm from './components/purchase/PurchaseInvoiceForm';
import InvoiceForm from './components/billing/InvoiceForm';
import LedgersPage from './components/ledgers/LedgersPage';
import { AppProvider, useAppContext } from './context/AppContext';
import GetStartedPage from './components/setup/GetStartedPage';
import EntityDetailsPage from './components/setup/EntityDetailsPage';
import UserGuidePage from './components/setup/UserGuidePage';
import SalesOverviewPage from './components/sales/SalesOverviewPage';
import PurchaseOverviewPage from './components/purchase/PurchaseOverviewPage';
import InventoryOverviewPage from './components/inventory/InventoryOverviewPage';
import LedgerOverviewPage from './components/accounting/AccountingOverviewPage';
import EntityEditModal from './components/setup/EntityEditModal';
import Toast from './components/shared/Toast';
import StockItemsPage from './components/inventory/StockItemsPage';
import AllInvoicesPage from './components/sales/AllInvoicesPage';
import PurchaseBookPage from './components/purchase/PurchaseBookPage';
import StockCategoriesPage from './components/inventory/StockCategoriesPage';
import UnitOfMeasurementPage from './components/inventory/UnitOfMeasurementPage';
import TransactionsPage from './components/accounting/TransactionsPage';
import LedgerStatementPage from './components/ledgers/LedgerStatementPage';
import StockGroupRegisterPage from './components/inventory/StockGroupRegisterPage';
import StockItemRegisterPage from './components/inventory/StockItemRegisterPage';
import PrivacyPage from './components/privacy/PrivacyPage';
import TermsPage from './components/terms/TermsPage';
import HelpModal from './components/shared/HelpModal';
import SettingsPage from './components/settings/SettingsPage';
import InitializationScreen from './components/setup/InitializationScreen';
import SessionExpiredPage from './components/auth/SessionExpiredPage';
import ConfirmDeleteModal from './components/shared/ConfirmDeleteModal';
import { User } from './types';


// --- User Management Page Component ---
const UserManagementPage: React.FC = () => {
    const { users, currentUser, isAdmin, deleteUser, showToast } = useAppContext();
    const navigate = useNavigate();
    const [userToDelete, setUserToDelete] = useState<User | null>(null);

    useEffect(() => {
        if (!isAdmin) {
            showToast("You don't have permission to access this page.", "error");
            navigate('/settings', { replace: true });
        }
    }, [isAdmin, navigate, showToast]);

    if (!isAdmin) return null;

    const handleDeleteClick = (user: User) => {
        setUserToDelete(user);
    };

    const confirmDelete = () => {
        if (userToDelete) {
            deleteUser(userToDelete.id);
            setUserToDelete(null);
        }
    };

    return (
        <div className="bg-white pt-6 rounded-xl min-h-full">
            <header className="flex items-center gap-4 mb-6">
                <button onClick={() => navigate(-1)} className="p-2 text-gray-700 hover:text-gray-900 rounded-full hover:bg-gray-100 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
            </header>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full bg-white">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User Name</th>
                                <th className="py-3 px-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {users.map(user => (
                                <tr key={user.id} className="hover:bg-gray-50">
                                    <td className="py-4 px-4 font-medium text-gray-900">
                                        {user.name}
                                        {user.id === currentUser?.id && <span className="ml-2 text-xs font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded-full">YOU</span>}
                                        {user.name === 'Himanshu79' && <span className="ml-2 text-xs font-bold text-purple-600 bg-purple-100 px-2 py-1 rounded-full">ADMIN</span>}
                                    </td>
                                    <td className="py-4 px-4 text-right">
                                        {user.name !== 'Himanshu79' && (
                                            <button onClick={() => handleDeleteClick(user)} className="px-3 py-1 text-xs font-semibold text-red-700 bg-red-100 rounded-full hover:bg-red-200">
                                                Remove
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            <ConfirmDeleteModal
                isOpen={!!userToDelete}
                onClose={() => setUserToDelete(null)}
                onConfirm={confirmDelete}
                title="Delete User?"
                message={`Are you sure you want to remove ${userToDelete?.name}? They will be logged out and their account will be deleted.`}
            />
        </div>
    );
};


type SetupStep = 'getStarted' | 'entityDetails' | 'userGuide' | 'complete';

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  return (
    <div key={location.pathname} className="page-fade-in">
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* Sales Routes */}
        <Route path="/sales" element={<SalesOverviewPage />} />
        <Route path="/sales/create-invoice" element={<InvoiceForm />} />
        <Route path="/sales/invoice/view/:id" element={<InvoiceForm />} />
        <Route path="/sales/invoices" element={<AllInvoicesPage />} />
        <Route path="/sales/ledger-book" element={<LedgersPage />} />

        {/* Purchase Routes */}
        <Route path="/purchases" element={<PurchaseOverviewPage />} />
        <Route path="/purchases/add-invoice" element={<PurchaseInvoiceForm />} />
        <Route path="/purchases/invoice/view/:id" element={<PurchaseInvoiceForm />} />
        <Route path="/purchases/purchase-book" element={<PurchaseBookPage />} />
        
        {/* Inventory Routes */}
        <Route path="/inventory" element={<InventoryOverviewPage />} />
        <Route path="/inventory/stock-status" element={<InventoryPage />} />
        <Route path="/inventory/stock-categories" element={<StockCategoriesPage />} />
        <Route path="/inventory/stock-groups" element={<StockItemsPage />} />
        <Route path="/inventory/uom" element={<UnitOfMeasurementPage />} />
        <Route path="/inventory/stock-group-register/:name" element={<StockGroupRegisterPage />} />
        <Route path="/inventory/stock-item-register/:id" element={<StockItemRegisterPage />} />
        <Route path="/inventory/add-group" element={<Navigate to="/inventory/stock-status" state={{ openAddGroupModal: true }} replace />} />


          {/* Ledger Routes */}
        <Route path="/ledgers" element={<LedgerOverviewPage />} />
        <Route path="/ledgers/transactions" element={<TransactionsPage />} />
        <Route path="/ledgers/statement/:id" element={<LedgerStatementPage />} />
        
        {/* Settings Route */}
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/settings/user-management" element={<UserManagementPage />} />

        {/* Privacy Route */}
        <Route path="/privacy" element={<PrivacyPage />} />

        {/* Terms Route */}
        <Route path="/terms" element={<TermsPage />} />

        {/* Old route redirects for bookmark compatibility */}
        <Route path="/purchase" element={<Navigate to="/purchases/add-invoice" replace />} />
        <Route path="/billing/cash" element={<Navigate to="/sales/create-invoice" replace />} />
        <Route path="/billing/credit" element={<Navigate to="/sales/create-invoice" replace />} />
        <Route path="/manage" element={<Navigate to="/sales/ledger-book" replace />} />
        <Route path="/manage/ledgers" element={<Navigate to="/sales/ledger-book" replace />} />
        <Route path="/sales/add-ledger" element={<Navigate to="/sales/ledger-book" replace />} />
        <Route path="/purchases/suppliers" element={<Navigate to="/sales/ledger-book" replace />} />
        <Route path="/purchases/add-supplier" element={<Navigate to="/sales/ledger-book" replace />} />
        <Route path="/purchases/supplier-statement" element={<Navigate to="/sales/ledger-book" replace />} />
      </Routes>
    </div>
  );
};

const MainContent: React.FC = () => {
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const [isHelpModalOpen, setHelpModalOpen] = useState(false);
    const touchStartX = useRef(0);
    const touchEndX = useRef(0);
    const touchStartY = useRef(0);
    const touchEndY = useRef(0);
    const SWIPE_THRESHOLD = 50; // Minimum distance for a swipe
    const navigate = useNavigate();

    useEffect(() => {
        // On app start/restart, always navigate to the dashboard.
        // This is a one-time action when the component mounts.
        navigate('/dashboard', { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleTouchStart = (e: TouchEvent) => {
        touchStartX.current = e.targetTouches[0].clientX;
        touchEndX.current = e.targetTouches[0].clientX; // Reset on new touch
        touchStartY.current = e.targetTouches[0].clientY;
        touchEndY.current = e.targetTouches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
        touchEndX.current = e.targetTouches[0].clientX;
        touchEndY.current = e.targetTouches[0].clientY;
    };

    const handleTouchEnd = () => {
        const swipeDistanceX = touchEndX.current - touchStartX.current;
        const swipeDistanceY = touchEndY.current - touchStartY.current;
        
        // Only trigger sidebar if the swipe is more horizontal than vertical
        if (Math.abs(swipeDistanceX) > Math.abs(swipeDistanceY)) {
            // Swipe right to open
            if (swipeDistanceX > SWIPE_THRESHOLD && !isSidebarOpen) {
                setSidebarOpen(true);
            }
    
            // Swipe left to close from anywhere
            if (swipeDistanceX < -SWIPE_THRESHOLD && isSidebarOpen) {
                setSidebarOpen(false);
            }
        }
    };

    return (
        <div 
            className="flex h-full bg-white font-sans"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            <Sidebar 
                isOpen={isSidebarOpen} 
                setOpen={setSidebarOpen} 
                onHelpClick={() => setHelpModalOpen(true)}
            />
            <div className="flex-1 flex flex-col overflow-y-auto lg:ml-64 overscroll-y-contain">
                <Header 
                  isOpen={isSidebarOpen} 
                  setOpen={setSidebarOpen} 
                />
                <main className="flex-1 bg-white px-4 md:px-6 lg:px-8 relative pb-24 overscroll-y-contain">
                    <AnimatedRoutes />
                </main>
            </div>
             <HelpModal 
                isOpen={isHelpModalOpen} 
                onClose={() => setHelpModalOpen(false)} 
            />
        </div>
    );
};

const AppUI: React.FC = () => {
  const { appSettings, isLoggedOut } = useAppContext();
  const [setupStep, setSetupStep] = useState<SetupStep>(() => {
    try {
      const savedStep = localStorage.getItem('setupStep');
      if (savedStep === 'getStarted' || savedStep === 'entityDetails' || savedStep === 'userGuide' || savedStep === 'complete') {
        return savedStep;
      }
      return 'getStarted';
    } catch (error) {
      console.error("Could not access localStorage: ", error);
      return 'getStarted';
    }
  });
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [showInitScreen, setShowInitScreen] = useState(false);


  useEffect(() => {
    const applyFontSize = () => {
      const sizeToApply = appSettings.fontSize;
      
      document.documentElement.classList.remove('font-size-small', 'font-size-medium', 'font-size-large');
      document.documentElement.classList.add(`font-size-${sizeToApply}`);
    };

    applyFontSize(); // Apply on mount and when settings change

    window.addEventListener('resize', applyFontSize);
    return () => {
      window.removeEventListener('resize', applyFontSize);
    };
  }, [appSettings.fontSize]);

  const handleGetStartedComplete = () => {
    try {
      localStorage.setItem('setupStep', 'entityDetails');
      setSetupStep('entityDetails');
    } catch (error) {
      console.error("Could not write to localStorage: ", error);
      setSetupStep('entityDetails');
    }
  };
  
  const handleEntitySetupComplete = () => {
    try {
      localStorage.setItem('setupStep', 'userGuide');
      setSetupStep('userGuide');
    } catch (error) {
      console.error("Could not write to localStorage: ", error);
      setSetupStep('userGuide');
    }
  };

  const handleUserGuideComplete = () => {
    setShowInitScreen(true);
    setTimeout(() => {
        try {
            localStorage.setItem('setupStep', 'complete');
            setSetupStep('complete');
        } catch (error) {
            console.error("Could not write to localStorage: ", error);
            setSetupStep('complete');
        } finally {
            setShowInitScreen(false);
        }
    }, 1500); // Show init screen for 1.5 seconds
  };
  
  const handleGoBackToGetStarted = () => {
    setSetupStep('getStarted');
  }

  const handleGoBackToEntityDetails = () => {
    setSetupStep('entityDetails');
  }

  const getSetupTransformClass = () => {
    switch (setupStep) {
      case 'getStarted':
        return 'translate-x-0';
      case 'entityDetails':
        return '-translate-x-[33.3333%]';
      case 'userGuide':
        return '-translate-x-[66.6666%]';
      default:
        return '-translate-x-[66.6666%]';
    }
  };

  if (isLoggedOut) {
    return <SessionExpiredPage />;
  }

  return (
    <div className="h-full w-full overflow-hidden bg-white">
      
      {showInitScreen && <InitializationScreen />}
      
      <div className={`absolute inset-0 transition-opacity duration-700 ease-spring ${setupStep === 'complete' ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        <div className={`flex h-full w-[300%] ${getSetupTransformClass()} transition-transform duration-700 ease-soft-bounce`}>
          <div className="h-full w-1/3 shrink-0">
            <GetStartedPage onSetupComplete={handleGetStartedComplete} />
          </div>
          <div className="h-full w-1/3 shrink-0">
            <EntityDetailsPage 
              onNext={handleEntitySetupComplete} 
              onBack={handleGoBackToGetStarted}
              onEditRequest={() => setIsEditModalOpen(true)}
            />
          </div>
          <div className="h-full w-1/3 shrink-0">
            <UserGuidePage
                onNext={handleUserGuideComplete}
                onBack={handleGoBackToEntityDetails}
            />
          </div>
        </div>
      </div>
      
      <div className={`absolute inset-0 transition-opacity duration-700 ease-spring ${setupStep === 'complete' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <HashRouter>
            <MainContent />
        </HashRouter>
      </div>

      <EntityEditModal 
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
      />
      <Toast />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppUI />
    </AppProvider>
  );
};

export default App;