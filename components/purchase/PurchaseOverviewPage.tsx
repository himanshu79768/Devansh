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

const PurchaseOverviewPage: React.FC = () => {
  const purchaseLinks = NAV_LINKS.find(link => link.name === 'Purchases')?.subLinks || [];
  
  const purchasingLinks = purchaseLinks.filter(l => ['Add Invoice', 'Purchase Book', 'Debit Notes'].includes(l.name));
  const supplierLinks = purchaseLinks.filter(l => ['Supplier Statement', 'Suppliers', 'Add Suppliers'].includes(l.name));

  return (
    <div className="max-w-md min-h-full">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Purchases</h1>
      
      <div className="space-y-8">

        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Purchasing
          </h2>
          <div className="flex flex-col">
            {purchasingLinks.map(link => (
                <NavLink key={link.path} to={link.path}>{link.name}</NavLink>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Suppliers
          </h2>
          <div className="flex flex-col">
            {supplierLinks.map(link => (
                <NavLink key={link.path} to={link.path}>{link.name}</NavLink>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default PurchaseOverviewPage;