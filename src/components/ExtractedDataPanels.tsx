import React, { useState } from 'react';
import { ExtractedInvoiceData, ExtractedField, LineItem, isFieldPresent } from '../types';
import { computeInvoiceReviewMetrics } from '../utils/reviewUtils';
import { ConfidenceBadge } from './ConfidenceBadge';
import { EditConfirmationModal, PendingEditState } from './EditConfirmationModal';
import {
  FileText,
  DollarSign,
  ListOrdered,
  ShieldCheck,
  Edit2,
  Check,
  X,
  AlertTriangle,
  CheckCircle2,
  FileCheck,
  Info,
  Plus,
  Trash2,
} from 'lucide-react';

interface ExtractedDataPanelsProps {
  data: ExtractedInvoiceData;
  onFieldUpdate: (fieldKey: keyof ExtractedInvoiceData, newValue: string) => void;
  onUpdateLineItems: (newLineItems: LineItem[]) => void;
  onVerifyAndApprove: () => void;
  onFlagForReview: () => void;
  verificationStatus: 'Pending Verification' | 'Verified & Approved' | 'Flagged for Review';
}

export const ExtractedDataPanels: React.FC<ExtractedDataPanelsProps> = ({
  data,
  onFieldUpdate,
  onUpdateLineItems,
  onVerifyAndApprove,
  onFlagForReview,
  verificationStatus,
}) => {
  // Inline editing state for header/totals fields
  const [editingFieldKey, setEditingFieldKey] = useState<keyof ExtractedInvoiceData | null>(null);
  const [tempFieldValue, setTempFieldValue] = useState<string>('');

  // Inline editing state for line items
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [tempItem, setTempItem] = useState<{
    description: string;
    quantity: string;
    unitPrice: string;
    amount: string;
  }>({ description: '', quantity: '', unitPrice: '', amount: '' });

  // Confirmation modal state
  const [pendingModalEdit, setPendingModalEdit] = useState<PendingEditState | null>(null);

  // Trigger Save for Field
  const handleTriggerFieldSave = (
    key: keyof ExtractedInvoiceData,
    fieldLabel: string,
    originalValue: string
  ) => {
    if (tempFieldValue === originalValue) {
      setEditingFieldKey(null);
      return;
    }
    setPendingModalEdit({
      type: 'field',
      fieldKey: key,
      fieldLabel,
      originalValue,
      newValue: tempFieldValue,
    });
  };

  // Trigger Edit Line Item
  const handleStartLineItemEdit = (index: number, item: LineItem) => {
    setEditingItemIndex(index);
    setTempItem({
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      amount: item.amount,
    });
  };

  // Trigger Save Line Item
  const handleTriggerLineItemSave = (index: number, item: LineItem) => {
    setPendingModalEdit({
      type: 'lineItem',
      fieldLabel: `Line Item #${index + 1}`,
      originalValue: `${item.description} (${item.quantity} @ ${item.unitPrice})`,
      newValue: `${tempItem.description} (${tempItem.quantity} @ ${tempItem.unitPrice})`,
      itemIndex: index,
      itemChanges: { ...tempItem },
    });
  };

  // Confirm Modal Action
  const handleConfirmModalSave = () => {
    if (!pendingModalEdit) return;

    if (pendingModalEdit.type === 'field' && pendingModalEdit.fieldKey) {
      onFieldUpdate(pendingModalEdit.fieldKey, pendingModalEdit.newValue);
      setEditingFieldKey(null);
    } else if (
      pendingModalEdit.type === 'lineItem' &&
      pendingModalEdit.itemIndex !== undefined &&
      pendingModalEdit.itemChanges
    ) {
      const idx = pendingModalEdit.itemIndex;
      const updated = [...data.lineItems];
      updated[idx] = {
        ...updated[idx],
        description: pendingModalEdit.itemChanges.description,
        quantity: pendingModalEdit.itemChanges.quantity,
        unitPrice: pendingModalEdit.itemChanges.unitPrice,
        amount: pendingModalEdit.itemChanges.amount,
        isEdited: true,
      };
      onUpdateLineItems(updated);
      setEditingItemIndex(null);
    }

    setPendingModalEdit(null);
  };

  const handleCancelModal = () => {
    setPendingModalEdit(null);
  };

  const handleAddLineItem = () => {
    const newItem: LineItem = {
      id: `item-${Date.now()}`,
      description: 'New Hardware Material / Supply Item',
      quantity: '1 pcs',
      unitPrice: '$0.00',
      amount: '$0.00',
      confidence: 'High',
    };
    onUpdateLineItems([...data.lineItems, newItem]);
  };

  const handleDeleteLineItem = (index: number) => {
    const updated = data.lineItems.filter((_, i) => i !== index);
    onUpdateLineItems(updated);
  };

  const metrics = computeInvoiceReviewMetrics(data, verificationStatus);
  const verificationItems = metrics.flaggedFields;
  const requiresVerification = metrics.requiresVerification || verificationStatus === 'Flagged for Review';

  // Helper renderer for Field Table Row
  const renderFieldRow = (
    fieldKey: keyof ExtractedInvoiceData,
    field: ExtractedField,
    fieldLabel: string
  ) => {
    const isEditing = editingFieldKey === fieldKey;
    const isNotDetected = field.value === 'Not confidently detected';

    return (
      <tr key={fieldKey} className="hover:bg-slate-50 transition-colors" id={`field-row-${fieldKey}`}>
        {/* Field Name */}
        <td className="px-4 py-3 text-xs font-semibold text-slate-700 w-1/4">
          <div className="flex items-center gap-1.5">
            <span>{fieldLabel}</span>
            {field.isEdited && (
              <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded font-bold uppercase">
                Edited
              </span>
            )}
          </div>
        </td>

        {/* Extracted Value */}
        <td className="px-4 py-3 text-xs font-bold text-slate-900 w-2/5">
          {isEditing ? (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={tempFieldValue}
                onChange={(e) => setTempFieldValue(e.target.value)}
                className="w-full px-2.5 py-1 border border-blue-500 rounded text-xs focus:ring-2 focus:ring-blue-500 bg-blue-50 text-slate-900 font-bold"
                placeholder="Enter verified value..."
                autoFocus
                id={`input-edit-${fieldKey}`}
              />
            </div>
          ) : (
            <span
              className={`inline-block px-2.5 py-1 rounded font-mono ${
                isNotDetected
                  ? 'text-rose-600 italic font-normal bg-rose-50 border border-rose-100'
                  : 'text-slate-900 bg-slate-50 border border-slate-200'
              }`}
            >
              {field.value}
            </span>
          )}
        </td>

        {/* Confidence Column */}
        <td className="px-4 py-3 w-1/5">
          <ConfidenceBadge level={field.confidence} isEdited={field.isEdited} size="sm" />
        </td>

        {/* Action Column */}
        <td className="px-4 py-3 text-right w-1/6">
          {isEditing ? (
            <div className="flex items-center justify-end gap-1">
              <button
                onClick={() => handleTriggerFieldSave(fieldKey, fieldLabel, field.value)}
                className="px-2.5 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 font-bold text-xs flex items-center gap-1 shadow-2xs"
                id={`btn-save-field-${fieldKey}`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save</span>
              </button>
              <button
                onClick={() => setEditingFieldKey(null)}
                className="p-1 rounded bg-slate-200 text-slate-700 hover:bg-slate-300"
                id={`btn-cancel-field-${fieldKey}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setEditingFieldKey(fieldKey);
                setTempFieldValue(field.value === 'Not confidently detected' ? '' : field.value);
              }}
              className="text-slate-600 hover:text-blue-700 px-2 py-1 rounded hover:bg-slate-100 transition-colors inline-flex items-center gap-1 text-xs font-bold"
              id={`btn-edit-field-${fieldKey}`}
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          )}
        </td>
      </tr>
    );
  };

  return (
    <div className="space-y-6" id="extracted-data-panels">
      {/* Confirmation Modal */}
      <EditConfirmationModal
        isOpen={!!pendingModalEdit}
        pendingEdit={pendingModalEdit}
        onConfirm={handleConfirmModalSave}
        onCancel={handleCancelModal}
      />

      {/* SECTION 1: Invoice Information */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600 shrink-0" />
            <h3 className="font-bold text-slate-800 text-sm sm:text-base">1. Invoice Information</h3>
          </div>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Header Fields
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-100/80 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">Field</th>
                <th className="px-4 py-2.5">Extracted Value</th>
                <th className="px-4 py-2.5">Confidence</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {renderFieldRow('supplierName', data.supplierName, 'Supplier Name')}
              {renderFieldRow('invoiceNumber', data.invoiceNumber, 'Invoice Number')}
              {renderFieldRow('invoiceDate', data.invoiceDate, 'Invoice Date')}
              {renderFieldRow('poNumber', data.poNumber, 'PO Number')}
              {renderFieldRow('paymentDueDate', data.paymentDueDate, 'Payment Due Date')}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 2: Invoice Totals */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-600 shrink-0" />
            <h3 className="font-bold text-slate-800 text-sm sm:text-base">2. Invoice Totals</h3>
          </div>
          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
            Total: {data.totalAmount.value}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-100/80 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">Financial Field</th>
                <th className="px-4 py-2.5">Amount (SGD)</th>
                <th className="px-4 py-2.5">Confidence</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {data.subtotal && isFieldPresent(data.subtotal) && renderFieldRow('subtotal', data.subtotal, 'Subtotal')}
              {data.gstAmount && isFieldPresent(data.gstAmount) && renderFieldRow('gstAmount', data.gstAmount, 'GST Amount')}
              {renderFieldRow('totalAmount', data.totalAmount, 'Total Amount')}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 3: Invoice Items */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ListOrdered className="w-4 h-4 text-blue-600 shrink-0" />
            <div>
              <h3 className="font-bold text-slate-800 text-sm sm:text-base">
                3. Invoice Items ({data.lineItems?.length || 0})
              </h3>
            </div>
          </div>

          <button
            onClick={handleAddLineItem}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors shadow-2xs"
            id="btn-add-line-item-panel"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Line</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-100/80 text-slate-600 font-bold border-b border-slate-200 text-[10px] uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 min-w-[240px]">Item Description</th>
                <th className="px-4 py-3 w-24">Quantity</th>
                <th className="px-4 py-3 w-28">Unit Price</th>
                <th className="px-4 py-3 w-28">Total Amount</th>
                <th className="px-4 py-3 w-28">Confidence</th>
                <th className="px-4 py-3 text-right w-24">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {data.lineItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 italic">
                    No line items extracted. Click "Add Line" to add manually.
                  </td>
                </tr>
              ) : (
                data.lineItems.map((item, idx) => {
                  const isEditingRow = editingItemIndex === idx;

                  return (
                    <tr key={item.id || idx} className="hover:bg-slate-50 transition-colors">
                      {/* Item Description (Wraps naturally, no truncation) */}
                      <td className="px-4 py-3 min-w-[240px] whitespace-normal break-words">
                        {isEditingRow ? (
                          <textarea
                            value={tempItem.description}
                            onChange={(e) =>
                              setTempItem((prev) => ({ ...prev, description: e.target.value }))
                            }
                            className="w-full p-2 border border-blue-500 rounded text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-blue-500 bg-blue-50/50"
                            rows={2}
                            placeholder="Product description..."
                          />
                        ) : (
                          <div>
                            <span className="font-semibold text-slate-900 leading-normal block">
                              {item.description}
                            </span>
                            {item.reason && (
                              <span className="text-[10px] text-amber-800 font-medium block mt-0.5">
                                ⚠ {item.reason}
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Quantity */}
                      <td className="px-4 py-3 w-24 font-mono">
                        {isEditingRow ? (
                          <input
                            type="text"
                            value={tempItem.quantity}
                            onChange={(e) =>
                              setTempItem((prev) => ({ ...prev, quantity: e.target.value }))
                            }
                            className="w-full px-2 py-1 border border-blue-500 rounded text-xs font-bold text-slate-900 bg-blue-50"
                          />
                        ) : (
                          <span className="text-slate-800 font-semibold">{item.quantity}</span>
                        )}
                      </td>

                      {/* Unit Price */}
                      <td className="px-4 py-3 w-28 font-mono">
                        {isEditingRow ? (
                          <input
                            type="text"
                            value={tempItem.unitPrice}
                            onChange={(e) =>
                              setTempItem((prev) => ({ ...prev, unitPrice: e.target.value }))
                            }
                            className="w-full px-2 py-1 border border-blue-500 rounded text-xs font-bold text-slate-900 bg-blue-50"
                          />
                        ) : (
                          <span className="text-slate-800 font-semibold">{item.unitPrice}</span>
                        )}
                      </td>

                      {/* Total Amount */}
                      <td className="px-4 py-3 w-28 font-mono">
                        {isEditingRow ? (
                          <input
                            type="text"
                            value={tempItem.amount}
                            onChange={(e) =>
                              setTempItem((prev) => ({ ...prev, amount: e.target.value }))
                            }
                            className="w-full px-2 py-1 border border-blue-500 rounded text-xs font-bold text-slate-900 bg-blue-50"
                          />
                        ) : (
                          <span className="text-slate-900 font-bold">{item.amount}</span>
                        )}
                      </td>

                      {/* Confidence */}
                      <td className="px-4 py-3 w-28">
                        <ConfidenceBadge level={item.confidence} isEdited={item.isEdited} size="sm" />
                      </td>

                      {/* Action Column */}
                      <td className="px-4 py-3 text-right w-24">
                        {isEditingRow ? (
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleTriggerLineItemSave(idx, item)}
                              className="px-2.5 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 font-bold text-xs flex items-center gap-1 shadow-2xs"
                              id={`btn-save-item-${idx}`}
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Save</span>
                            </button>
                            <button
                              onClick={() => setEditingItemIndex(null)}
                              className="p-1 rounded bg-slate-200 text-slate-700 hover:bg-slate-300"
                              id={`btn-cancel-item-${idx}`}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleStartLineItemEdit(idx, item)}
                              className="text-slate-600 hover:text-blue-700 px-2 py-1 rounded hover:bg-slate-100 transition-colors inline-flex items-center gap-1 text-xs font-bold"
                              id={`btn-edit-item-${idx}`}
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => handleDeleteLineItem(idx)}
                              className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-slate-100 transition-colors"
                              title="Delete row"
                              id={`btn-delete-item-${idx}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 4: Review Status */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
            <h3 className="font-bold text-slate-800 text-sm sm:text-base">4. Review Status</h3>
          </div>

          <div>
            {verificationStatus === 'Verified & Approved' ? (
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full font-bold uppercase flex items-center gap-1 border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Verified &amp; Approved
              </span>
            ) : verificationItems.length > 0 ? (
              <span className="text-[10px] bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full font-bold uppercase border border-amber-200">
                {verificationItems.length} Field{verificationItems.length === 1 ? '' : 's'} Requiring Attention
              </span>
            ) : verificationStatus === 'Flagged for Review' ? (
              <span className="text-[10px] bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full font-bold uppercase border border-amber-200">
                Flagged for Review (Manual)
              </span>
            ) : (
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full font-bold uppercase border border-emerald-200">
                No Verification Required
              </span>
            )}
          </div>
        </div>

        <div className="p-5 space-y-4">
          {verificationItems.length === 0 && verificationStatus !== 'Flagged for Review' ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 font-bold">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200 inline-block mb-1">
                  No Verification Required
                </span>
                <p className="text-xs font-medium text-emerald-800">
                  All fields were extracted with high confidence. Madam Lim can proceed to approve this invoice directly.
                </p>
              </div>
            </div>
          ) : verificationItems.length === 0 && verificationStatus === 'Flagged for Review' ? (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-600 text-white flex items-center justify-center shrink-0 font-bold">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded border border-amber-200 inline-block mb-1">
                  Flagged for Review (Manual)
                </span>
                <p className="text-xs font-medium text-amber-800">
                  All extracted fields have high confidence, but this invoice was manually flagged for follow-up review by Madam Lim.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs font-bold text-amber-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  The following field{verificationItems.length === 1 ? '' : 's'} require attention before final Accounts Payable approval:
                </span>
              </div>

              <div className="divide-y divide-slate-200 bg-white border border-slate-200 rounded-xl overflow-hidden">
                {verificationItems.map((item, idx) => (
                  <div key={idx} className="p-3.5 space-y-1.5 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 text-xs">{item.label}</span>
                      <ConfidenceBadge level={item.confidence} size="sm" />
                    </div>
                    <p className="text-xs font-mono text-slate-700 bg-slate-100 px-2 py-0.5 rounded w-fit">
                      Extracted Value: {item.value}
                    </p>
                    <p className="text-[11px] text-amber-900 font-medium">
                      <span className="font-bold">Reason Flagged: </span>
                      {item.reason}
                    </p>
                    <p className="text-[11px] text-blue-900 font-semibold flex items-center gap-1 pt-0.5">
                      <Info className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>Recommended Action: {item.recommendation}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons directly below Review Status */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-3 border-t border-slate-100">
            <button
              onClick={onFlagForReview}
              className="w-full sm:w-auto px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors border border-slate-300"
              id="btn-flag-for-review"
            >
              Flag for Review
            </button>

            <button
              onClick={onVerifyAndApprove}
              className={`w-full sm:w-auto px-6 py-2.5 font-bold text-xs rounded-xl transition-colors shadow-xs inline-flex items-center justify-center gap-2 ${
                verificationStatus === 'Verified & Approved'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
              id="btn-approve-invoice"
            >
              <FileCheck className="w-4 h-4" />
              <span>
                {verificationStatus === 'Verified & Approved'
                  ? 'Invoice Approved & Ready'
                  : 'Approve Invoice'}
              </span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
