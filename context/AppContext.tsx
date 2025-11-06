
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { StockItem, Customer, Invoice, PurchaseInvoice, Supplier, EntityDetails } from '../types';
import { MOCK_STOCK_ITEMS, MOCK_CUSTOMERS, MOCK_SUPPLIERS, MOCK_INVOICES } from '../services/mockData';

interface AppContextType {
  stockItems: StockItem[];
  customers: Customer[];
  suppliers: Supplier[];
  invoices: Invoice[];
  purchaseInvoices: PurchaseInvoice[];
  stockGroups: string[];
  stockCategories: string[];
  entityDetails: EntityDetails;
  addStockItem: (item: Omit<StockItem, 'id'>) => void;
  updateStockItem: (item: StockItem) => void;
  addPurchaseInvoice: (invoice: Omit<PurchaseInvoice, 'id'>) => void;
  addInvoice: (invoice: Omit<Invoice, 'id'>) => void;
  addStockGroup: (group: string) => void;
  addStockCategory: (category: string) => void;
  addCustomer: (customer: Omit<Customer, 'id'>) => void;
  addSupplier: (supplier: Omit<Supplier, 'id'>) => void;
  updateEntityDetails: (details: EntityDetails) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const defaultEntityDetails: EntityDetails = {
  name: "Gayatri Timbers",
  address: "Harmal Mapusa Goa",
  gstin: "30AACP1HTXCJ710",
  phone: "+919216153546",
  email: "gayatritimbers@gmail.com",
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [stockItems, setStockItems] = useState<StockItem[]>(MOCK_STOCK_ITEMS);
  const [customers, setCustomers] = useState<Customer[]>(MOCK_CUSTOMERS);
  const [suppliers, setSuppliers] = useState<Supplier[]>(MOCK_SUPPLIERS);
  const [invoices, setInvoices] = useState<Invoice[]>(MOCK_INVOICES);
  const [purchaseInvoices, setPurchaseInvoices] = useState<PurchaseInvoice[]>([]);
  const [stockGroups, setStockGroups] = useState<string[]>(['Plywood', 'Laminates', 'Hardware']);
  const [stockCategories, setStockCategories] = useState<string[]>(['Commercial', 'Waterproof', 'Decorative']);
  const [entityDetails, setEntityDetails] = useState<EntityDetails>(() => {
    try {
      const savedDetails = localStorage.getItem('entityDetails');
      return savedDetails ? JSON.parse(savedDetails) : defaultEntityDetails;
    } catch (error) {
      console.error("Could not read entity details from localStorage:", error);
      return defaultEntityDetails;
    }
  });


  const addStockItem = (item: Omit<StockItem, 'id'>) => {
    const newItem: StockItem = {
      ...item,
      id: `STK${Date.now()}`,
    };
    setStockItems(prev => [...prev, newItem]);
  };

  const updateStockItem = (updatedItem: StockItem) => {
    setStockItems(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
  };
  
  const addPurchaseInvoice = (invoice: Omit<PurchaseInvoice, 'id'>) => {
    const newPurchase: PurchaseInvoice = {
      ...invoice,
      id: `PI${Date.now()}`
    };
    setPurchaseInvoices(prev => [...prev, newPurchase]);

    setStockItems(prevStock => {
        const newStock = [...prevStock];
        invoice.items.forEach(purchasedItem => {
            const stockIndex = newStock.findIndex(si => si.id === purchasedItem.stockItemId);
            if (stockIndex > -1) {
                newStock[stockIndex].quantity += purchasedItem.quantity;
            }
        });
        return newStock;
    });
  };

  const addInvoice = (invoice: Omit<Invoice, 'id'>) => {
    const newInvoice: Invoice = {
      ...invoice,
      id: `INV${Date.now()}`
    };
    setInvoices(prev => [...prev, newInvoice]);

     setStockItems(prevStock => {
      const newStock = [...prevStock];
      invoice.items.forEach(soldItem => {
          const stockIndex = newStock.findIndex(si => si.id === soldItem.stockItemId);
          if (stockIndex > -1) {
              newStock[stockIndex].quantity -= soldItem.quantity;
          }
      });
      return newStock;
    });
  };

  const addStockGroup = (group: string) => {
    if (group && !stockGroups.includes(group)) {
      setStockGroups(prev => [...prev, group]);
    }
  };

  const addStockCategory = (category: string) => {
    if (category && !stockCategories.includes(category)) {
      setStockCategories(prev => [...prev, category]);
    }
  };

  const addCustomer = (customer: Omit<Customer, 'id'>) => {
    const newCustomer: Customer = {
      ...customer,
      id: `CUS${Date.now()}`,
    };
    setCustomers(prev => [...prev, newCustomer]);
  };

  const addSupplier = (supplier: Omit<Supplier, 'id'>) => {
    const newSupplier: Supplier = {
      ...supplier,
      id: `SUP${Date.now()}`,
    };
    setSuppliers(prev => [...prev, newSupplier]);
  };

  const updateEntityDetails = (details: EntityDetails) => {
    setEntityDetails(details);
    try {
      localStorage.setItem('entityDetails', JSON.stringify(details));
    } catch (error) {
      console.error("Could not write entity details to localStorage:", error);
    }
  };

  const contextValue = {
    stockItems, customers, suppliers, invoices, purchaseInvoices, stockGroups, stockCategories,
    entityDetails, addStockItem, updateStockItem, addPurchaseInvoice, addInvoice, addStockGroup,
    addStockCategory, addCustomer, addSupplier, updateEntityDetails,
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
