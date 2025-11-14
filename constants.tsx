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

export const HotkeysIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M13.25 10.5C14.44 10.5 15.42 11.43 15.5 12.6V19.75C15.5 20.94 14.57 21.92 13.4 22H4.25C3.06 22 2.08 21.07 2 19.9V12.75C2 11.56 2.93 10.58 4.1 10.5H13.25ZM21.25 10.5C21.63 10.5 21.94 10.78 22 11.15V19.75C22 20.94 21.07 21.92 19.9 22H17.75C17.34 22 17 21.66 17 21.25C17 20.87 17.28 20.56 17.65 20.51H19.75C20.13 20.5 20.44 20.22 20.5 19.85V11.25C20.5 10.84 20.84 10.5 21.25 10.5ZM13.25 12H4.25C3.87 12 3.56 12.28 3.5 12.75V19.75C3.5 20.13 3.78 20.44 4.15 20.5H13.25C13.63 20.5 13.94 20.22 14 19.85V12.75C14 12.34 13.66 12 13.25 12ZM10.75 17.5C11.16 17.5 11.5 17.84 11.5 18.25C11.5 18.63 11.16 19 10.75 19H6.75C6.34 19 6 18.66 6 18.25C6 17.87 6.34 17.5 6.75 17.5H10.75ZM6 13.5C6.55 13.5 7 13.95 7 14.5C7 15.05 6.55 15.5 6 15.5C5.45 15.5 5 15.05 5 14.5C5 13.95 5.45 13.5 6 13.5ZM11.5 13.5C12.05 13.5 12.5 13.95 12.5 14.5C12.5 15.05 12.05 15.5 11.5 15.5C10.95 15.5 10.5 15.05 10.5 14.5C10.5 13.95 10.95 13.5 11.5 13.5ZM8.75 13.5C9.3 13.5 9.75 13.95 9.75 14.5C9.75 15.05 9.3 15.5 8.75 15.5C8.2 15.5 7.75 15.05 7.75 14.5C7.75 13.95 8.2 13.5 8.75 13.5ZM21.25 2C21.66 2 22 2.34 22 2.75V7.75C22 8.16 21.66 8.5 21.25 8.5C20.87 8.5 20.56 8.22 20.5 7.85V4.56L16.03 9.03C15.74 9.32 15.26 9.32 14.97 9.03C14.7 8.76 14.68 8.35 14.9 8.05L19.44 3.5H16.25C15.87 3.5 15.56 3.22 15.5 2.85C15.5 2.37 15.78 2.06 16.15 2H21.25ZM12.75 2C13.16 2 13.5 2.34 13.5 2.75C13.5 3.13 13.22 3.44 12.85 3.49H4.25C3.87 3.5 3.56 3.78 3.5 4.25V8.25C3.5 8.66 3.16 9 2.75 9C2.37 9 2.06 8.72 2 8.35V4.25C2 3.06 2.93 2.08 4.1 2H12.75Z"/>
  </svg>
);

export const SettingsIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M12 8H22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M2 8H4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M20 17H22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M2 17H12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 12C10.21 12 12 10.21 12 8C12 5.79 10.21 4 8 4C5.79 4 4 5.79 4 8C4 10.21 5.79 12 8 12Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16 21C18.21 21 20 19.21 20 17C20 14.79 18.21 13 16 13C13.79 13 12 14.79 12 17C12 19.21 13.79 21 16 21Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// --- QUICK LINK ICONS ---

export const LedgerBookIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M5 19V6.2C5 5.08 5 4.52 5.22 4.09C5.41 3.72 5.72 3.41 6.09 3.22C6.52 3 7.08 3 8.2 3H15.8C16.92 3 17.48 3 17.91 3.22C18.28 3.41 18.59 3.72 18.78 4.09C19 4.52 19 5.08 19 6.2V17H7C5.9 17 5 17.9 5 19Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M5 19C5 20.1 5.9 21 7 21H19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M18 17V21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M15 13.5C14.72 12.36 13.48 11.5 12 11.5C10.52 11.5 9.28 12.36 9 13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 7.5H12.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M13 7.5C13 8.05 12.55 8.5 12 8.5C11.45 8.5 11 8.05 11 7.5C11 6.95 11.45 6.5 12 6.5C12.55 6.5 13 6.95 13 7.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const SalesBookIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M5 19V6.2C5 5.08 5 4.52 5.22 4.09C5.41 3.72 5.72 3.41 6.09 3.22C6.52 3 7.08 3 8.2 3H15.8C16.92 3 17.48 3 17.91 3.22C18.28 3.41 18.59 3.72 18.78 4.09C19 4.52 19 5.08 19 6.2V17H7C5.9 17 5 17.9 5 19ZM5 19C5 20.1 5.9 21 7 21H19M18 17V21M14.5 8V7.92C14.5 6.86 13.64 6 12.58 6H11.5C10.4 6 9.5 6.9 9.5 8C9.5 9.1 10.4 10 11.5 10H12.5C13.6 10 14.5 10.9 14.5 12C14.5 13.1 13.6 14 12.5 14H11.46C10.38 14 9.5 13.12 9.5 12.04V12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const PurchaseBookIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M5 19V6.2C5 5.08 5 4.52 5.22 4.09C5.41 3.72 5.72 3.41 6.09 3.22C6.52 3 7.08 3 8.2 3H15.8C16.92 3 17.48 3 17.91 3.22C18.28 3.41 18.59 3.72 18.78 4.09C19 4.52 19 5.08 19 6.2V17H7C5.9 17 5 17.9 5 19ZM5 19C5 20.1 5.9 21 7 21H19M18 17V21M10 6V10M14 10V14M8 8H12M12 12H16" 
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const ViewStockIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M10 4C6.1 4 2.7 6.25 1 9.5C2.7 12.75 6.1 15 10 15C13.9 15 17.3 12.75 19 9.5C17.3 6.25 13.9 4 10 4Z" 
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="10" cy="9.5" r="3" 
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const AddGroupIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M3 9V19.4C3 19.96 3 20.24 3.109 20.454C3.205 20.642 3.358 20.795 3.546 20.891C3.76 21 4.04 21 4.598 21H15M14 13V7M11 10H17M7 13.8V6.2C7 5.08 7 4.52 7.218 4.092C7.41 3.715 7.715 3.41 8.092 3.218C8.52 3 9.08 3 10.2 3H17.8C18.92 3 19.48 3 19.908 3.218C20.284 3.41 20.59 3.715 20.782 4.092C21 4.52 21 5.08 21 6.2V13.8C21 14.92 21 15.48 20.782 15.908C20.59 16.284 20.284 16.59 19.908 16.782C19.48 17 18.922 17 17.804 17H10.197C9.079 17 8.519 17 8.092 16.782C7.715 16.59 7.41 16.284 7.218 15.908C7 15.48 7 14.92 7 13.8Z"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const StockGroupIcon = ({ className = "h-6 w-6" }: IconProps) => (
  <svg viewBox="0 0 32 32" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className={className}>
    <rect x="19" y="24" width="4" height="4"/>
    <rect x="26" y="24" width="4" height="4"/>
    <rect x="19" y="17" width="4" height="4"/>
    <rect x="26" y="17" width="4" height="4"/>
    <path d="M17 24H4V10H28v5h2V10a2 2 0 0 0-2-2H22V4a2 2 0 0 0-2-2H12a2 2 0 0 0-2 2V8H4a2 2 0 0 0-2 2V24a2 2 0 0 0 2 2H17ZM12 4h8V8H12Z"/>
  </svg>
);


// --- NAVIGATION STRUCTURE ---

export const NAV_LINKS = [
  { name: 'Dashboard', path: '/dashboard', icon: DashboardIcon, hotkey: 'D' },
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
    hotkey: 'P',
    subLinks: [
      { name: 'Add Invoice', path: '/purchases/add-invoice' },
      { name: 'Purchase Book', path: '/purchases/purchase-book' },
    ]
  },
   { 
    name: 'Ledgers', 
    icon: AccountingIcon, 
    basePath: '/ledgers',
    hotkey: 'L',
    subLinks: [
      { name: 'All Transactions', path: '/ledgers/transactions' },
      { name: 'Ledger Book', path: '/sales/ledger-book' },
    ]
  },
  { 
    name: 'Inventory', 
    icon: InventoryIcon, 
    basePath: '/inventory',
    hotkey: 'I',
    subLinks: [
      { name: 'Stock Status', path: '/inventory/stock-status' },
      { name: 'Stock Categories', path: '/inventory/stock-categories' },
      { name: 'Stock Groups', path: '/inventory/stock-groups' },
      { name: 'Unit of Measurement', path: '/inventory/uom' },
    ]
  },
  { name: 'Hotkeys', path: '/hotkeys', icon: HotkeysIcon, hotkey: 'H' },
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