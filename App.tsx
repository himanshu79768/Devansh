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
              <div className="flex-1 flex flex-col overflow-hidden">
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
        </div>
      </div>
    </AppProvider>
  );
};

export default App;
