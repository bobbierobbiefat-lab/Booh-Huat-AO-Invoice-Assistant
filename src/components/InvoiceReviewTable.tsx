import React, { useState } from 'react';
import { ExtractedField, ExtractedInvoiceData, isFieldPresent } from '../types';
import { ConfidenceBadge } from './ConfidenceBadge';
import { Edit2, Check, X } from 'lucide-react';

interface InvoiceReviewTableProps {
  data: ExtractedInvoiceData;
  onFieldUpdate: (fieldKey: keyof ExtractedInvoiceData, newValue: string) => void;
}

export const InvoiceReviewTable: React.FC<InvoiceReviewTableProps> = ({
  data,
  onFieldUpdate,
}) => {
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [tempValue, setTempValue] = useState<string>('');

  const fieldsList: { key: keyof ExtractedInvoiceData; field: ExtractedField }[] = [
    { key: 'poNumber', field: data.poNumber },
    { key: 'supplierName', field: data.supplierName },
    { key: 'invoiceNumber', field: data.invoiceNumber },
    { key: 'invoiceDate', field: data.invoiceDate },
    { key: 'itemDescriptionSummary', field: data.itemDescriptionSummary },
    { key: 'quantitySummary', field: data.quantitySummary },
    { key: 'unitPriceSummary', field: data.unitPriceSummary },
    ...(isFieldPresent(data.subtotal) && data.subtotal ? [{ key: 'subtotal' as keyof ExtractedInvoiceData, field: data.subtotal }] : []),
    ...(isFieldPresent(data.gstAmount) && data.gstAmount ? [{ key: 'gstAmount' as keyof ExtractedInvoiceData, field: data.gstAmount }] : []),
    { key: 'totalAmount', field: data.totalAmount },
    { key: 'paymentDueDate', field: data.paymentDueDate },
  ];

  const handleStartEdit = (key: string, currentValue: string) => {
    setEditingKey(key);
    setTempValue(currentValue === 'Not confidently detected' ? '' : currentValue);
  };

  const handleSaveEdit = (key: keyof ExtractedInvoiceData) => {
    onFieldUpdate(key, tempValue);
    setEditingKey(null);
  };

  const handleCancelEdit = () => {
    setEditingKey(null);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden" id="invoice-review-table-card">
      
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
        <div>
          <h3 className="font-bold text-slate-800 text-sm sm:text-base">Extracted Invoice Data</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Original extracted values • Madam Lim can edit any field to verify
          </p>
        </div>
        <span className="text-[11px] font-bold px-2.5 py-1 rounded bg-blue-50 text-blue-700 border border-blue-100 uppercase tracking-wider">
          Editable View
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left" id="review-table">
          <thead className="bg-slate-50 sticky top-0 border-b border-slate-100">
            <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <th className="px-6 py-3.5">Field Name</th>
              <th className="px-6 py-3.5">Extracted Value</th>
              <th className="px-6 py-3.5">Confidence</th>
              <th className="px-6 py-3.5">Extraction Notes</th>
              <th className="px-6 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {fieldsList.map(({ key, field }) => {
              const isNotDetected = field.value === 'Not confidently detected';
              const isEditing = editingKey === key;
              const isMedium = field.confidence === 'Medium';
              const isLow = field.confidence === 'Low';

              return (
                <tr
                  key={key}
                  className="hover:bg-slate-50/80 transition-colors"
                  id={`review-row-${key}`}
                >
                  {/* Field Label */}
                  <td className={`px-6 py-4 text-sm font-medium ${isMedium || isLow ? 'text-amber-700 font-bold' : 'text-slate-600'}`}>
                    <div className="flex items-center gap-1.5">
                      <span>{field.label}</span>
                      {field.isEdited && (
                        <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded font-bold uppercase">
                          Edited
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Extracted Value / Edit Mode */}
                  <td className="px-6 py-4">
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={tempValue}
                          onChange={(e) => setTempValue(e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-blue-400 rounded text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-blue-50/50 text-slate-900 font-bold"
                          placeholder="Enter verified value..."
                          autoFocus
                          id={`input-edit-${key}`}
                        />
                        <button
                          onClick={() => handleSaveEdit(key)}
                          className="p-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 shadow-xs shrink-0"
                          title="Save change"
                          id={`btn-save-${key}`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="p-1.5 rounded bg-slate-200 text-slate-700 hover:bg-slate-300 shrink-0"
                          title="Cancel"
                          id={`btn-cancel-${key}`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <span
                        className={`text-sm font-bold ${
                          isMedium
                            ? 'bg-yellow-50 text-yellow-900 px-2 py-1 rounded border border-yellow-200'
                            : isLow
                            ? 'bg-red-50 text-red-900 px-2 py-1 rounded border border-red-200'
                            : isNotDetected
                            ? 'text-rose-600 italic font-normal bg-rose-50 px-2 py-0.5 rounded border border-rose-200'
                            : 'text-slate-900'
                        }`}
                      >
                        {field.value}
                      </span>
                    )}
                  </td>

                  {/* Confidence Badge */}
                  <td className="px-6 py-4">
                    <ConfidenceBadge level={field.confidence} size="sm" />
                  </td>

                  {/* Explanation / Flag Reason */}
                  <td className="px-6 py-4 text-xs text-slate-500">
                    {field.reason ? (
                      <span className="text-[11px] text-amber-800 bg-amber-50 px-2 py-1 rounded border border-amber-200 inline-block font-medium">
                        {field.reason}
                      </span>
                    ) : (
                      <span className="text-slate-300 text-xs">—</span>
                    )}
                  </td>

                  {/* Action Edit */}
                  <td className="px-6 py-4 text-right">
                    {!isEditing && (
                      <button
                        onClick={() => handleStartEdit(key, field.value)}
                        className="text-slate-500 hover:text-blue-700 p-1.5 rounded hover:bg-slate-100 transition-colors inline-flex items-center gap-1 text-xs font-bold"
                        title="Edit value"
                        id={`btn-edit-${key}`}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Edit</span>
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

    </div>
  );
};
