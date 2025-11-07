import React from 'react';
import { Link } from 'react-router-dom';

const ArrowIcon = () => (
  <svg className="w-4 h-4 text-gray-500 group-hover:text-gray-800 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
  </svg>
);

const NavLink: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => (
  <Link to={to} className="group inline-flex items-center gap-3 py-3 text-gray-700 hover:text-gray-900 transition-colors">
    <span className="text-base">{children}</span>
    <ArrowIcon />
  </Link>
);

const SalesOverviewPage: React.FC = () => {
  return (
    <div className="max-w-md min-h-full">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Sales</h1>
      
      <div className="space-y-8">

        {/* Invoicing Section */}
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Invoicing
          </h2>
          <div className="flex flex-col">
            <NavLink to="/sales/cash-invoice">Cash Invoice</NavLink>
            <NavLink to="/sales/credit-invoice">Credit Invoice</NavLink>
            <NavLink to="/sales/invoices">All Invoices</NavLink>
            <NavLink to="/sales/credit-notes">Credit Notes</NavLink>
          </div>
        </div>

        {/* Ledgers Section */}
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Ledgers
          </h2>
          <div className="flex flex-col">
            <NavLink to="/sales/ledger-statement">Ledger Statement</NavLink>
            <NavLink to="/sales/ledger-book">Ledger Book</NavLink>
            <NavLink to="/sales/add-ledger">Manage Ledgers</NavLink>
          </div>
        </div>

      </div>
    </div>
  );
};

export default SalesOverviewPage;