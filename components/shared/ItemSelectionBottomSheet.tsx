import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { StockItem } from '../../types';
import { useAppContext } from '../../context/AppContext';

interface ItemSelectionBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectItem: (item: StockItem) => void;
  onAddNew: () => void;
}

const ItemSelectionBottomSheet: React.FC<ItemSelectionBottomSheetProps> = ({ isOpen, onClose, onSelectItem, onAddNew }) => {
    const { stockItems } = useAppContext();
    const [view, setView] = useState<'list' | 'variants'>('list');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedItemName, setSelectedItemName] = useState<string | null>(null);
    const [isRendered, setIsRendered] = useState(false);

    const sheetRef = useRef<HTMLDivElement>(null);
    const touchStartY = useRef(0);
    const [dragOffset, setDragOffset] = useState(0);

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
        const scrollable = (e.target as HTMLElement).closest('.overflow-y-auto');
        if (scrollable && scrollable.scrollTop > 0) {
            touchStartY.current = 0;
            return;
        }
        touchStartY.current = e.touches[0].clientY;
    };

    const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
        if (touchStartY.current === 0) return;
        const currentY = e.touches[0].clientY;
        const deltaY = currentY - touchStartY.current;
        if (deltaY > 0) {
            e.preventDefault();
            setDragOffset(deltaY);
        }
    };

    const handleTouchEnd = () => {
        if (touchStartY.current === 0) return;
        const sheetHeight = sheetRef.current?.offsetHeight || 0;
        if (dragOffset > sheetHeight / 4) {
            handleClose();
        }
        setDragOffset(0);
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
        <div onAnimationEnd={handleAnimationEnd}>
            <div 
                className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={handleClose}
            ></div>
            <div
                ref={sheetRef}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl z-50 flex flex-col ease-in-out ${dragOffset > 0 ? '' : 'transition-transform duration-300'}`}
                style={{
                    height: '85vh',
                    maxHeight: '700px',
                    transform: isOpen ? `translateY(${dragOffset}px)` : 'translateY(100%)',
                }}
            >
                <div className="flex-shrink-0 p-4">
                    <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto"></div>
                </div>

                <div className="flex-1 relative overflow-hidden">
                    <div className={`absolute inset-0 transition-transform duration-300 ease-in-out ${view === 'list' ? 'translate-x-0' : '-translate-x-full'}`}>
                        <div className="p-4"><input type="text" placeholder="Search for a Stock Group..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"/></div>
                        <ul className="h-[calc(100%-150px)] overflow-y-auto px-4">
                            {uniqueItemNames.map(name => (
                                <li key={name} onClick={() => { setSelectedItemName(name); setView('variants'); }} className="flex justify-between items-center py-4 border-b cursor-pointer group">
                                    <span className="font-semibold text-gray-800">{name}</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 group-hover:text-gray-700 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7-7" /></svg>
                                </li>
                            ))}
                        </ul>
                         <div className="p-4 absolute bottom-0 w-full bg-white border-t">
                             <button onClick={onAddNew} className="w-full py-3 bg-blue-50 text-blue-700 font-bold rounded-lg hover:bg-blue-100">Create New Stock Group</button>
                        </div>
                    </div>

                    <div className={`absolute inset-0 transition-transform duration-300 ease-in-out flex flex-col ${view === 'variants' ? 'translate-x-0' : 'translate-x-full'}`}>
                        <div className="flex-shrink-0 p-4 flex items-center"><button onClick={() => setView('list')} className="p-2 -ml-2 text-gray-600"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg></button><h3 className="font-bold text-lg text-center flex-1">{selectedItemName}</h3><div className="w-8"></div></div>
                        <div className="flex-1 overflow-y-auto">
                            <table className="w-full text-sm text-left"><thead className="sticky top-0 bg-gray-50"><tr><th className="px-4 py-2">Size</th><th className="px-4 py-2 text-right">Stock</th><th className="px-4 py-2 text-right">Rate</th><th className="px-4 py-2 text-right">MRP</th></tr></thead>
                                <tbody>{variants.map(variant => (<tr key={variant.id} onClick={() => { onSelectItem(variant); handleClose(); }} className="border-b hover:bg-gray-50 cursor-pointer"><td className="px-4 py-3 font-semibold">{variant.size}</td><td className="px-4 py-3 text-right">{variant.quantity}</td><td className="px-4 py-3 text-right">₹{variant.rateA.toFixed(2)}</td><td className="px-4 py-3 text-right">₹{variant.mrp?.toFixed(2)}</td></tr>))}</tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ItemSelectionBottomSheet;
