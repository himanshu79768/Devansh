import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { StockItem } from '../../types';
import { useAppContext } from '../../context/AppContext';

interface ItemSelectionBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectItem: (item: StockItem) => void;
  onAddNew?: () => void;
  onCreateNewVariant?: (groupName: string) => void;
  showPurchaseRate?: boolean;
}

const ItemSelectionBottomSheet: React.FC<ItemSelectionBottomSheetProps> = ({ isOpen, onClose, onSelectItem, onAddNew, onCreateNewVariant, showPurchaseRate = true }) => {
    const { stockItems } = useAppContext();
    const [view, setView] = useState<'list' | 'variants'>('list');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedItemName, setSelectedItemName] = useState<string | null>(null);
    const [isRendered, setIsRendered] = useState(false);

    const sheetRef = useRef<HTMLDivElement>(null);
    const touchStartY = useRef(0);
    const [dragOffset, setDragOffset] = useState(0);
    const animationFrameId = useRef<number>();

    useEffect(() => {
        if (isOpen) {
            setIsRendered(true);
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    const handleClose = useCallback(() => {
        setTimeout(() => {
            setView('list');
            setSearchTerm('');
            setSelectedItemName(null);
        }, 300); // Reset state after animation
        onClose();
    }, [onClose]);
    
    const handleAnimationEnd = () => {
        if (!isOpen) setIsRendered(false);
    };
    
    const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
        const target = e.target as HTMLElement;
        const isHandle = target.closest('.drag-handle');
        const scrollable = target.closest('.overflow-y-auto');
        
        // Only allow dragging from the handle or if the scrollable content is at the top
        if (isHandle || (scrollable && scrollable.scrollTop === 0)) {
            touchStartY.current = e.touches[0].clientY;
        } else {
            touchStartY.current = 0; // Prevent dragging if scrolled down
        }
    };

    const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
        if (touchStartY.current === 0) return;
        const currentY = e.touches[0].clientY;
        const deltaY = currentY - touchStartY.current;
        if (deltaY > 0) {
            e.preventDefault();
            if (animationFrameId.current) {
                cancelAnimationFrame(animationFrameId.current);
            }
            animationFrameId.current = requestAnimationFrame(() => {
                setDragOffset(deltaY);
            });
        }
    };

    const handleTouchEnd = () => {
        if (touchStartY.current === 0) return;
        if (animationFrameId.current) {
            cancelAnimationFrame(animationFrameId.current);
        }
        const sheetHeight = sheetRef.current?.offsetHeight || 0;
        if (dragOffset > sheetHeight / 4) {
            handleClose();
        } else {
            setDragOffset(0);
        }
        touchStartY.current = 0;
    };


    const uniqueItemNames = useMemo(() => {
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        const names = [...new Set(stockItems.map(i => i.name).filter(Boolean) as string[])].sort();
        if (!searchTerm) return names;
        return names.filter(name => (name || '').toLowerCase().includes(lowerCaseSearchTerm));
    }, [stockItems, searchTerm]);

    const variants = useMemo(() => {
        if (!selectedItemName) return [];
        return stockItems.filter(i => i.name === selectedItemName);
    }, [stockItems, selectedItemName]);

    if (!isRendered) return null;

    return (
        <div onTransitionEnd={handleAnimationEnd}>
            <div 
                className={`fixed inset-0 bg-black/20 backdrop-blur-xs z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={handleClose}
            ></div>
            <div
                ref={sheetRef}
                className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl z-50 flex flex-col ${dragOffset > 0 ? '' : 'transition-transform duration-250 ease-soft-bounce'}`}
                style={{
                    height: '85vh',
                    maxHeight: '700px',
                    transform: isOpen ? `translateY(${dragOffset}px)` : 'translateY(100%)',
                }}
            >
                <div 
                    className="flex-shrink-0 p-4 cursor-grab drag-handle"
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                >
                    <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto"></div>
                </div>

                <div className="flex-1 relative overflow-hidden">
                    <div className={`absolute inset-0 transition-transform duration-300 ease-spring flex flex-col ${view === 'list' ? 'translate-x-0' : '-translate-x-full'}`}>
                        <div className="px-4 pb-2">
                           <h2 className="text-xl font-bold text-gray-900 mb-2">Select Stock Group</h2>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                </span>
                                <input type="text" placeholder="Search for a Stock Group..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-11 pr-4 py-3 bg-gray-100 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                            </div>
                        </div>
                        <ul className="flex-1 overflow-y-auto px-4">
                            {uniqueItemNames.map(name => (
                                <li key={name} onClick={() => { setSelectedItemName(name); setView('variants'); }} className="flex justify-between items-center py-4 border-b cursor-pointer group">
                                    <span className="font-semibold text-gray-800">{name}</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 group-hover:text-gray-700 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7-7" /></svg>
                                </li>
                            ))}
                        </ul>
                         {onAddNew && (
                            <div className="p-4 bg-white border-t">
                                <button onClick={onAddNew} className="w-full py-3 bg-blue-50 text-blue-700 font-bold rounded-lg hover:bg-blue-100">Create New Stock Group</button>
                            </div>
                         )}
                    </div>

                    <div className={`absolute inset-0 transition-transform duration-300 ease-spring flex flex-col ${view === 'variants' ? 'translate-x-0' : 'translate-x-full'}`}>
                        <div className="flex-shrink-0 p-4 flex items-center border-b">
                            <button onClick={() => setView('list')} className="p-2 -ml-2 text-gray-600">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                            </button>
                            <div className="text-center flex-1">
                                <h2 className="text-lg font-bold text-gray-900">Select Item</h2>
                                <p className="text-sm text-gray-500">{selectedItemName}</p>
                            </div>
                            <div className="w-8"></div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4">
                            <div className="border border-gray-200 rounded-lg overflow-hidden">
                                <table className="w-full text-sm text-left">
                                    <thead className="sticky top-0 bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-2 font-semibold text-gray-600">Size</th>
                                            <th className="px-4 py-2 text-right font-semibold text-gray-600">Stock</th>
                                            {showPurchaseRate && <th className="px-4 py-2 text-right font-semibold text-gray-600">P.Rate</th>}
                                            <th className="px-4 py-2 text-right font-semibold text-gray-600">Rate A</th>
                                            <th className="px-4 py-2 text-right font-semibold text-gray-600">MRP</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {variants.map(variant => (
                                            <tr key={variant.id} onClick={() => { onSelectItem(variant); handleClose(); }} className="border-b last:border-b-0 hover:bg-gray-50 cursor-pointer">
                                                <td className="px-4 py-3 font-semibold text-gray-800">{variant.size}</td>
                                                <td className="px-4 py-3 text-right font-medium text-gray-700">{variant.quantity}</td>
                                                {showPurchaseRate && <td className="px-4 py-3 text-right font-medium text-gray-700">{variant.purchaseRate ? `₹${variant.purchaseRate.toFixed(2)}` : 'N/A'}</td>}
                                                <td className="px-4 py-3 text-right font-medium text-gray-700">₹{variant.rateA.toFixed(2)}</td>
                                                <td className="px-4 py-3 text-right font-medium text-gray-700">₹{variant.mrp?.toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                         {onCreateNewVariant && (
                            <div className="p-4 bg-white border-t">
                                <button
                                    onClick={() => {
                                        if(selectedItemName) onCreateNewVariant(selectedItemName);
                                    }}
                                    className="w-full py-3 bg-green-50 text-green-700 font-bold rounded-lg hover:bg-green-100"
                                >
                                    Create New Item in this Group
                                </button>
                            </div>
                         )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ItemSelectionBottomSheet;