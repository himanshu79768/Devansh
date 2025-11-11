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
  onDelete: (item: StockItem) => void;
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


const ItemActionModal: React.FC<ItemActionModalProps> = ({ isOpen, onClose, item, onEdit, onAddNewItem, onDelete }) => {
  const [view, setView] = useState<'main' | 'stockStatus'>('main');
  const { stockItems } = useAppContext();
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
    } else {
        setContextMenuOpen(false);
        setSelectedVariantForContext(null);
    }
  }, [isOpen]);

  const itemVariants = useMemo(() => {
    if (!item) return [];
    // Filter out the "prototype" item which has an empty size string.
    return stockItems.filter(si => si.name === item.name && si.size);
  }, [item, stockItems]);
  
  const handleShowRegister = (isGroup: boolean) => {
    if (isGroup) {
        if (item?.name) {
            navigate(`/inventory/stock-group-register/${encodeURIComponent(item.name)}`, {
                state: { dateRange: getCurrentFinancialYear() }
            });
        }
    } else {
        if (selectedVariantForContext?.id) {
            navigate(`/inventory/stock-item-register/${selectedVariantForContext.id}`, {
                state: { dateRange: getCurrentFinancialYear() }
            });
        }
    }
    onClose();
  };
  
  const handleBackFromStatus = () => {
    onClose();
  };
  
  const handleContextMenu = (e: React.MouseEvent, variant: StockItem) => {
      e.preventDefault();
      setSelectedVariantForContext(variant);
      setContextMenuPosition({ x: e.clientX, y: e.clientY });
      setContextMenuOpen(true);
  };

  const handleTouchStart = (e: React.TouchEvent, variant: StockItem) => {
      handleTouchMove();
      longPressTimer.current = window.setTimeout(() => {
          setSelectedVariantForContext(variant);
          setContextMenuPosition({ x: e.touches[0].clientX, y: e.touches[0].clientY });
          setContextMenuOpen(true);
          longPressTimer.current = null;
      }, 500);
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
                        <th className="py-2 px-3 text-right font-semibold text-gray-600">F.Rate</th>
                        <th className="py-2 px-3 text-right font-semibold text-gray-600">P.Rate</th>
                        <th className="py-2 px-3 text-right font-semibold text-gray-600">MRP</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                    {itemVariants.map(variant => {
                        const fRate = (variant.rateA || 0) * (1 + ((variant.gstPercentage || 0) / 100));
                        return (
                            <tr 
                                key={variant.id}
                                onContextMenu={(e) => handleContextMenu(e, variant)}
                                onTouchStart={(e) => handleTouchStart(e, variant)}
                                onTouchMove={handleTouchMove}
                                onTouchEnd={handleTouchEnd}
                                className="hover:bg-gray-50 hover:shadow-sm transition-colors cursor-pointer"
                            >
                                <td className="py-2 px-3 font-medium text-gray-900">{variant.size}</td>
                                <td className="py-2 px-3 text-right text-gray-700">{variant.quantity}</td>
                                <td className="py-2 px-3 text-left text-gray-700">{variant.unit}</td>
                                <td className="py-2 px-3 text-right text-gray-700">₹{(variant.rateA || 0).toFixed(2)}</td>
                                <td className="py-2 px-3 text-right text-gray-700">₹{fRate.toFixed(2)}</td>
                                <td className="py-2 px-3 text-right text-gray-700">{variant.purchaseRate ? `₹${(variant.purchaseRate).toFixed(2)}` : 'N/A'}</td>
                                <td className="py-2 px-3 text-right text-gray-700">₹{(variant.mrp || 0).toFixed(2)}</td>
                            </tr>
                        );
                    })}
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
                <li><button onClick={() => { handleShowRegister(false); setContextMenuOpen(false); }} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Register</button></li>
                <li><button onClick={() => { if (selectedVariantForContext) { onEdit(selectedVariantForContext); } setContextMenuOpen(false); }} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Edit</button></li>
                <li><hr className="my-1"/></li>
                <li><button onClick={() => { if (selectedVariantForContext) { onDelete(selectedVariantForContext); } setContextMenuOpen(false); }} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">Delete</button></li>
              </ul>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-xs" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-xl p-6 w-full max-w-xs animate-fade-in-up"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex flex-col justify-center space-y-3">
             <button
                onClick={() => handleShowRegister(true)}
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
      </div>
    </div>
  );
};

export default ItemActionModal;
