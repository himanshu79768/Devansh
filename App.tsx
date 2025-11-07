import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import Dashboard from './components/dashboard/Dashboard';
import InventoryPage from './components/inventory/InventoryPage';
import PurchaseInvoiceForm from './components/purchase/PurchaseInvoiceForm';
import InvoiceForm from './components/billing/InvoiceForm';
import LedgersPage from './components/ledgers/LedgersPage';
import ReportsPage from './components/reports/ReportsPage';
import { AppProvider } from './context/AppContext';
import ManagementPage from './components/manage/ManagementPage';
import GetStartedPage from './components/setup/GetStartedPage';
import EntityDetailsPage from './components/setup/EntityDetailsPage';
import SalesOverviewPage from './components/sales/SalesOverviewPage';

type SetupStep = 'getStarted' | 'entityDetails' | 'complete';

const PlaceholderPage: React.FC<{ title: string }> = ({ title }) => (
  <div className="flex items-center justify-center h-full text-center bg-white p-6 rounded-xl border border-gray-200">
    <div>
      <h1 className="text-3xl font-bold text-gray-800">{title}</h1>
      <p className="mt-2 text-gray-500">This page is under construction.</p>
    </div>
  </div>
);

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  return (
    <div key={location.pathname} className="page-fade-in h-full">
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* Sales Routes */}
        <Route path="/sales" element={<SalesOverviewPage />} />
        <Route path="/sales/cash-invoice" element={<InvoiceForm invoiceType="cash" />} />
        <Route path="/sales/credit-invoice" element={<InvoiceForm invoiceType="credit" />} />
        <Route path="/sales/invoices" element={<PlaceholderPage title="Invoices" />} />
        <Route path="/sales/credit-notes" element={<PlaceholderPage title="Credit Notes" />} />
        <Route path="/sales/ledger-statement" element={<PlaceholderPage title="Ledger Statement" />} />
        <Route path="/sales/ledger-book" element={<LedgersPage />} />
        <Route path="/sales/add-ledger" element={<ManagementPage />} />

        {/* Purchase Routes */}
        <Route path="/purchases" element={<PlaceholderPage title="Purchases Overview" />} />
        <Route path="/purchases/add-invoice" element={<PurchaseInvoiceForm />} />
        <Route path="/purchases/purchase-book" element={<PlaceholderPage title="Purchase Book" />} />
        <Route path="/purchases/debit-notes" element={<PlaceholderPage title="Debit Notes" />} />
        <Route path="/purchases/supplier-statement" element={<PlaceholderPage title="Supplier Statement" />} />
        <Route path="/purchases/suppliers" element={<ManagementPage />} />
        <Route path="/purchases/add-supplier" element={<ManagementPage />} />

        {/* Inventory Routes */}
        <Route path="/inventory" element={<PlaceholderPage title="Inventory Overview" />} />
        <Route path="/inventory/stock-status" element={<InventoryPage />} />
        <Route path="/inventory/stock-reports" element={<PlaceholderPage title="Stock Reports" />} />
        <Route path="/inventory/stock-groups" element={<ManagementPage />} />
        <Route path="/inventory/stock-items" element={<InventoryPage />} />
        <Route path="/inventory/uom" element={<PlaceholderPage title="Unit of Measurement" />} />

          {/* Accounting Routes */}
        <Route path="/accounting" element={<PlaceholderPage title="Accounting Overview" />} />
        <Route path="/accounting/chart-of-accounts" element={<PlaceholderPage title="Charts of Accounts" />} />
        <Route path="/accounting/transactions" element={<PlaceholderPage title="Transactions" />} />
        
        {/* Reports Routes */}
        <Route path="/reports" element={<PlaceholderPage title="Reports Overview" />} />
        <Route path="/reports/sales" element={<ReportsPage />} />
        <Route path="/reports/purchase" element={<ReportsPage />} />
        <Route path="/reports/stock" element={<ReportsPage />} />
        
        {/* Settings Route */}
        <Route path="/settings" element={<PlaceholderPage title="Settings" />} />

        {/* Old route redirects for bookmark compatibility */}
        <Route path="/purchase" element={<Navigate to="/purchases/add-invoice" replace />} />
        <Route path="/billing/cash" element={<Navigate to="/sales/cash-invoice" replace />} />
        <Route path="/billing/credit" element={<Navigate to="/sales/credit-invoice" replace />} />
        <Route path="/ledgers" element={<Navigate to="/sales/ledger-book" replace />} />
        <Route path="/manage" element={<Navigate to="/sales/add-ledger" replace />} />
      </Routes>
    </div>
  );
};


const App: React.FC = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [setupStep, setSetupStep] = useState<SetupStep>(() => {
    try {
      const savedStep = localStorage.getItem('setupStep');
      // Validate that savedStep is one of the allowed values
      if (savedStep === 'getStarted' || savedStep === 'entityDetails' || savedStep === 'complete') {
        return savedStep;
      }
      return 'getStarted';
    } catch (error) {
      console.error("Could not access localStorage: ", error);
      return 'getStarted';
    }
  });

  const handleGetStartedComplete = () => {
    try {
      localStorage.setItem('setupStep', 'entityDetails');
      setSetupStep('entityDetails');
    } catch (error) {
      console.error("Could not write to localStorage: ", error);
      // Allow user to proceed for the current session even if localStorage fails
      setSetupStep('entityDetails');
    }
  };
  
  const handleEntitySetupComplete = () => {
    try {
      localStorage.setItem('setupStep', 'complete');
      setSetupStep('complete');
    } catch (error) {
      console.error("Could not write to localStorage: ", error);
      // Allow user to proceed for the current session even if localStorage fails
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
        // When complete, it doesn't matter as it will be faded out, but keep it on the last step.
        return '-translate-x-1/2';
    }
  };

  return (
    <AppProvider>
      <div className="relative h-screen w-full overflow-hidden bg-[#FFFFFD]">
        
        {/* Setup Container: Handles Get Started and Entity Details with a slide transition */}
        <div className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${setupStep === 'complete' ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
          <div className={`flex h-full w-[200%] ${getSetupTransformClass()} transition-transform duration-500 ease-in-out`}>
            {/* Panel 1: Get Started */}
            <div className="h-screen w-1/2 shrink-0">
              <GetStartedPage onSetupComplete={handleGetStartedComplete} />
            </div>
            
            {/* Panel 2: Entity Details */}
            <div className="h-screen w-1/2 shrink-0">
              <EntityDetailsPage onNext={handleEntitySetupComplete} onBack={handleGoBackToGetStarted} />
            </div>
          </div>
        </div>
        
        {/* Main App Container: Fades in when setup is complete */}
        <div className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${setupStep === 'complete' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
          <HashRouter>
            <div className="flex h-full bg-[#FFFFFD] font-sans">
              <Sidebar isOpen={isSidebarOpen} setOpen={setSidebarOpen} />
              <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-[#FFFFFD] p-4 md:p-6 lg:p-10 relative">
                  <button
                    onClick={() => setSidebarOpen(!isSidebarOpen)}
                    className="text-gray-600 bg-transparent hover:bg-gray-100 focus:outline-none lg:hidden absolute top-6 left-6 z-10 p-2 rounded-md"
                    aria-label="Open sidebar"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M4 6H20M4 12H20M4 18H11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <AnimatedRoutes />
                </main>
              </div>
            </div>
          </HashRouter>
        </div>
      </div>
    </AppProvider>
  );
};

export default App;