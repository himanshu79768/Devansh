import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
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

type SetupStep = 'getStarted' | 'entityDetails' | 'complete';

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

  if (setupStep !== 'complete') {
    return (
      <AppProvider>
        <div className="relative min-h-screen w-full overflow-hidden bg-[#FFFFFD]">
            {/* Get Started Page Container */}
            <div className={`absolute top-0 left-0 h-full w-full transition-transform duration-500 ease-in-out ${setupStep === 'getStarted' ? 'translate-x-0' : '-translate-x-full'}`}>
                <GetStartedPage onSetupComplete={handleGetStartedComplete} />
            </div>
            {/* Entity Details Page Container */}
            <div className={`absolute top-0 left-0 h-full w-full transition-transform duration-500 ease-in-out ${setupStep === 'getStarted' ? 'translate-x-full' : 'translate-x-0'}`}>
                <EntityDetailsPage onNext={handleEntitySetupComplete} onBack={handleGoBackToGetStarted} />
            </div>
        </div>
      </AppProvider>
    );
  }

  return (
    <AppProvider>
      <HashRouter>
        <div className="flex h-screen bg-gray-50 font-sans">
          <Sidebar isOpen={isSidebarOpen} setOpen={setSidebarOpen} />
          <div className="flex-1 flex flex-col overflow-hidden">
            <main className="flex-1 overflow-x-hidden overflow-y-auto bg-white p-4 md:p-6 lg:p-10 relative">
               <button
                  onClick={() => setSidebarOpen(!isSidebarOpen)}
                  className="text-gray-500 focus:outline-none lg:hidden absolute top-5 left-5 z-10 bg-white p-2 rounded-full shadow"
                  aria-label="Open sidebar"
                >
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4 6H20M4 12H20M4 18H11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/inventory" element={<InventoryPage />} />
                <Route path="/purchase" element={<PurchaseInvoiceForm />} />
                <Route path="/billing/cash" element={<InvoiceForm invoiceType="cash" />} />
                <Route path="/billing/credit" element={<InvoiceForm invoiceType="credit" />} />
                <Route path="/ledgers" element={<LedgersPage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/manage" element={<ManagementPage />} />
              </Routes>
            </main>
          </div>
        </div>
      </HashRouter>
    </AppProvider>
  );
};

export default App;