
export interface StockItem {
  id: string;
  name: string;
  stockGroup: string;
  stockCategory: string;
  size: string; // e.g., "8x4 ft"
  mrp: number;
  rateA: number;
  rateB: number;
  rateC: number;
  hsnCode: string;
  gstPercentage: number;
  supplierId?: string;
  quantity: number;
}

export interface Supplier {
  id: string;
  name: string;
  gstin?: string;
  address?: string;
  openingBalance: number;
}

export interface Customer {
  id: string;
  name: string;
  gstin?: string;
  address?: string;
  stateCode?: string;
  openingBalance: number;
}

export interface InvoiceItem {
  stockItemId: string;
  description: string;
  quantity: number;
  rate: number;
  gstPercentage: number;
}

export type InvoiceType = 'cash' | 'credit';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  type: InvoiceType;
  customerId: string;
  customerName: string; // Denormalized for easy display
  customerGstin?: string;
  customerAddress?: string;
  items: InvoiceItem[];
  subTotal: number;
  cgst: number;
  sgst: number;
  igst: number; // For inter-state transactions
  totalAmount: number;
}

export interface PurchaseInvoice {
  id: string;
  invoiceNumber: string;
  date: string;
  supplierId: string;
  items: Array<{
    stockItemId: string; // Can be a new item
    description: string;
    quantity: number;
    purchasePrice: number;
    gstPercentage: number;
  }>;
  totalAmount: number;
}


export interface LedgerEntry {
  id: string;
  date: string;
  particulars: string; // e.g., "Invoice #123", "Payment Received"
  debit: number;
  credit: number;
  balance: number;
}

export interface Ledger {
  partyId: string; // Customer or Supplier ID
  partyName: string;
  entries: LedgerEntry[];
}

export interface EntityDetails {
  name: string;
  address: string;
  gstin: string;
  phone: string;
  email: string;
}
