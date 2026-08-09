import React from 'react';
import { LineItem } from '../types';
import { ConfidenceBadge } from './ConfidenceBadge';
import { Layers, Plus, Trash2, Edit2 } from 'lucide-react';

interface LineItemsTableProps {
  lineItems: LineItem[];
  onUpdateLineItems: (items: LineItem[]) => void;
  onRequestEditItem?: (index: number, field: keyof LineItem, originalVal: string, newVal: string) => void;
}

export const LineItemsTable: React.FC<LineItemsTableProps> = ({
  lineItems,
  onUpdateLineItems,
  onRequestEditItem,
}) => {
  const handleItemBlur = (index: number, field: keyof LineItem, originalVal: string, newVal: string) => {
    if (originalVal === newVal) return;
    if (onRequestEditItem) {
      onRequestEditItem(index, field, originalVal, newVal);
    } else {
      const updated = [...lineItems];
      updated[index] = { ...updated[index], [field]: newVal };
      onUpdateLineItems(updated);
    }
  };

  const handleAddLine = () => {
    const newItem: LineItem = {
      id: `item-${Date.now()}`,
      description: 'New Hardware Product Item',
      quantity: '1 pcs',
      unitPrice: '$0.00',
      amount: '$0.00',
      confidence: 'High',
    };
    onUpdateLineItems([...lineItems, newItem]);
  };

  const handleDeleteLine = (index: number) => {
    const updated = lineItems.filter((_, i) => i !== index);
    onUpdateLineItems(updated);
  };

  // Check if any line item needs verification (Medium or Low)
  const itemsRequiringVerification = lineItems.filter((item) => item.confidence !== 'High');

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden" id="line-items-table-card">
      <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-blue-600 shrink-0" />
          <div>
            <h3 className="font-bold text-slate-800 text-xs sm:text-sm">Invoice Items ({lineItems.length})</h3>
            <p className="text-[11px] text-slate-500">Itemized breakdown of supplier goods and pricing</p>
          </div>
        </div>

        <button
          onClick={handleAddLine}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors shadow-xs"
          id="btn-add-line-item"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Item</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100/80 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase tracking-wider">
              <th className="px-4 py-3 w-10 text-center">#</th>
              <th className="px-4 py-3 min-w-[280px] w-1/2">Item Description</th>
              <th className="px-4 py-3 w-28">Quantity</th>
              <th className="px-4 py-3 w-32">Unit Price</th>
              <th className="px-4 py-3 w-32">Total Amount</th>
              {itemsRequiringVerification.length > 0 && (
                <th className="px-4 py-3 w-32">Verification</th>
              )}
              <th className="px-4 py-3 text-right w-12">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {lineItems.length === 0 ? (
              <tr>
                <td colSpan={itemsRequiringVerification.length > 0 ? 7 : 6} className="py-8 text-center text-slate-400 italic">
                  No line items extracted. Click &quot;Add Item&quot; to add manually.
                </td>
              </tr>
            ) : (
              lineItems.map((item, idx) => {
                const needsVerification = item.confidence !== 'High';
                return (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3 text-center font-bold text-slate-400">{idx + 1}</td>
                    
                    {/* Widen Item Description */}
                    <td className="px-4 py-3 min-w-[280px]">
                      <input
                        type="text"
                        defaultValue={item.description}
                        onBlur={(e) => handleItemBlur(idx, 'description', item.description, e.target.value)}
                        className="w-full px-2.5 py-1 border border-slate-200 rounded text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                        placeholder="Enter item product description..."
                      />
                      {item.reason && (
                        <p className="text-[10px] text-amber-800 mt-1 font-semibold flex items-center gap-1">
                          <span>⚠ {item.reason}</span>
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <input
                        type="text"
                        defaultValue={item.quantity}
                        onBlur={(e) => handleItemBlur(idx, 'quantity', item.quantity, e.target.value)}
                        className="w-full px-2.5 py-1 border border-slate-200 rounded text-xs text-slate-800 focus:ring-2 focus:ring-blue-500 bg-white"
                      />
                    </td>

                    <td className="px-4 py-3">
                      <input
                        type="text"
                        defaultValue={item.unitPrice}
                        onBlur={(e) => handleItemBlur(idx, 'unitPrice', item.unitPrice, e.target.value)}
                        className="w-full px-2.5 py-1 border border-slate-200 rounded text-xs text-slate-800 focus:ring-2 focus:ring-blue-500 bg-white font-mono"
                      />
                    </td>

                    <td className="px-4 py-3">
                      <input
                        type="text"
                        defaultValue={item.amount}
                        onBlur={(e) => handleItemBlur(idx, 'amount', item.amount, e.target.value)}
                        className="w-full px-2.5 py-1 border border-slate-200 rounded text-xs font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 bg-white font-mono"
                      />
                    </td>

                    {/* Show confidence badge ONLY if any item requires verification */}
                    {itemsRequiringVerification.length > 0 && (
                      <td className="px-4 py-3">
                        {needsVerification ? (
                          <ConfidenceBadge level={item.confidence} size="sm" />
                        ) : (
                          <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">
                            Verified High
                          </span>
                        )}
                      </td>
                    )}

                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDeleteLine(idx)}
                        className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-slate-100 transition-colors"
                        title="Delete item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
