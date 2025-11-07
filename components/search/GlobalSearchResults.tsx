import React, { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { InventoryIcon, SalesIcon, PurchasesIcon, NAV_LINKS, FeatureIcon } from '../../constants';

interface GlobalSearchResultsProps {
    searchTerm: string;
    closeSearch: () => void;
}

const GlobalSearchResults: React.FC<GlobalSearchResultsProps> = ({ searchTerm, closeSearch }) => {
    const { stockItems, customers, suppliers } = useAppContext();
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // A small timeout allows the component to mount before the transition starts.
        const timer = setTimeout(() => {
            setIsVisible(true);
        }, 10);
        return () => clearTimeout(timer);
    }, []);

    const allPages = useMemo(() => {
        const pages: { name: string; path: string }[] = [];
        NAV_LINKS.forEach(link => {
            if (link.subLinks) {
                if(link.basePath) pages.push({ name: link.name, path: link.basePath });
                link.subLinks.forEach(subLink => {
                    pages.push({ name: subLink.name, path: subLink.path });
                });
            } else if (link.path) {
                pages.push({ name: link.name, path: link.path });
            }
        });
        return Array.from(new Map(pages.map(p => [p.path, p])).values());
    }, []);

    const searchResults = useMemo(() => {
        if (!searchTerm) return { items: [], customers: [], suppliers: [], features: [] };
        const lowerCaseTerm = searchTerm.toLowerCase();

        const items = stockItems
            .filter(item => (item.name || '').toLowerCase().includes(lowerCaseTerm))
            .slice(0, 3);
        
        const customersRes = customers
            .filter(customer => (customer.name || '').toLowerCase().includes(lowerCaseTerm))
            .slice(0, 3);
            
        const suppliersRes = suppliers
            .filter(supplier => (supplier.name || '').toLowerCase().includes(lowerCaseTerm))
            .slice(0, 3);

        const features = allPages
            .filter(page => (page.name || '').toLowerCase().includes(lowerCaseTerm))
            .slice(0, 4);

        return { items, customers: customersRes, suppliers: suppliersRes, features };
    }, [searchTerm, stockItems, customers, suppliers, allPages]);

    const hasResults = searchResults.items.length > 0 || searchResults.customers.length > 0 || searchResults.suppliers.length > 0 || searchResults.features.length > 0;

    return (
        <div className={`absolute top-full mt-2 w-full bg-white rounded-lg shadow-xl border border-gray-200/80 overflow-hidden z-20 transition-all duration-200 ease-out origin-top ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
            {hasResults ? (
                <div className="max-h-96 overflow-y-auto">
                    {searchResults.features.length > 0 && (
                        <div>
                            <h3 className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase bg-gray-50">Features</h3>
                            <ul>
                                {searchResults.features.map(feature => (
                                    <li key={feature.path}>
                                        <Link to={feature.path} onClick={closeSearch} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100">
                                            <FeatureIcon className="h-5 w-5 text-gray-400" />
                                            <span>{feature.name}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {searchResults.items.length > 0 && (
                        <div>
                            <h3 className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase bg-gray-50">Inventory Items</h3>
                            <ul>
                                {searchResults.items.map(item => (
                                    <li key={item.id}>
                                        <Link to="/inventory/stock-items" onClick={closeSearch} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100">
                                            <InventoryIcon className="h-5 w-5 text-gray-400" />
                                            <span>{item.name} <span className="text-gray-500">({item.size})</span></span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {searchResults.customers.length > 0 && (
                         <div>
                            <h3 className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase bg-gray-50">Customers</h3>
                            <ul>
                                {searchResults.customers.map(customer => (
                                    <li key={customer.id}>
                                        <Link to="/sales/add-ledger" onClick={closeSearch} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100">
                                            <SalesIcon className="h-5 w-5 text-gray-400" />
                                            <span>{customer.name}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                     {searchResults.suppliers.length > 0 && (
                         <div>
                            <h3 className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase bg-gray-50">Suppliers</h3>
                            <ul>
                                {searchResults.suppliers.map(supplier => (
                                    <li key={supplier.id}>
                                        <Link to="/purchases/suppliers" onClick={closeSearch} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100">
                                             <PurchasesIcon className="h-5 w-5 text-gray-400" />
                                            <span>{supplier.name}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            ) : (
                <div className="p-6 text-center text-gray-500">
                    <p>No results found for "{searchTerm}"</p>
                </div>
            )}
        </div>
    );
};

export default GlobalSearchResults;