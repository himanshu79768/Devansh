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

const App: React.FC = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isSetupComplete, setIsSetupComplete] = useState(() => {
    try {
      return localStorage.getItem('isSetupComplete') === 'true';
    } catch (error) {
      console.error("Could not access localStorage: ", error);
      return false;
    }
  });

  const handleSetupComplete = () => {
    try {
      localStorage.setItem('isSetupComplete', 'true');
      setIsSetupComplete(true);
    } catch (error) {
      console.error("Could not write to localStorage: ", error);
      // Allow user to proceed for the current session even if localStorage fails
      setIsSetupComplete(true);
    }
  };

  if (!isSetupComplete) {
    return (
      <AppProvider>
        <GetStartedPage onSetupComplete={handleSetupComplete} />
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