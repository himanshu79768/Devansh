import React, { useState, useRef, TouchEvent, CSSProperties, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import Dashboard from './components/dashboard/Dashboard';
import InventoryPage from './components/inventory/InventoryPage';
import PurchaseInvoiceForm from './components/purchase/PurchaseInvoiceForm';
import InvoiceForm from './components/billing/InvoiceForm';
import LedgersPage from './components/ledgers/LedgersPage';
import { AppProvider, useAppContext } from './context/AppContext';
import ManagementPage from './components/manage/ManagementPage';
import GetStartedPage from './components/setup/GetStartedPage';
import EntityDetailsPage from './components/setup/EntityDetailsPage';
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

type SetupStep = 'getStarted' | 'entityDetails' | 'complete';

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
        <Route path="/manage/ledgers" element={<ManagementPage />} />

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

          {/* Ledger Routes */}
        <Route path="/ledgers" element={<LedgerOverviewPage />} />
        <Route path="/ledgers/transactions" element={<TransactionsPage />} />
        <Route path="/ledgers/statement/:id" element={<LedgerStatementPage />} />
        
        {/* Settings Route */}
        <Route path="/settings" element={<SettingsPage />} />

        {/* Privacy Route */}
        <Route path="/privacy" element={<PrivacyPage />} />

        {/* Terms Route */}
        <Route path="/terms" element={<TermsPage />} />

        {/* Old route redirects for bookmark compatibility */}
        <Route path="/purchase" element={<Navigate to="/purchases/add-invoice" replace />} />
        <Route path="/billing/cash" element={<Navigate to="/sales/create-invoice" replace />} />
        <Route path="/billing/credit" element={<Navigate to="/sales/create-invoice" replace />} />
        <Route path="/manage" element={<Navigate to="/manage/ledgers" replace />} />
        <Route path="/sales/add-ledger" element={<Navigate to="/manage/ledgers" replace />} />
        <Route path="/purchases/suppliers" element={<Navigate to="/sales/ledger-book" replace />} />
        <Route path="/purchases/add-supplier" element={<Navigate to="/manage/ledgers" replace />} />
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
    const isScrollingContent = useRef(false);
    const SWIPE_THRESHOLD = 50; // Minimum distance for a swipe
    const navigate = useNavigate();

    useEffect(() => {
        const sessionStarted = sessionStorage.getItem('app_session_started');
        if (!sessionStarted) {
            sessionStorage.setItem('app_session_started', 'true');
            navigate('/dashboard', { replace: true });
        }
    }, [navigate]);

    const handleTouchStart = (e: TouchEvent) => {
        touchStartX.current = e.targetTouches[0].clientX;
        touchEndX.current = e.targetTouches[0].clientX; // Reset on new touch
        touchStartY.current = e.targetTouches[0].clientY;
        touchEndY.current = e.targetTouches[0].clientY;

        // Check if touch starts inside a horizontally scrollable element
        let target = e.target as HTMLElement | null;
        isScrollingContent.current = false;
        while (target && target !== e.currentTarget) {
            if (target.scrollWidth > target.clientWidth) {
                isScrollingContent.current = true;
                break;
            }
            target = target.parentElement;
        }
    };

    const handleTouchMove = (e: TouchEvent) => {
        touchEndX.current = e.targetTouches[0].clientX;
        touchEndY.current = e.targetTouches[0].clientY;
    };

    const handleTouchEnd = () => {
        // If the touch was inside a horizontally scrollable area, don't trigger the sidebar
        if (isScrollingContent.current) {
            isScrollingContent.current = false; // Reset for the next touch
            return;
        }
        
        const swipeDistanceX = touchEndX.current - touchStartX.current;
        const swipeDistanceY = touchEndY.current - touchStartY.current;
        
        // Only trigger sidebar if the swipe is more horizontal than vertical
        if (Math.abs(swipeDistanceX) > Math.abs(swipeDistanceY)) {
            // Swipe right to open
            if (swipeDistanceX > SWIPE_THRESHOLD && !isSidebarOpen) {
                setSidebarOpen(true);
            }
    
            // Swipe left to close
            if (swipeDistanceX < -SWIPE_THRESHOLD && isSidebarOpen) {
                setSidebarOpen(false);
            }
        }
        
        isScrollingContent.current = false; // Always reset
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
            <div className="flex-1 flex flex-col overflow-y-auto lg:ml-64">
                <Header 
                  isOpen={isSidebarOpen} 
                  setOpen={setSidebarOpen} 
                />
                <main className="flex-1 bg-white px-4 md:px-6 lg:px-8 relative">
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
  const { appSettings } = useAppContext();
  const [setupStep, setSetupStep] = useState<SetupStep>(() => {
    try {
      const savedStep = localStorage.getItem('setupStep');
      if (savedStep === 'getStarted' || savedStep === 'entityDetails' || savedStep === 'complete') {
        return savedStep;
      }
      return 'getStarted';
    } catch (error) {
      console.error("Could not access localStorage: ", error);
      return 'getStarted';
    }
  });
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.remove('font-size-small', 'font-size-medium', 'font-size-large');
    document.documentElement.classList.add(`font-size-${appSettings.fontSize}`);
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
      localStorage.setItem('setupStep', 'complete');
      setSetupStep('complete');
    } catch (error) {
      console.error("Could not write to localStorage: ", error);
      setSetupStep('complete');
    }
  };
  
  const handleGoBackToGetStarted = () => {
    setSetupStep('getStarted');
  }

  const getSetupTransformClass = () => {
    switch (setupStep) {
      case 'getStarted':
        return 'translate-x-0';
      case 'entityDetails':
        return '-translate-x-1/2';
      default:
        return '-translate-x-1/2';
    }
  };

  const appStyle: CSSProperties = {
    transform: 'scale(0.9)',
    transformOrigin: 'top left',
    width: 'calc(100vw / 0.9)',
    height: 'calc(100vh / 0.9)',
  };

  return (
    <div style={appStyle}>
      <div className="relative h-full w-full overflow-hidden bg-white">
        
        <div className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${setupStep === 'complete' ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
          <div className={`flex h-full w-[200%] ${getSetupTransformClass()} transition-transform duration-500 ease-in-out`}>
            <div className="h-full w-1/2 shrink-0">
              <GetStartedPage onSetupComplete={handleGetStartedComplete} />
            </div>
            <div className="h-full w-1/2 shrink-0">
              <EntityDetailsPage 
                onNext={handleEntitySetupComplete} 
                onBack={handleGoBackToGetStarted}
                onEditRequest={() => setIsEditModalOpen(true)}
              />
            </div>
          </div>
        </div>
        
        <div className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${setupStep === 'complete' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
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