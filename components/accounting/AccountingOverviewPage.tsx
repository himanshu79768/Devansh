import React from 'react';
import { Link } from 'react-router-dom';
import { NAV_LINKS } from '../../constants';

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

const LedgerOverviewPage: React.FC = () => {
  const ledgerNavLinks = NAV_LINKS.find(link => link.name === 'Ledgers')?.subLinks || [];
  
  const transactionLinks = ledgerNavLinks.filter(l => ['All Transactions'].includes(l.name));
  const bookLinks = ledgerNavLinks.filter(l => ['Ledger Book', 'Ledger Statement', 'Manage Ledgers'].includes(l.name));


  return (
    <div className="max-w-md min-h-full">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Ledgers</h1>
      
      <div className="space-y-8">

        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Transactions
          </h2>
          <div className="flex flex-col">
            {transactionLinks.map(link => (
                <NavLink key={link.path} to={link.path}>{link.name}</NavLink>
            ))}
          </div>
        </div>
        
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Books & Management
          </h2>
          <div className="flex flex-col">
            {bookLinks.map(link => (
                <NavLink key={link.path} to={link.path}>{link.name}</NavLink>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default LedgerOverviewPage;