import React from 'react';
import { StockItem } from '../../types';

interface InventoryTableProps {
  items: StockItem[];
  onRowClick: (item: StockItem) => void;
}

const InventoryTable: React.FC<InventoryTableProps> = ({ items, onRowClick }) => {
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
              <tr key={item.name} onClick={() => onRowClick(item)} className="hover:bg-gray-50 transition-all duration-200 cursor-pointer hover:shadow-sm">
                <td className="py-4 px-4 whitespace-nowrap">
                  <div className="font-medium text-gray-900">{item.name}</div>
                </td>
                <td className="py-4 px-4 whitespace-nowrap text-right font-medium text-lg text-gray-800">{item.quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InventoryTable;