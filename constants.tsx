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
  <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" className={className} fill="currentColor">
    <path d="M704 288h131.072a32 32 0 0 1 31.808 28.8L886.4 512h-64.384l-16-160H704v96a32 32 0 1 1-64 0v-96H384v96a32 32 0 0 1-64 0v-96H217.92l-51.2 512H512v64H131.328a32 32 0 0 1-31.808-35.2l57.6-576a32 32 0 0 1 31.808-28.8H320v-22.336C320 154.688 405.504 64 512 64s192 90.688 192 201.664v22.4zm-64 0v-22.336C640 189.248 582.272 128 512 128c-70.272 0-128 61.248-128 137.664v22.4h256zm201.408 483.84L768 698.496V928a32 32 0 1 1-64 0V698.496l-73.344 73.344a32 32 0 1 1-45.248-45.248l128-128a32 32 0 0 1 45.248 0l128 128a32 32 0 1 1-45.248 45.248z"/>
  </svg>
);

export const PurchasesIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 512 512" fill="currentColor">
    <path d="M204.801 358.4c-42.419 0-76.8 34.381-76.8 76.8s34.381 76.8 76.8 76.8c42.419 0 76.8-34.381 76.8-76.8s-34.381-76.8-76.8-76.8zm0 128c-28.228 0-51.2-22.972-51.2-51.2s22.972-51.2 51.2-51.2 51.2 22.972 51.2 51.2-22.972 51.2-51.2 51.2z"/>
    <circle cx="204.801" cy="435.2" r="25.6"/>
    <path d="M101.948 9.429C100.421 3.874 95.378 0 89.601 0h-76.8C5.726 0 0 5.726 0 12.8s5.726 12.8 12.8 12.8h67.021l85.914 315.017c7.799-3.226 16.171-5.154 24.789-6.374L101.948 9.429z"/>
    <path d="M511.557 352.521c-1.835-6.852-8.9-10.846-15.684-9.028l-196.403 52.932c3.209 7.799 5.12 16.171 6.315 24.789l196.736-53.026c7.834-2.086 11.871-9.109 9.036-15.967z"/>
    <path d="M470.102 301.943l-54.733-197.35c-3.78-13.628-17.886-21.606-31.514-17.826L186.505 141.5c-13.619 3.78-21.606 17.886-17.826 31.514l44.553 160.64c9.882.819 19.405 2.799 28.297 6.246l-48.179-173.73 61.67-17.101 20.523 74.01 74.01-20.523-20.523-74.01 61.67-17.101 54.733 197.35-61.67 17.101-13.679-49.34-74.01 20.523 13.679 49.34-39.27 10.889c7.364 6.221 14.097 13.133 19.465 21.171l162.321-45.03c13.638-3.786 21.617-17.9 17.845-31.519zM293.368 191.556l-13.679-49.34 24.67-6.844 13.679 49.34-24.67 6.844zm41.054 148.011l-6.844-24.67 24.67-6.844 6.844 24.67-24.67 6.844z"/>
  </svg>
);

export const InventoryIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 7.5h16.5v-1.5A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v1.5z" />
  </svg>
);

export const AccountingIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="4">
    <rect x="8" y="8" width="48" height="48" rx="8"/>
    <line x1="24" y1="8" x2="24" y2="56"/>
    <line x1="8" y1="24" x2="24" y2="24"/>
    <line x1="8" y1="40" x2="56" y2="40"/>
    <line x1="40" y1="40" x2="40" y2="56"/>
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

export const SettingsIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.438.995s.145.755.438.995l1.003.827c.424.35.534.954.26 1.431l-1.296 2.247a1.125 1.125 0 01-1.37.49l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.063-.374-.313-.686-.645-.87a6.52 6.52 0 01-.22-.127c-.324-.196-.72-.257-1.075-.124l-1.217.456a1.125 1.125 0 01-1.37-.49l-1.296-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.437-.995s-.145-.755-.437-.995l-1.004-.827a1.125 1.125 0 01-.26-1.431l1.296-2.247a1.125 1.125 0 011.37-.49l1.217.456c.355.133.75.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

// --- QUICK LINK ICONS ---

export const LedgerBookIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
  </svg>
);

export const SalesBookIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-3.94-3.94m3.94 3.94l-3.94 3.94" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 00-3.7-3.7 48.678 48.678 0 00-7.324 0 4.006 4.006 0 00-3.7 3.7c-.092 1.21-.138 2.43-.138 3.662v4.5c0 1.232.046 2.453.138 3.662a4.006 4.006 0 003.7 3.7 48.656 48.656 0 007.324 0 4.006 4.006 0 003.7-3.7c.092-1.21.138-2.43.138-3.662v-4.5z" />
  </svg>
);

export const PurchaseBookIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6L9 12.75l4.286-4.286a11.948 11.948 0 014.306 6.43l.776 2.898m0 0l3.182-5.511m-3.182 5.51l-5.511-3.181" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 00-3.7-3.7 48.678 48.678 0 00-7.324 0 4.006 4.006 0 00-3.7 3.7c-.092 1.21-.138 2.43-.138 3.662v4.5c0 1.232.046 2.453.138 3.662a4.006 4.006 0 003.7 3.7 48.656 48.656 0 007.324 0 4.006 4.006 0 003.7-3.7c.092-1.21.138-2.43.138-3.662v-4.5z" />
  </svg>
);

export const ViewStockIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

export const AddGroupIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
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
      { name: 'Create Invoice', path: '/sales/create-invoice' },
      { name: 'Sales Book', path: '/sales/invoices' },
    ]
  },
  { 
    name: 'Purchases', 
    icon: PurchasesIcon, 
    basePath: '/purchases',
    subLinks: [
      { name: 'Add Invoice', path: '/purchases/add-invoice' },
      { name: 'Purchase Book', path: '/purchases/purchase-book' },
    ]
  },
   { 
    name: 'Ledgers', 
    icon: AccountingIcon, 
    basePath: '/ledgers',
    subLinks: [
      { name: 'All Transactions', path: '/ledgers/transactions' },
      { name: 'Ledger Book', path: '/sales/ledger-book' },
      { name: 'Manage Ledgers', path: '/manage/ledgers' },
    ]
  },
  { 
    name: 'Inventory', 
    icon: InventoryIcon, 
    basePath: '/inventory',
    subLinks: [
      { name: 'Stock Status', path: '/inventory/stock-status' },
      { name: 'Stock Categories', path: '/inventory/stock-categories' },
      { name: 'Stock Groups', path: '/inventory/stock-groups' },
      { name: 'Unit of Measurement', path: '/inventory/uom' },
    ]
  },
];

export const SECONDARY_NAV_LINKS = [
  { 
    heading: 'Books',
    links: [
      { name: 'Ledger Book', path: '/sales/ledger-book', icon: LedgerBookIcon },
      { name: 'Sales Book', path: '/sales/invoices', icon: SalesBookIcon },
      { name: 'Purchase Book', path: '/purchases/purchase-book', icon: PurchaseBookIcon },
    ]
  },
  { 
    heading: 'Stock',
    links: [
      { name: 'View Stock', path: '/inventory/stock-status', icon: ViewStockIcon },
      { name: 'Add Group', path: '/inventory/add-group', icon: AddGroupIcon }, 
    ]
  },
];