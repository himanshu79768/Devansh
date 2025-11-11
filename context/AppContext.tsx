import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { StockItem, Customer, Invoice, PurchaseInvoice, EntityDetails, AppSettings, User } from '../types';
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

interface Unit {
  name: string;
  alias?: string;
}

interface AppContextType {
  stockItems: StockItem[];
  customers: Customer[];
  invoices: Invoice[];
  purchaseInvoices: PurchaseInvoice[];
  stockCategories: string[];
  units: Unit[];
  stations: string[];
  ledgerGroups: string[];
  entityDetails: EntityDetails;
  users: User[];
  currentUser: User | null;
  isAdmin: boolean;
  userName: string;
  appSettings: AppSettings;
  isLoggedOut: boolean;
  nextInvoiceNumber: string;
  nextPurchaseEntryNumber: string;
  isInvoiceNumberTaken: (invNo: string) => boolean;
  isPurchaseEntryNumberTaken: (entryNo: string) => boolean;
  addStockItem: (item: Omit<StockItem, 'id'>) => Promise<string>;
  addMultipleStockItems: (items: Omit<StockItem, 'id'>[]) => Promise<void>;
  updateStockItem: (item: StockItem) => Promise<void>;
  // FIX: Add deleteStockItem and deleteMultipleStockItemsByNames to the context type.
  deleteStockItem: (itemId: string) => Promise<void>;
  deleteStockItemsByName: (name: string) => Promise<void>;
  deleteMultipleStockItemsByNames: (names: string[]) => Promise<void>;
  addPurchaseInvoice: (invoice: Omit<PurchaseInvoice, 'id'>) => Promise<PurchaseInvoice>;
  addMultiplePurchaseInvoices: (invoices: Omit<PurchaseInvoice, 'id'>[]) => Promise<void>;
  updatePurchaseInvoice: (invoice: PurchaseInvoice) => Promise<void>;
  addInvoice: (invoice: Omit<Invoice, 'id'>) => Promise<Invoice>;
  addMultipleInvoices: (invoices: Omit<Invoice, 'id'>[]) => Promise<void>;
  updateInvoice: (invoice: Invoice) => Promise<void>;
  deleteInvoice: (invoiceId: string) => Promise<void>;
  deleteMultipleInvoices: (invoiceIds: string[]) => Promise<void>;
  deletePurchaseInvoice: (invoiceId: string) => Promise<void>;
  deleteMultiplePurchaseInvoices: (invoiceIds: string[]) => Promise<void>;
  addStockCategory: (category: string) => Promise<void>;
  updateStockCategory: (oldCategory: string, newCategory: string) => Promise<void>;
  deleteStockCategory: (category: string) => Promise<void>;
  addUnit: (unit: Unit) => Promise<void>;
  updateUnit: (oldUnitName: string, newUnit: Unit) => Promise<void>;
  deleteUnit: (unitName: string) => Promise<void>;
  addStation: (station: string) => Promise<void>;
  addLedgerGroup: (group: string) => Promise<void>;
  addCustomer: (customer: Omit<Customer, 'id'>) => Promise<void>;
  updateCustomer: (customer: Customer) => Promise<void>;
  deleteCustomer: (customerId: string) => Promise<void>;
  deleteMultipleCustomers: (customerIds: string[]) => Promise<void>;
  updateEntityDetails: (details: Partial<EntityDetails>) => Promise<void>;
  updateAppSettings: (newSettings: Partial<AppSettings>) => Promise<void>;
  login: (name: string) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
  logout: () => void;
  toast: ToastState;
  showToast: (message: string, type?: 'success' | 'error') => void;
  hideToast: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const defaultEntityDetails: EntityDetails = {
  name: "Gayatri Timbers",
  address: "Harmal Mapusa Goa",
  gstin: "",
  pan: "",
  phone: "+919216153546",
  email: "gayatritimbers@gmail.com",
  state: "Goa (GA)",
  upiId: "",
  vehicleNumber: "",
  bankDetails: {
    name: '',
    branch: '',
    accountNumber: '',
    ifsc: ''
  },
  termsAndConditions: '1. Goods once sold will not be taken back or exchanged.\n2. Bills not paid on due date will attract 24% interest.',
};

const defaultAppSettings: AppSettings = {
  fontSize: 'medium',
  print: {
    format: 'format1',
    includeHsnSummary: true,
    includeTotalQuantity: true,
    paperSize: 'a4',
    customFormatCode: '',
  },
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [purchaseInvoices, setPurchaseInvoices] = useState<PurchaseInvoice[]>([]);
  const [stockCategories, setStockCategories] = useState<string[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [stations, setStations] = useState<string[]>([]);
  const [ledgerGroups, setLedgerGroups] = useState<string[]>([]);
  const [entityDetails, setEntityDetails] = useState<EntityDetails>(defaultEntityDetails);
  const [appSettings, setAppSettings] = useState<AppSettings>(defaultAppSettings);
  const [nextInvoiceNumber, setNextInvoiceNumber] = useState('001');
  const [nextPurchaseEntryNumber, setNextPurchaseEntryNumber] = useState('001');
  const [toast, setToast] = useState<ToastState>({ message: '', show: false, type: 'success' });
  const [isLoggedOut, setIsLoggedOut] = useState(false);
  
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem('currentUser');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const isAdmin = currentUser?.name === 'Himanshu79';

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, show: true, type });
  };

  const hideToast = () => {
    setToast(prev => ({...prev, show: false}));
  };
  
  const logout = () => {
    try {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('setupStep');
      localStorage.removeItem('hasLoggedInBefore');
      setCurrentUser(null);
      setIsLoggedOut(true);
    } catch (error) {
       console.error("Could not clear localStorage for logout:", error);
       window.location.reload();
    }
  }

  useEffect(() => {
    // Helper to transform RTDB object response to an array
    const snapshotToArray = (snapshot: firebase.database.DataSnapshot) => {
        const data = snapshot.val();
        return data ? Object.keys(data).map(key => ({ id: key, ...data[key] })) : [];
    };

    const paths: { path: string, setter: React.Dispatch<any> }[] = [
        { path: 'stockItems', setter: setStockItems },
        { path: 'customers', setter: setCustomers },
        { path: 'invoices', setter: setInvoices },
        { path: 'purchaseInvoices', setter: setPurchaseInvoices },
    ];

    paths.forEach(p => {
        const ref = db.ref(p.path);
        ref.on('value', snapshot => {
            p.setter(snapshotToArray(snapshot));
        });
    });
    
    // User listener
    const usersRef = db.ref('users');
    usersRef.on('value', snapshot => {
        const usersArray = snapshotToArray(snapshot);
        setUsers(usersArray);
        
        // Auto-logout logic if current user is deleted by admin
        if (currentUser) {
            const stillExists = usersArray.some((u: User) => u.id === currentUser.id);
            if (!stillExists) {
                logout();
            }
        }
    });

    // Listener for settings
    const settingsRef = db.ref('settings');
    settingsRef.on('value', snapshot => {
        const settings = snapshot.val();
        if (settings) {
            const savedEntityDetails = settings.entityDetails || {};
            setEntityDetails({
              ...defaultEntityDetails,
              ...savedEntityDetails,
              bankDetails: {
                  ...defaultEntityDetails.bankDetails,
                  ...(savedEntityDetails.bankDetails || {})
              }
            });

            const savedAppSettings = settings.appSettings;
            setAppSettings({
              ...defaultAppSettings,
              ...savedAppSettings,
              print: {
                ...defaultAppSettings.print,
                ...(savedAppSettings?.print || {})
              }
            });
            setStockCategories(settings.stockCategories || []);
            
            const dbUnits = settings.units || [];
            // Migration logic for old string array format for units
            if (dbUnits.length > 0 && typeof dbUnits[0] === 'string') {
                const aliasMap: { [key: string]: string } = {
                    'CFT': 'Cubic Feet', 'CBM': 'Cubic Meter', 'MTR': 'Meter',
                    'PCS': 'Pieces', 'NOS': 'Numbers', 'SQFT': 'Square Feet',
                    'BOX': 'Box', 'SET': 'Set',
                };
                const migratedUnits = dbUnits.map((u: string) => ({ name: u, alias: aliasMap[u.toUpperCase()] || '' }));
                setUnits(migratedUnits);
                db.ref('settings/units').set(migratedUnits); // Write back migrated data
            } else {
                setUnits(dbUnits);
            }

            setStations(settings.stations || []);
            setLedgerGroups(settings.ledgerGroups || []);
        } else {
             // If no settings exist, create with default
            settingsRef.set({ 
                entityDetails: defaultEntityDetails,
                appSettings: defaultAppSettings,
                stockCategories: ['Plywood', 'Laminates', 'Hardware'],
                units: [
                    { name: 'CFT', alias: 'Cubic Feet' },
                    { name: 'CBM', alias: 'Cubic Meter' },
                    { name: 'MTR', alias: 'Meter' },
                    { name: 'PCS', alias: 'Pieces' },
                    { name: 'NOS', alias: 'Numbers' },
                ],
                stations: ['Mapusa', 'Panjim', 'Margao'],
                ledgerGroups: ['Sundry Debtors', 'Sundry Creditors']
            });
        }
    });

    return () => {
      paths.forEach(p => db.ref(p.path).off());
      settingsRef.off();
      usersRef.off();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]); // Re-run effect if current user changes

  // Effect for SALES invoice number
  useEffect(() => {
    const allInvoiceNumbers = invoices.map(inv => inv.invoiceNumber).filter(invNo => invNo);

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
  }, [invoices]);
  
  // Effect for PURCHASE entry number
  useEffect(() => {
    const allEntryNumbers = purchaseInvoices.map(inv => inv.entryNumber).filter(Boolean);

    const numericParts = allEntryNumbers
        .map(entryNo => {
            // Extracts numbers from strings like 'P001', 'INV123', or just '123'
            const numStr = entryNo.replace(/[^0-9]/g, '');
            if (numStr === '') return NaN;
            return parseInt(numStr, 10);
        })
        .filter(num => !isNaN(num));
    
    let nextNum = 1;
    if (numericParts.length > 0) {
        const maxNum = Math.max(...numericParts);
        nextNum = maxNum + 1;
    }

    const nextEntryNumberStr = String(nextNum).padStart(3, '0');
    setNextPurchaseEntryNumber(nextEntryNumberStr);
  }, [purchaseInvoices]);

  const isInvoiceNumberTaken = (invNo: string): boolean => {
    if (!invNo) return false;
    const allInvoiceNumbers = invoices.map(inv => inv.invoiceNumber).filter(Boolean);

    return allInvoiceNumbers.some(existingInvNo => 
        existingInvNo && existingInvNo.toLowerCase() === invNo.toLowerCase()
    );
  };

  const isPurchaseEntryNumberTaken = (entryNo: string): boolean => {
    if (!entryNo) return false;
    const allEntryNumbers = purchaseInvoices.map(inv => inv.entryNumber).filter(Boolean);

    return allEntryNumbers.some(existingEntryNo => 
        existingEntryNo && existingEntryNo.toLowerCase() === entryNo.toLowerCase()
    );
  };


  const addStockItem = async (item: Omit<StockItem, 'id'>): Promise<string> => {
    const newRef = db.ref('stockItems').push();
    await newRef.set(item);
    if (!newRef.key) {
        throw new Error("Failed to get new key for stock item");
    }
    if (!item.size) { // This is how a group is created
        showToast(`Stock Group "${item.name}" created!`, 'success');
    } else {
        showToast('Stock Item created!', 'success');
    }
    return newRef.key;
  };

  const addMultipleStockItems = async (items: Omit<StockItem, 'id'>[]) => {
    if (items.length === 0) return;

    const updates: { [key: string]: any } = {};
    items.forEach(item => {
        const newKey = db.ref('stockItems').push().key;
        if (newKey) {
            updates[`/stockItems/${newKey}`] = item;
        }
    });

    await db.ref().update(updates);
  };

  const updateStockItem = async (updatedItem: StockItem) => {
    const { id, ...data } = updatedItem;
    await db.ref(`stockItems/${id}`).update(data);
    showToast('Stock item updated!', 'success');
  };

  // FIX: Implement deleteStockItem to allow deleting a single stock item variant.
  const deleteStockItem = async (itemId: string) => {
    const itemToDelete = stockItems.find(item => item.id === itemId);
    if (!itemToDelete) {
        console.warn(`No stock item found with id: ${itemId}`);
        showToast('Stock item not found for deletion.', 'error');
        return;
    }
    await db.ref(`stockItems/${itemId}`).remove();
    showToast(`Stock item "${itemToDelete.name} (${itemToDelete.size})" deleted!`, 'success');
  };
  
  const deleteStockItemsByName = async (name: string) => {
    const itemsToDelete = stockItems.filter(item => item.name === name);
    if (itemsToDelete.length === 0) {
        console.warn(`No stock items found with name: ${name}`);
        return;
    }
    
    const updates: { [key: string]: null } = {};
    itemsToDelete.forEach(item => {
        updates[`/stockItems/${item.id}`] = null;
    });
    await db.ref().update(updates);
    showToast(`Stock group "${name}" deleted!`, 'success');
  };

  // FIX: Implement deleteMultipleStockItemsByNames for bulk deletion of stock groups.
  const deleteMultipleStockItemsByNames = async (names: string[]) => {
    if (names.length === 0) return;

    const itemsToDelete = stockItems.filter(item => names.includes(item.name));
    if (itemsToDelete.length === 0) {
        console.warn(`No stock items found for names: ${names.join(', ')}`);
        return;
    }
    
    const updates: { [key: string]: null } = {};
    itemsToDelete.forEach(item => {
        updates[`/stockItems/${item.id}`] = null;
    });
    await db.ref().update(updates);
    showToast(`${names.length} stock group(s) deleted!`, 'success');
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

  const addMultiplePurchaseInvoices = async (invoicesToAdd: Omit<PurchaseInvoice, 'id'>[]) => {
    if (invoicesToAdd.length === 0) return;

    const updates: { [key: string]: any } = {};
    const stockIncrements = new Map<string, number>();

    // First pass: aggregate all updates
    invoicesToAdd.forEach(invoice => {
        const newKey = db.ref('purchaseInvoices').push().key;
        if (newKey) {
            updates[`/purchaseInvoices/${newKey}`] = invoice;
            
            invoice.items.forEach(item => {
                const currentIncrement = stockIncrements.get(item.stockItemId) || 0;
                stockIncrements.set(item.stockItemId, currentIncrement + item.quantity);
            });
        }
    });
    
    // Second pass: apply stock increments based on current state
    stockIncrements.forEach((quantityToIncrement, stockItemId) => {
        const stockItem = stockItems.find(si => si.id === stockItemId);
        const currentQty = stockItem?.quantity || 0;
        updates[`/stockItems/${stockItemId}/quantity`] = currentQty + quantityToIncrement;
    });

    await db.ref().update(updates);
  };

  const updatePurchaseInvoice = async (updatedInvoice: PurchaseInvoice) => {
    const originalInvoice = purchaseInvoices.find(inv => inv.id === updatedInvoice.id);
    if (!originalInvoice) {
        throw new Error("Original purchase invoice not found for update.");
    }

    const updates: { [key: string]: any } = {};
    const stockAdjustments: { [stockItemId: string]: number } = {};

    // 1. Revert stock from original purchase invoice (subtract from stock)
    originalInvoice.items.forEach(item => {
        stockAdjustments[item.stockItemId] = (stockAdjustments[item.stockItemId] || 0) - item.quantity;
    });

    // 2. Apply stock changes for updated purchase invoice (add to stock)
    updatedInvoice.items.forEach(item => {
        stockAdjustments[item.stockItemId] = (stockAdjustments[item.stockItemId] || 0) + item.quantity;
    });

    // 3. Prepare stock item updates for Firebase
    for (const stockItemId in stockAdjustments) {
        const adjustment = stockAdjustments[stockItemId];
        if (adjustment !== 0) {
            const stockItem = stockItems.find(si => si.id === stockItemId);
            const currentQty = stockItem?.quantity || 0;
            updates[`/stockItems/${stockItemId}/quantity`] = currentQty + adjustment;
        }
    }

    // 4. Prepare purchase invoice update
    updates[`/purchaseInvoices/${updatedInvoice.id}`] = updatedInvoice;

    // 5. Perform atomic update
    await db.ref().update(updates);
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

  const addMultipleInvoices = async (invoicesToAdd: Omit<Invoice, 'id'>[]) => {
    if (invoicesToAdd.length === 0) return;

    const updates: { [key: string]: any } = {};
    const stockDecrements = new Map<string, number>();

    // First pass: aggregate all updates
    invoicesToAdd.forEach(invoice => {
        const newKey = db.ref('invoices').push().key;
        if (newKey) {
            updates[`/invoices/${newKey}`] = invoice;
            
            invoice.items.forEach(item => {
                const currentDecrement = stockDecrements.get(item.stockItemId) || 0;
                stockDecrements.set(item.stockItemId, currentDecrement + item.quantity);
            });
        }
    });
    
    // Second pass: apply stock decrements based on current state
    stockDecrements.forEach((quantityToDecrement, stockItemId) => {
        const stockItem = stockItems.find(si => si.id === stockItemId);
        const currentQty = stockItem?.quantity || 0;
        updates[`/stockItems/${stockItemId}/quantity`] = currentQty - quantityToDecrement;
    });

    await db.ref().update(updates);
  };

  const updateInvoice = async (updatedInvoice: Invoice) => {
    const originalInvoice = invoices.find(inv => inv.id === updatedInvoice.id);
    if (!originalInvoice) {
        throw new Error("Original invoice not found for update.");
    }

    const updates: { [key: string]: any } = {};
    const stockAdjustments: { [stockItemId: string]: number } = {};

    // 1. Revert stock from original invoice (add back to stock)
    originalInvoice.items.forEach(item => {
        stockAdjustments[item.stockItemId] = (stockAdjustments[item.stockItemId] || 0) + item.quantity;
    });

    // 2. Apply stock changes for updated invoice (subtract from stock)
    updatedInvoice.items.forEach(item => {
        stockAdjustments[item.stockItemId] = (stockAdjustments[item.stockItemId] || 0) - item.quantity;
    });

    // 3. Prepare stock item updates for Firebase
    for (const stockItemId in stockAdjustments) {
        const adjustment = stockAdjustments[stockItemId];
        if (adjustment !== 0) {
            const stockItem = stockItems.find(si => si.id === stockItemId);
            const currentQty = stockItem?.quantity || 0;
            updates[`/stockItems/${stockItemId}/quantity`] = currentQty + adjustment;
        }
    }

    // 4. Prepare invoice update
    updates[`/invoices/${updatedInvoice.id}`] = updatedInvoice;

    // 5. Perform atomic update
    await db.ref().update(updates);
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
    showToast('Invoice deleted!', 'success');
  };
  
  const deleteMultipleInvoices = async (invoiceIds: string[]) => {
    if (invoiceIds.length === 0) return;

    const updates: { [key: string]: any } = {};
    const stockAdjustments = new Map<string, number>();

    invoiceIds.forEach(invoiceId => {
      const invoiceToDelete = invoices.find(inv => inv.id === invoiceId);
      if (invoiceToDelete) {
        updates[`/invoices/${invoiceId}`] = null; // Mark for deletion

        invoiceToDelete.items.forEach(item => {
          const currentAdjustment = stockAdjustments.get(item.stockItemId) || 0;
          stockAdjustments.set(item.stockItemId, currentAdjustment + item.quantity);
        });
      }
    });

    stockAdjustments.forEach((quantityToAdd, stockItemId) => {
      const stockItem = stockItems.find(si => si.id === stockItemId);
      if (stockItem) {
        updates[`/stockItems/${stockItemId}/quantity`] = (stockItem.quantity || 0) + quantityToAdd;
      }
    });

    await db.ref().update(updates);
    showToast(`${invoiceIds.length} invoice(s) deleted!`, 'success');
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
    showToast('Purchase invoice deleted!', 'success');
  };

  const deleteMultiplePurchaseInvoices = async (invoiceIds: string[]) => {
    if (invoiceIds.length === 0) return;

    const updates: { [key: string]: any } = {};
    const stockAdjustments = new Map<string, number>();

    invoiceIds.forEach(invoiceId => {
      const invoiceToDelete = purchaseInvoices.find(inv => inv.id === invoiceId);
      if (invoiceToDelete) {
        updates[`/purchaseInvoices/${invoiceId}`] = null;

        invoiceToDelete.items.forEach(item => {
          const currentAdjustment = stockAdjustments.get(item.stockItemId) || 0;
          stockAdjustments.set(item.stockItemId, currentAdjustment - item.quantity);
        });
      }
    });

    stockAdjustments.forEach((quantityToSubtract, stockItemId) => {
      const stockItem = stockItems.find(si => si.id === stockItemId);
      if (stockItem) {
        updates[`/stockItems/${stockItemId}/quantity`] = (stockItem.quantity || 0) + quantityToSubtract; // a negative number is added
      }
    });

    await db.ref().update(updates);
    showToast(`${invoiceIds.length} purchase(s) deleted!`, 'success');
  };

  const addStockCategory = async (category: string) => {
    if (category && !stockCategories.includes(category)) {
       const ref = db.ref('settings/stockCategories');
       await ref.transaction(currentCategories => {
           if (currentCategories === null) return [category];
           if (!currentCategories.includes(category)) currentCategories.push(category);
           return currentCategories;
       });
       showToast(`Category "${category}" created!`, 'success');
    }
  };
  
  const updateStockCategory = async (oldCategory: string, newCategory: string) => {
      if (!newCategory || oldCategory === newCategory) return;

      const categoriesRef = db.ref('settings/stockCategories');
      await categoriesRef.transaction(currentCategories => {
          if (currentCategories === null) return [newCategory];
          const index = currentCategories.indexOf(oldCategory);
          if (index > -1) {
              currentCategories[index] = newCategory;
          }
          return currentCategories;
      });

      const itemsToUpdate = stockItems.filter(item => item.stockCategory === oldCategory);
      if (itemsToUpdate.length > 0) {
          const updates: { [key: string]: any } = {};
          itemsToUpdate.forEach(item => {
              updates[`/stockItems/${item.id}/stockCategory`] = newCategory;
          });
          await db.ref().update(updates);
      }
      showToast('Category updated!', 'success');
  };

  const deleteStockCategory = async (category: string) => {
      const categoriesRef = db.ref('settings/stockCategories');
      await categoriesRef.transaction(currentCategories => {
          if (currentCategories === null) return [];
          return currentCategories.filter((c: string) => c !== category);
      });

      const itemsToUpdate = stockItems.filter(item => item.stockCategory === category);
       if (itemsToUpdate.length > 0) {
          const updates: { [key: string]: any } = {};
          itemsToUpdate.forEach(item => {
              updates[`/stockItems/${item.id}/stockCategory`] = ''; // Clear the category
          });
          await db.ref().update(updates);
      }
      showToast(`Category "${category}" deleted!`, 'success');
  };

  const addUnit = async (unit: Unit) => {
     if (unit.name && !units.some(u => u.name.toLowerCase() === unit.name.toLowerCase())) {
       const ref = db.ref('settings/units');
       const newUnit = { name: unit.name, alias: unit.alias || '' };
       await ref.transaction(currentUnits => {
           if (currentUnits === null) return [newUnit];
           if (!currentUnits.some((u: Unit) => u.name.toLowerCase() === newUnit.name.toLowerCase())) {
               currentUnits.push(newUnit);
           }
           return currentUnits;
       });
       showToast(`Unit "${unit.name}" created!`, 'success');
    }
  };

  const updateUnit = async (oldUnitName: string, newUnit: Unit) => {
    if (!newUnit.name) return;

    // If name is not changing, just update the alias
    if (oldUnitName === newUnit.name) {
        const unitsRef = db.ref('settings/units');
        await unitsRef.transaction(currentUnits => {
            if (!currentUnits) return [];
            const unitToUpdate = currentUnits.find((u: Unit) => u.name === oldUnitName);
            if (unitToUpdate) {
                unitToUpdate.alias = newUnit.alias || '';
            }
            return currentUnits;
        });
        showToast('Unit updated!', 'success');
        return; // Done
    }

    // If name is changing, check if new name already exists
    if (units.some(u => u.name.toLowerCase() === newUnit.name.toLowerCase())) {
        throw new Error(`Unit name "${newUnit.name}" already exists.`);
    }

    const unitsRef = db.ref('settings/units');
    await unitsRef.transaction(currentUnits => {
        if (!currentUnits) return [];
        const index = currentUnits.findIndex((u: Unit) => u.name === oldUnitName);
        if (index > -1) {
            currentUnits[index] = { name: newUnit.name, alias: newUnit.alias || '' };
        }
        return currentUnits;
    });

    const itemsToUpdate = stockItems.filter(item => item.unit === oldUnitName);
    if (itemsToUpdate.length > 0) {
        const updates: { [key: string]: any } = {};
        itemsToUpdate.forEach(item => {
            updates[`/stockItems/${item.id}/unit`] = newUnit.name;
        });
        await db.ref().update(updates);
    }
    showToast('Unit updated!', 'success');
  };

  const deleteUnit = async (unitName: string) => {
      const unitsRef = db.ref('settings/units');
      await unitsRef.transaction(currentUnits => {
          if (currentUnits === null) return [];
          return currentUnits.filter((u: Unit) => u.name !== unitName);
      });

      const itemsToUpdate = stockItems.filter(item => item.unit === unitName);
      if (itemsToUpdate.length > 0) {
          const updates: { [key: string]: any } = {};
          itemsToUpdate.forEach(item => {
              updates[`/stockItems/${item.id}/unit`] = ''; // Clear the unit
          });
          await db.ref().update(updates);
      }
      showToast(`Unit "${unitName}" deleted!`, 'success');
  };
  
  const addStation = async (station: string) => {
     if (station && !stations.includes(station)) {
       const ref = db.ref('settings/stations');
       await ref.transaction(currentStations => {
           if (currentStations === null) return [station];
           if (!currentStations.includes(station)) currentStations.push(station);
           return currentStations;
       });
       showToast(`Station "${station}" added!`, 'success');
    }
  };

  const addLedgerGroup = async (group: string) => {
     if (group && !ledgerGroups.includes(group)) {
       const ref = db.ref('settings/ledgerGroups');
       await ref.transaction(currentGroups => {
           if (currentGroups === null) return [group];
           if (!currentGroups.includes(group)) currentGroups.push(group);
           return currentGroups;
       });
       showToast(`Group "${group}" added!`, 'success');
    }
  };

  const addCustomer = async (customer: Omit<Customer, 'id'>) => {
    await db.ref('customers').push(customer);
    showToast(`Ledger "${customer.name}" created!`, 'success');
  };
  
  const updateCustomer = async (customer: Customer) => {
    const { id, ...customerData } = customer;
    await db.ref(`customers/${id}`).update(customerData);
    showToast(`Ledger "${customer.name}" updated!`, 'success');
  };
  
  const deleteCustomer = async (customerId: string) => {
    const customerToDelete = customers.find(c => c.id === customerId);
    if (!customerToDelete) {
        throw new Error("Customer not found for deletion.");
    }

    const updates: { [key: string]: any } = {};
    const stockAdjustments = new Map<string, number>();

    // Find and prepare associated invoices for deletion
    invoices.forEach(inv => {
        if (inv.customerId === customerId) {
            updates[`/invoices/${inv.id}`] = null;
            inv.items.forEach(item => {
                const currentAdjustment = stockAdjustments.get(item.stockItemId) || 0;
                stockAdjustments.set(item.stockItemId, currentAdjustment + item.quantity);
            });
        }
    });
    
    // Find and prepare associated purchase invoices for deletion
    purchaseInvoices.forEach(pInv => {
        if (pInv.customerId === customerId) {
            updates[`/purchaseInvoices/${pInv.id}`] = null;
            pInv.items.forEach(item => {
                const currentAdjustment = stockAdjustments.get(item.stockItemId) || 0;
                stockAdjustments.set(item.stockItemId, currentAdjustment - item.quantity);
            });
        }
    });
    
    // Apply all stock adjustments
    stockAdjustments.forEach((adjustment, stockItemId) => {
        const stockItem = stockItems.find(si => si.id === stockItemId);
        if (stockItem) {
            updates[`/stockItems/${stockItemId}/quantity`] = (stockItem.quantity || 0) + adjustment;
        }
    });

    // Mark customer for deletion
    updates[`/customers/${customerId}`] = null;
    
    await db.ref().update(updates);
    showToast(`Ledger "${customerToDelete.name}" and all related transactions deleted!`, 'success');
  };

  const deleteMultipleCustomers = async (customerIds: string[]) => {
    if (customerIds.length === 0) return;

    for (const customerId of customerIds) {
        try {
            await deleteCustomer(customerId);
        } catch (error) {
            const customer = customers.find(c => c.id === customerId);
            showToast(`Failed to delete ${customer?.name || 'a ledger'}.`, 'error');
            console.error(`Failed to delete customer ${customerId}:`, error);
        }
    }
    showToast(`${customerIds.length} ledger(s) deleted!`, 'success');
  };

  const updateEntityDetails = async (details: Partial<EntityDetails>) => {
    await db.ref('settings/entityDetails').update(details);
    showToast('Business details updated!', 'success');
  };
  
  const updateAppSettings = async (newSettings: Partial<AppSettings>) => {
    const updatedSettings = {
        ...appSettings,
        ...newSettings,
        print: {
            ...appSettings.print,
            ...(newSettings.print || {}),
        },
    };
    await db.ref('settings/appSettings').set(updatedSettings);
    setAppSettings(updatedSettings);
    showToast('Settings updated!', 'success');
  };

  const login = async (name: string) => {
    const existingUser = users.find(u => u.name.toLowerCase() === name.toLowerCase());
    let userToLogin: User;
    if (existingUser) {
        userToLogin = existingUser;
    } else {
        const newUserRef = db.ref('users').push();
        const newUser = { name };
        await newUserRef.set(newUser);
        if (!newUserRef.key) throw new Error("Failed to create user");
        userToLogin = { id: newUserRef.key, name };
    }
    try {
        localStorage.setItem('currentUser', JSON.stringify(userToLogin));
    } catch (e) {
        console.error("Could not write to localStorage", e);
    }
    setCurrentUser(userToLogin);
  };

  const deleteUser = async (userId: string) => {
    const userToDelete = users.find(u => u.id === userId);
    if (userToDelete?.name === 'Himanshu79') {
        showToast("Cannot delete the admin account.", "error");
        return;
    }
    await db.ref(`users/${userId}`).remove();
    showToast('User account deleted successfully.', 'success');
  };

  const contextValue = {
    stockItems, customers, invoices, purchaseInvoices, stockCategories, units, stations, ledgerGroups,
    entityDetails, appSettings, isLoggedOut, nextInvoiceNumber, nextPurchaseEntryNumber, isInvoiceNumberTaken, isPurchaseEntryNumberTaken,
    // FIX: Expose the new deletion functions through the context value.
    addStockItem, addMultipleStockItems, updateStockItem, deleteStockItem, deleteStockItemsByName, deleteMultipleStockItemsByNames,
    addPurchaseInvoice, addMultiplePurchaseInvoices, updatePurchaseInvoice, addInvoice, addMultipleInvoices, updateInvoice, deleteInvoice, deleteMultipleInvoices, deletePurchaseInvoice, deleteMultiplePurchaseInvoices, addStockCategory,
    updateStockCategory, deleteStockCategory,
    addUnit, updateUnit, deleteUnit, addStation, addLedgerGroup, addCustomer, updateCustomer, deleteCustomer, deleteMultipleCustomers,
    updateEntityDetails, updateAppSettings,
    toast, showToast, hideToast,
    users, currentUser, isAdmin, userName: currentUser?.name || '',
    login, logout, deleteUser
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