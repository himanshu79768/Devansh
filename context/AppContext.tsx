import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { StockItem, Customer, Invoice, PurchaseInvoice, Supplier, EntityDetails } from '../types';
import { db } from '../services/firebase';

// Since firebase is loaded from a script, declare the type for the global variable.
// FIX: Define the namespace and interfaces for firebase to allow type usage.
declare namespace firebase {
  namespace database {
    interface DataSnapshot {
      val(): any;
    }
  }
}

interface ToastState {
  message: string;
  show: boolean;
  type: 'success' | 'error';
}

interface AppContextType {
  stockItems: StockItem[];
  customers: Customer[];
  suppliers: Supplier[];
  invoices: Invoice[];
  purchaseInvoices: PurchaseInvoice[];
  stockGroups: string[];
  stockCategories: string[];
  entityDetails: EntityDetails;
  userName: string;
  nextInvoiceNumber: string;
  isInvoiceNumberTaken: (invNo: string) => boolean;
  addStockItem: (item: Omit<StockItem, 'id'>) => Promise<void>;
  updateStockItem: (item: StockItem) => Promise<void>;
  addPurchaseInvoice: (invoice: Omit<PurchaseInvoice, 'id'>) => Promise<PurchaseInvoice>;
  addInvoice: (invoice: Omit<Invoice, 'id'>) => Promise<Invoice>;
  deleteInvoice: (invoiceId: string) => Promise<void>;
  deletePurchaseInvoice: (invoiceId: string) => Promise<void>;
  addStockGroup: (group: string) => Promise<void>;
  addStockCategory: (category: string) => Promise<void>;
  addCustomer: (customer: Omit<Customer, 'id'>) => Promise<void>;
  addSupplier: (supplier: Omit<Supplier, 'id'>) => Promise<void>;
  updateEntityDetails: (details: EntityDetails) => Promise<void>;
  setUserName: (name: string) => void;
  toast: ToastState;
  showToast: (message: string, type?: 'success' | 'error') => void;
  hideToast: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const defaultEntityDetails: EntityDetails = {
  name: "Gayatri Timbers",
  address: "Harmal Mapusa Goa",
  gstin: "",
  phone: "+919216153546",
  email: "gayatritimbers@gmail.com",
  state: "Goa (GA)",
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [purchaseInvoices, setPurchaseInvoices] = useState<PurchaseInvoice[]>([]);
  const [stockGroups, setStockGroups] = useState<string[]>([]);
  const [stockCategories, setStockCategories] = useState<string[]>([]);
  const [entityDetails, setEntityDetails] = useState<EntityDetails>(defaultEntityDetails);
  const [nextInvoiceNumber, setNextInvoiceNumber] = useState('001');
  const [toast, setToast] = useState<ToastState>({ message: '', show: false, type: 'success' });
  
  const [userName, setUserNameState] = useState<string>(() => {
    try {
      return localStorage.getItem('userName') || 'Admin User';
    } catch {
      return 'Admin User';
    }
  });

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, show: true, type });
  };

  const hideToast = () => {
    setToast(prev => ({...prev, show: false}));
  };

  useEffect(() => {
    // Helper to transform RTDB object response to an array
    const snapshotToArray = (snapshot: firebase.database.DataSnapshot) => {
        const data = snapshot.val();
        return data ? Object.keys(data).map(key => ({ id: key, ...data[key] })) : [];
    };

    const paths: { path: string, setter: React.Dispatch<any> }[] = [
        { path: 'stockItems', setter: setStockItems },
        { path: 'customers', setter: setCustomers },
        { path: 'suppliers', setter: setSuppliers },
        { path: 'invoices', setter: setInvoices },
        { path: 'purchaseInvoices', setter: setPurchaseInvoices },
    ];

    paths.forEach(p => {
        const ref = db.ref(p.path);
        ref.on('value', snapshot => {
            p.setter(snapshotToArray(snapshot));
        });
    });
    
    // Listener for settings
    const settingsRef = db.ref('settings');
    settingsRef.on('value', snapshot => {
        const settings = snapshot.val();
        if (settings) {
            setEntityDetails(settings.entityDetails || defaultEntityDetails);
            setStockGroups(settings.stockGroups || []);
            setStockCategories(settings.stockCategories || []);
        } else {
             // If no settings exist, create with default
            settingsRef.set({ 
                entityDetails: defaultEntityDetails,
                stockGroups: ['Plywood', 'Laminates', 'Hardware'],
                stockCategories: ['Commercial', 'Waterproof', 'Decorative']
            });
        }
    });

    return () => {
      paths.forEach(p => db.ref(p.path).off());
      settingsRef.off();
    };
  }, []);

  useEffect(() => {
    const allInvoiceNumbers = [
        ...invoices.map(inv => inv.invoiceNumber),
        ...purchaseInvoices.map(pInv => pInv.invoiceNumber)
    ].filter(invNo => invNo);

    // Filter for invoices in the new format (numeric only)
    const newFormatInvoices = allInvoiceNumbers.filter(invNo => /^\d+$/.test(invNo));
    
    let nextNum = 1;

    if (newFormatInvoices.length > 0) {
        const numericParts = newFormatInvoices
            .map(invNo => parseInt(invNo, 10))
            .filter(num => !isNaN(num));
        
        if (numericParts.length > 0) {
            const maxNum = Math.max(...numericParts);
            nextNum = maxNum + 1;
        }
    }

    const nextInvoiceNumberStr = String(nextNum).padStart(3, '0');
    setNextInvoiceNumber(nextInvoiceNumberStr);

  }, [invoices, purchaseInvoices]);

  const isInvoiceNumberTaken = (invNo: string): boolean => {
    if (!invNo) return false;
    const allInvoiceNumbers = [
        ...invoices.map(inv => inv.invoiceNumber),
        ...purchaseInvoices.map(pInv => pInv.invoiceNumber)
    ].filter(Boolean);

    return allInvoiceNumbers.some(existingInvNo => 
        existingInvNo && existingInvNo.toLowerCase() === invNo.toLowerCase()
    );
  };


  const addStockItem = async (item: Omit<StockItem, 'id'>) => {
    await db.ref('stockItems').push(item);
  };

  const updateStockItem = async (updatedItem: StockItem) => {
    const { id, ...data } = updatedItem;
    await db.ref(`stockItems/${id}`).update(data);
  };
  
  const addPurchaseInvoice = async (invoice: Omit<PurchaseInvoice, 'id'>): Promise<PurchaseInvoice> => {
    const newInvoiceKey = db.ref().child('purchaseInvoices').push().key;
    if (!newInvoiceKey) throw new Error("Failed to create a new key for purchase invoice.");
    
    const newPurchase: PurchaseInvoice = { ...invoice, id: newInvoiceKey };

    const updates: { [key: string]: any } = {};
    updates[`/purchaseInvoices/${newInvoiceKey}`] = newPurchase;

    // Prepare atomic stock updates
    invoice.items.forEach(item => {
      const stockItem = stockItems.find(si => si.id === item.stockItemId);
      const currentQty = stockItem?.quantity || 0;
      updates[`/stockItems/${item.stockItemId}/quantity`] = currentQty + item.quantity;
    });

    await db.ref().update(updates);
    return newPurchase;
  };

  const addInvoice = async (invoice: Omit<Invoice, 'id'>): Promise<Invoice> => {
    const newInvoiceKey = db.ref().child('invoices').push().key;
    if (!newInvoiceKey) throw new Error("Failed to create a new key for invoice.");

    const newInvoice: Invoice = { ...invoice, id: newInvoiceKey };
    
    const updates: { [key:string]: any } = {};
    updates[`/invoices/${newInvoiceKey}`] = newInvoice;

    // Prepare atomic stock updates
    invoice.items.forEach(item => {
      const stockItem = stockItems.find(si => si.id === item.stockItemId);
      const currentQty = stockItem?.quantity || 0;
      if (currentQty < item.quantity) {
        // This is a client-side check. A proper implementation would use database rules or transactions.
        console.warn(`Not enough stock for ${item.description}. Proceeding anyway.`);
      }
      updates[`/stockItems/${item.stockItemId}/quantity`] = currentQty - item.quantity;
    });

    await db.ref().update(updates);
    return newInvoice;
  };

  const deleteInvoice = async (invoiceId: string) => {
    const invoiceToDelete = invoices.find(inv => inv.id === invoiceId);
    if (!invoiceToDelete) {
        throw new Error("Invoice not found for deletion.");
    }

    const updates: { [key: string]: any } = {};
    updates[`/invoices/${invoiceId}`] = null; // Mark for deletion

    // Add stock back
    invoiceToDelete.items.forEach(item => {
        const stockItem = stockItems.find(si => si.id === item.stockItemId);
        if (stockItem) {
            const currentQty = stockItem.quantity || 0;
            updates[`/stockItems/${item.stockItemId}/quantity`] = currentQty + item.quantity;
        }
    });

    await db.ref().update(updates);
  };
  
  const deletePurchaseInvoice = async (invoiceId: string) => {
    const invoiceToDelete = purchaseInvoices.find(inv => inv.id === invoiceId);
    if (!invoiceToDelete) {
        throw new Error("Purchase invoice not found for deletion.");
    }
    
    const updates: { [key: string]: any } = {};
    updates[`/purchaseInvoices/${invoiceId}`] = null;

    // Subtract stock
    invoiceToDelete.items.forEach(item => {
        const stockItem = stockItems.find(si => si.id === item.stockItemId);
        if (stockItem) {
            const currentQty = stockItem.quantity || 0;
            updates[`/stockItems/${item.stockItemId}/quantity`] = currentQty - item.quantity;
        }
    });

    await db.ref().update(updates);
  };

  const addStockGroup = async (group: string) => {
    if (group && !stockGroups.includes(group)) {
       const ref = db.ref('settings/stockGroups');
       await ref.transaction(currentGroups => {
           if (currentGroups === null) return [group];
           if (!currentGroups.includes(group)) currentGroups.push(group);
           return currentGroups;
       });
    }
  };

  const addStockCategory = async (category: string) => {
     if (category && !stockCategories.includes(category)) {
       const ref = db.ref('settings/stockCategories');
       await ref.transaction(currentCategories => {
           if (currentCategories === null) return [category];
           if (!currentCategories.includes(category)) currentCategories.push(category);
           return currentCategories;
       });
    }
  };

  const addCustomer = async (customer: Omit<Customer, 'id'>) => {
    await db.ref('customers').push(customer);
  };

  const addSupplier = async (supplier: Omit<Supplier, 'id'>) => {
    await db.ref('suppliers').push(supplier);
  };

  const updateEntityDetails = async (details: EntityDetails) => {
    await db.ref('settings/entityDetails').update(details);
  };

  const setUserName = (name: string) => {
    try {
      localStorage.setItem('userName', name);
    } catch (error) {
       console.error("Could not write user name to localStorage:", error);
    }
    setUserNameState(name);
  }

  const contextValue = {
    stockItems, customers, suppliers, invoices, purchaseInvoices, stockGroups, stockCategories,
    entityDetails, userName, nextInvoiceNumber, isInvoiceNumberTaken, addStockItem, updateStockItem, 
    addPurchaseInvoice, addInvoice, deleteInvoice, deletePurchaseInvoice, addStockGroup,
    addStockCategory, addCustomer, addSupplier, updateEntityDetails, setUserName,
    toast, showToast, hideToast,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};