
import React from 'react';
import { StockItem } from '../../types';

interface InventoryTableProps {
  items: StockItem[];
  onEdit: (item: StockItem) => void;
  onRowClick: (item: StockItem) => void;
}

const InventoryTable: React.FC<InventoryTableProps> = ({ items, onEdit, onRowClick }) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white">
        <thead className="bg-gray-50">
          <tr>
            <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item Name</th>
            <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Group</th>
            <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Size</th>
            <th className="py-3 px-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Stock Qty</th>
            <th className="py-3 px-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Rate A</th>
            <th className="py-3 px-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">MRP</th>
            <th className="py-3 px-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {items.map((item) => (
            <tr key={item.id} onClick={() => onRowClick(item)} className="hover:bg-gray-50 transition-colors cursor-pointer">
              <td className="py-4 px-4 whitespace-nowrap">
                <div className="font-medium text-gray-900">{item.name}</div>
                <div className="text-sm text-gray-500">{item.stockCategory}</div>
              </td>
              <td className="py-4 px-4 whitespace-nowrap text-sm text-gray-600">{item.stockGroup}</td>
              <td className="py-4 px-4 whitespace-nowrap text-sm text-gray-600">{item.size}</td>
              <td className="py-4 px-4 whitespace-nowrap text-right font-medium text-lg text-gray-800">{item.quantity}</td>
              <td className="py-4 px-4 whitespace-nowrap text-right text-gray-700">₹{(item.rateA || 0).toFixed(2)}</td>
              <td className="py-4 px-4 whitespace-nowrap text-right text-gray-700">₹{(item.mrp || 0).toFixed(2)}</td>
              <td className="py-4 px-4 whitespace-nowrap text-center">
                <button 
                  onClick={(e) => {
                      e.stopPropagation();
                      onEdit(item);
                  }}
                  className="text-blue-600 hover:text-blue-800 font-semibold"
                >
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default InventoryTable;
