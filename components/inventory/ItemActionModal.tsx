import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { StockItem } from '../../types';
import { useAppContext } from '../../context/AppContext';

interface ItemActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: StockItem | null;
  onEdit: (item: StockItem) => void;
  onAddNewItem: (item: StockItem) => void;
}

// Helper to get current financial year dates
const getCurrentFinancialYear = () => {
    const today = new Date();
    const currentMonth = today.getMonth(); // 0-11
    const currentYear = today.getFullYear();
    let startYear;

    if (currentMonth >= 3) { // April or later
        startYear = currentYear;
    } else { // Jan, Feb, March
        startYear = currentYear - 1;
    }

    const fromDate = new Date(startYear, 3, 1).toISOString().split('T')[0];
    const toDate = new Date(startYear + 1, 2, 31).toISOString().split('T')[0];

    return { fromDate, toDate };
};

const AddIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
    </svg>
);


const ItemActionModal: React.FC<ItemActionModalProps> = ({ isOpen, onClose, item, onEdit, onAddNewItem }) => {
  const [view, setView] = useState<'main' | 'register' | 'stockStatus'>('main');
  const [previousView, setPreviousView] = useState<'main' | 'stockStatus'>('main');
  const { stockItems } = useAppContext();
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const navigate = useNavigate();
  
  // Context Menu State
  const [isContextMenuOpen, setContextMenuOpen] = useState(false);
  const [contextMenuPosition, setContextMenuPosition] = useState({ x: 0, y: 0 });
  const [selectedVariantForContext, setSelectedVariantForContext] = useState<StockItem | null>(null);
  const longPressTimer = useRef<number | null>(null);


  // Reset view when modal is closed/re-opened
  useEffect(() => {
    if (isOpen) {
        setView('main');
        const { fromDate, toDate } = getCurrentFinancialYear();
        setDateRange({ from: fromDate, to: toDate });
    } else {
        // Reset all states on close to prevent stale data on re-open
        setContextMenuOpen(false);
        setSelectedVariantForContext(null);
    }
  }, [isOpen]);

  const itemVariants = useMemo(() => {
    if (!item) return [];
    return stockItems.filter(si => si.name === item.name);
  }, [item, stockItems]);
  
  const handleShowRegister = () => {
    // Determine if we're showing register for the whole item group or a specific variant
    const registerTarget = selectedVariantForContext || item;
    const targetName = selectedVariantForContext
        ? `${registerTarget?.name} (${registerTarget?.size})` // Specific variant from status context
        : registerTarget?.name; // Whole item from main context

    alert(`Showing register for ${targetName} from ${dateRange.from} to ${dateRange.to}`);
    onClose(); // Close modal after action
  };
  
  const handleBackFromStatus = () => {
    onClose();
    navigate('/inventory/stock-status');
  };
  
  const handleContextMenu = (e: React.MouseEvent, variant: StockItem) => {
      e.preventDefault();
      setSelectedVariantForContext(variant);
      setContextMenuPosition({ x: e.clientX, y: e.clientY });
      setContextMenuOpen(true);
  };

  const handleTouchStart = (e: React.TouchEvent, variant: StockItem) => {
      handleTouchMove(); // Clear any existing timer from previous taps
      longPressTimer.current = window.setTimeout(() => {
          setSelectedVariantForContext(variant);
          setContextMenuPosition({ x: e.touches[0].clientX, y: e.touches[0].clientY });
          setContextMenuOpen(true);
          longPressTimer.current = null;
      }, 500); // 500ms for long press
  };
  
  const handleTouchMove = () => {
      if (longPressTimer.current) {
          clearTimeout(longPressTimer.current);
          longPressTimer.current = null;
      }
  };
  
  const handleTouchEnd = () => {
      if (longPressTimer.current) {
          clearTimeout(longPressTimer.current);
          longPressTimer.current = null;
      }
  };


  if (!isOpen || !item) return null;

  // Full-screen view for Stock Status
  if (view === 'stockStatus') {
    return (
      <div className="fixed inset-0 z-50 bg-white flex flex-col animate-fade-in-up">
        <header className="flex-shrink-0 flex items-center justify-between p-4 bg-white border-b">
          <button onClick={handleBackFromStatus} className="p-2 text-gray-600 hover:text-gray-900">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h3 className="font-bold text-lg text-gray-800 text-center">{item.name} - Stock Items</h3>
          <button
              onClick={() => onAddNewItem(item)}
              className="bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center p-2"
              aria-label="Add new stock item"
          >
              <AddIcon />
          </button>
        </header>
        <div className="flex-grow p-4">
          <div className="border border-gray-200 rounded-lg overflow-hidden h-full flex flex-col">
            <div className="flex-grow overflow-y-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-100 sticky top-0">
                    <tr>
                        <th className="py-2 px-3 text-left font-semibold text-gray-600">Size</th>
                        <th className="py-2 px-3 text-right font-semibold text-gray-600">Stock</th>
                        <th className="py-2 px-3 text-left font-semibold text-gray-600">Unit</th>
                        <th className="py-2 px-3 text-right font-semibold text-gray-600">Rate A</th>
                        <th className="py-2 px-3 text-right font-semibold text-gray-600">P.Rate</th>
                        <th className="py-2 px-3 text-right font-semibold text-gray-600">MRP</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                    {itemVariants.map(variant => (
                        <tr 
                            key={variant.id}
                            onContextMenu={(e) => handleContextMenu(e, variant)}
                            onTouchStart={(e) => handleTouchStart(e, variant)}
                            onTouchMove={handleTouchMove}
                            onTouchEnd={handleTouchEnd}
                            className="hover:bg-gray-100 transition-colors cursor-pointer"
                        >
                            <td className="py-2 px-3 font-medium text-gray-900">{variant.size}</td>
                            <td className="py-2 px-3 text-right text-gray-700">{variant.quantity}</td>
                            <td className="py-2 px-3 text-left text-gray-700">{variant.unit}</td>
                            <td className="py-2 px-3 text-right text-gray-700">₹{(variant.rateA || 0).toFixed(2)}</td>
                            <td className="py-2 px-3 text-right text-gray-700">{variant.purchaseRate ? `₹${(variant.purchaseRate).toFixed(2)}` : 'N/A'}</td>
                            <td className="py-2 px-3 text-right text-gray-700">₹{(variant.mrp || 0).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        {isContextMenuOpen && (
          <>
            <div className="fixed inset-0 z-[51]" onClick={() => setContextMenuOpen(false)}></div>
            <div 
              style={{ top: contextMenuPosition.y, left: contextMenuPosition.x }}
              className="fixed z-[52] bg-white rounded-md shadow-lg border w-48 animate-fade-in-up"
              onClick={(e) => e.stopPropagation()}
            >
              <ul className="py-1">
                <li><button onClick={() => { setPreviousView('stockStatus'); setView('register'); setContextMenuOpen(false); }} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Register</button></li>
                <li><button onClick={() => { if (selectedVariantForContext) { onEdit(selectedVariantForContext); } setContextMenuOpen(false); }} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Edit</button></li>
              </ul>
            </div>
          </>
        )}
      </div>
    );
  }

  // Modal view for main options and register
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={onClose}>
      <div
        className={`bg-white rounded-xl shadow-xl p-6 w-full max-w-xs animate-fade-in-up transition-[height] duration-300 ease-in-out`}
        style={{ height: view === 'register' ? '24rem' : '10rem' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="relative overflow-hidden h-full">
          {/* Main View */}
          <div className={`absolute inset-0 transition-all duration-300 ease-in-out flex flex-col justify-center space-y-3 ${view === 'main' ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0 pointer-events-none'}`}>
             <button
                onClick={() => {
                  setSelectedVariantForContext(null); // Ensure we are targeting the whole item
                  setPreviousView('main');
                  setView('register');
                }}
                className="w-full px-4 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
              >
                Register
              </button>
              <button
                onClick={() => setView('stockStatus')}
                className="w-full px-4 py-3 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
              >
                Stock Items
              </button>
          </div>
          
          {/* Register View */}
          <div className={`absolute inset-0 transition-all duration-300 ease-in-out ${view === 'register' ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0 pointer-events-none'}`}>
            <div className="space-y-4 text-left h-full flex flex-col">
                <div className="flex items-center justify-between">
                    <button onClick={() => setView(previousView)} className="p-1 text-gray-500 hover:text-gray-800">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <h3 className="font-bold text-lg text-gray-800">
                      {selectedVariantForContext ? 'Stock Item Register' : 'Stock Group Register'}
                    </h3>
                    <div className="w-6"></div> {/* Spacer */}
                </div>
                <div className="flex-grow space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">From Period</label>
                    <input type="date" value={dateRange.from} onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))} className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">To Period</label>
                    <input type="date" value={dateRange.to} onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))} className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>
              <button onClick={handleShowRegister} className="w-full px-4 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">
                Show
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemActionModal;