

export interface User {
  id: string;
  name: string;
}

export interface StockItem {
  id: string;
  name: string;
  stockCategory: string;
  unit: string;
  size: string; // e.g., "8x4 ft"
  mrp: number;
  rateA: number;
  rateB: number;
  rateC: number;
  hsnCode: string;
  gstPercentage: number;
  supplierId?: string;
  quantity: number;
  purchaseRate?: number;
  volumeDiscount?: number;
  purchaseDiscount?: number;
}

export interface Customer {
  id:string;
  name: string;
  gstin?: string;
  address?: string;
  state?: string;
  openingBalance: number;
  station?: string;
  group?: string;
  pincode?: string;
  email?: string;
  fax?: string;
  telephone?: string;
  mobile?: string;
  pan?: string;
}

export interface ItemDiscount {
  value: number;
  type: 'percentage' | 'amount';
}

export interface InvoiceItem {
  stockItemId: string;
  description: string;
  size: string;
  unit: string;
  quantity: number;
  rate: number;
  gstPercentage: number;
  mrp?: number;
  discount: ItemDiscount;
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
  customerState?: string;
  items: InvoiceItem[];
  subTotal: number;
  totalDiscount: number;
  cgst: number;
  sgst: number;
  igst: number; // For inter-state transactions
  roundingOff: number;
  totalAmount: number;
  ewayBillNumber?: string;
}

export interface PurchaseInvoiceItem {
    stockItemId: string;
    description: string;
    size: string;
    unit: string;
    quantity: number;
    purchasePrice: number;
    gstPercentage: number;
    mrp?: number;
    discount: ItemDiscount;
}

export interface PurchaseInvoice {
  id: string;
  entryNumber: string; // Our internal entry number
  invoiceNumber: string; // Supplier's bill number
  date: string; // Entry Date
  billDate?: string; // Supplier's Bill Date
  customerId: string;
  customerName: string;
  customerGstin?: string;
  customerAddress?: string;
  customerState?: string;
  items: PurchaseInvoiceItem[];
  subTotal: number;
  totalDiscount: number;
  cgst: number;
  sgst: number;
  igst: number;
  roundingOff: number;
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

export interface BankDetails {
  name: string;
  branch: string;
  accountNumber: string;
  ifsc: string;
}

export interface EntityDetails {
  name: string;
  address: string;
  gstin: string;
  pan?: string;
  phone: string;
  email: string;
  state: string;
  bankDetails?: BankDetails;
  termsAndConditions?: string;
  upiId?: string;
  vehicleNumber?: string;
}

export interface PrintSettings {
  format: 'format1' | 'format2' | 'format3';
  includeHsnSummary: boolean;
  includeTotalQuantity: boolean;
  paperSize: 'a4' | 'letter';
  customFormatCode: string;
}

export interface AppSettings {
  fontSize: 'small' | 'medium' | 'large';
  print: PrintSettings;
}