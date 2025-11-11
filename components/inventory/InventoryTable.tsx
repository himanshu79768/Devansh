import React from 'react';
import { StockItem } from '../../types';

interface InventoryTableProps {
  items: StockItem[];
  onRowClick: (item: StockItem) => void;
  isSelectionMode: boolean;
  selectedIds: string[];
  onRowTouchStart: (itemName: string) => void;
  onRowTouchEnd: () => void;
}

const InventoryTable: React.FC<InventoryTableProps> = ({ items, onRowClick, isSelectionMode, selectedIds, onRowTouchStart, onRowTouchEnd }) => {
  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-50">
            <tr>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock Group</th>
              <th className="py-3 px-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Stock Qty</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {items.map((item) => (
              <tr 
                key={item.name} 
                onClick={() => onRowClick(item)}
                onTouchStart={() => onRowTouchStart(item.name)}
                onMouseDown={() => onRowTouchStart(item.name)}
                onTouchEnd={onRowTouchEnd}
                onMouseUp={onRowTouchEnd}
                onMouseLeave={onRowTouchEnd}
                onContextMenu={(e) => { e.preventDefault(); }}
                className={`transition-colors cursor-pointer ${isSelectionMode ? 'select-none' : 'hover:bg-gray-50'} ${selectedIds.includes(item.name) ? 'bg-blue-100 hover:bg-blue-200' : 'hover:shadow-sm'}`}
              >
                <td className="py-3 px-4 whitespace-nowrap">
                  <div className="flex items-center">
                    {isSelectionMode && (
                        <div className={`w-6 h-6 mr-3 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selectedIds.includes(item.name) ? 'bg-blue-600 border-blue-600' : 'border-gray-400'}`}>
                            {selectedIds.includes(item.name) && <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                        </div>
                    )}
                    <div className="font-medium text-gray-900">{item.name}</div>
                  </div>
                </td>
                <td className="py-3 px-4 whitespace-nowrap text-right font-bold text-sm text-gray-900">{item.quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InventoryTable;
