import React from 'react';

// Icon Prop Type
interface IconProps {
  className?: string;
}

export const INDIAN_STATES = [
    'Goa (GA)',
    'Andaman & Nicobar Islands (AN)',
    'Andhra Pradesh (AP)',
    'Arunachal Pradesh (AR)',
    'Assam (AS)',
    'Bihar (BR)',
    'Chandigarh (CH)',
    'Chhattisgarh (CG)',
    'Dadra & Nagar Haveli and Daman & Diu (DD)',
    'Delhi (DL)',
    'Gujarat (GJ)',
    'Haryana (HR)',
    'Himachal Pradesh (HP)',
    'Jammu & Kashmir (JK)',
    'Jharkhand (JH)',
    'Karnataka (KA)',
    'Kerala (KL)',
    'Ladakh (LA)',
    'Lakshadweep (LD)',
    'Madhya Pradesh (MP)',
    'Maharashtra (MH)',
    'Manipur (MN)',
    'Meghalaya (ML)',
    'Mizoram (MZ)',
    'Nagaland (NL)',
    'Odisha (OR)',
    'Puducherry (PY)',
    'Punjab (PB)',
    'Rajasthan (RJ)',
    'Sikkim (SK)',
    'Tamil Nadu (TN)',
    'Telangana (TS)',
    'Tripura (TR)',
    'Uttar Pradesh (UP)',
    'Uttarakhand (UK)',
    'West Bengal (WB)',
];


// --- NEW PREMIUM ICON SET ---

export const DashboardIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z" />
  </svg>
);

export const SalesIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.5A.75.75 0 014.5 3.75h15a.75.75 0 01.75.75v15a.75.75 0 01-.75.75h-15a.75.75 0 01-.75-.75v-15z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 7.5h7.5m-7.5 3.75h7.5m-7.5 3.75h3.75" />
  </svg>
);

export const PurchasesIcon = ({ className = "h-6 w-6" }: IconProps) => (
 <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c.51 0 .962.343 1.087.835l.383 1.437M7.5 14.25V5.106c0-.612.504-1.106 1.125-1.106h9.75c.621 0 1.125.494 1.125 1.106v9.144M7.5 14.25h11.218c.51 0 .962.343 1.087.835l.383 1.437M7.5 14.25L5.106 5.106M15.75 5.106l-1.423 2.135" />
  </svg>
);

export const InventoryIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 7.5h16.5v-1.5A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v1.5z" />
  </svg>
);

export const AccountingIcon = ({ className = "h-6 w-6" }: IconProps) => (
 <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0012 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .52m-3-.52l2.62 10.726c.122.499-.106 1.028-.589 1.202a5.988 5.988 0 01-2.036.243c-2.132 0-4.14-.78-5.624-2.182a5.988 5.988 0 01-2.036-.243c-.483-.174-.711-.703-.59-1.202L18.75 4.971zm-16.5.52c-1.01.143-2.01.317-3 .52m3-.52L5.25 4.971m5.624 12.454c-1.484 1.403-3.492 2.182-5.624 2.182a5.988 5.988 0 01-2.036-.243c-.483-.174-.711-.703-.59-1.202L5.25 4.97 11.25 1.9V4.5z" />
  </svg>
);

export const ReportsIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h12M3.75 3h16.5M3.75 3v1.5m16.5 0v-1.5m-16.5 0h16.5m-16.5 1.5v1.5m16.5 0v-1.5m-16.5 0h16.5m-16.5 1.5v1.5m16.5 0v-1.5m-16.5 0h16.5M6 16.5v1.5m12-1.5v1.5m-12 0h12m-12 0v1.5m12-1.5v1.5m-12 0h12M6 21v-1.5m12 1.5v-1.5" />
  </svg>
);

export const FeatureIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
  </svg>
);


// --- NAVIGATION STRUCTURE ---

export const NAV_LINKS = [
  { name: 'Dashboard', path: '/dashboard', icon: DashboardIcon },
  { 
    name: 'Sales', 
    icon: SalesIcon, 
    basePath: '/sales',
    subLinks: [
      { name: 'Cash Invoice', path: '/sales/cash-invoice' },
      { name: 'Credit Invoice', path: '/sales/credit-invoice' },
      { name: 'Invoices', path: '/sales/invoices' },
      { name: 'Credit Notes', path: '/sales/credit-notes' },
      { name: 'Ledger Statement', path: '/sales/ledger-statement' },
      { name: 'Ledger Book', path: '/sales/ledger-book' },
      { name: 'Add Ledger', path: '/sales/add-ledger' },
    ]
  },
  { 
    name: 'Purchases', 
    icon: PurchasesIcon, 
    basePath: '/purchases',
    subLinks: [
      { name: 'Add Invoice', path: '/purchases/add-invoice' },
      { name: 'Purchase Book', path: '/purchases/purchase-book' },
      { name: 'Debit Notes', path: '/purchases/debit-notes' },
      { name: 'Supplier Statement', path: '/purchases/supplier-statement' },
      { name: 'Suppliers', path: '/purchases/suppliers' },
      { name: 'Add Suppliers', path: '/purchases/add-supplier' },
    ]
  },
   { 
    name: 'Accounting', 
    icon: AccountingIcon, 
    basePath: '/accounting',
    subLinks: [
      { name: 'Transactions', path: '/accounting/transactions' },
      { name: 'Chart of Accounts', path: '/accounting/chart-of-accounts' },
    ]
  },
  { 
    name: 'Inventory', 
    icon: InventoryIcon, 
    basePath: '/inventory',
    subLinks: [
      { name: 'Stock Status', path: '/inventory/stock-status' },
      { name: 'Stock Reports', path: '/inventory/stock-reports' },
      { name: 'Stock Groups', path: '/inventory/stock-groups' },
      { name: 'Stock Items', path: '/inventory/stock-items' },
      { name: 'Unit of Measurement', path: '/inventory/uom' },
    ]
  },
  { 
    name: 'Reports', 
    icon: ReportsIcon, 
    basePath: '/reports',
    subLinks: [
      { name: 'Sales Reports', path: '/reports/sales' },
      { name: 'Purchase Reports', path: '/reports/purchase' },
      { name: 'Stock Report', path: '/reports/stock' },
    ]
  },
];

export const SECONDARY_NAV_LINKS = [];