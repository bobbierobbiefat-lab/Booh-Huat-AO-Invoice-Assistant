import React, { useState } from 'react';
import { ExtractedInvoiceData, ExtractedField, LineItem, isFieldPresent } from '../types';
import { ConfidenceBadge } from './ConfidenceBadge';
import { LineItemsTable } from './LineItemsTable';
import { EditConfirmationModal } from './EditConfirmationModal';
import {
  ChevronDown,
  ChevronUp,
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
  Maximize2,
  Minimize2,
  CheckCircle,
} from 'lucide-react';

interface ExtractedDataAccordionProps {
  data: ExtractedInvoiceData;
  onFieldUpdate: (fieldKey: keyof ExtractedInvoiceData, newValue: string) => void;
  onUpdateLineItems: (newLineItems: LineItem[]) => void;
  onVerifyAndApprove: () => void;
  onFlagForReview: () => void;
  verificationStatus: 'Pending Verification' | 'Verified & Approved' | 'Flagged for Review';
}

interface PendingEditState {
  fieldKey: keyof ExtractedInvoiceData;
  fieldLabel: string;
  originalValue: string;
  newValue: string;
}

export const ExtractedDataAccordion: React.FC<ExtractedDataAccordionProps> = ({
  data,
  onFieldUpdate,
  onUpdateLineItems,
  onVerifyAndApprove,
  onFlagForReview,
  verificationStatus,
}) => {
  // Accordion collapsed state for each section
  const [openSections, setOpenSections] = useState<{
    reviewStatus: boolean;
    invoiceInformation: boolean;
    invoiceTotals: boolean;
    invoiceItems: boolean;
  }>({
    reviewStatus: true,
    invoiceInformation: true,
    invoiceTotals: true,
    invoiceItems: true,
  });

  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [tempValue, setTempValue] = useState<string>('');
  const [pendingModalEdit, setPendingModalEdit] = useState<PendingEditState | null>(null);

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const setAllSections = (isOpen: boolean) => {
    setOpenSections({
      reviewStatus: isOpen,
      invoiceInformation: isOpen,
      invoiceTotals: isOpen,
      invoiceItems: isOpen,
    });
  };

  const handleStartEdit = (key: string, currentValue: string) => {
    setEditingKey(key);
    setTempValue(currentValue === 'Not confidently detected' ? '' : currentValue);
  };

  const handleTriggerSaveEdit = (key: keyof ExtractedInvoiceData, label: string, origValue: string) => {
    if (tempValue === origValue) {
      setEditingKey(null);
      return;
    }
    // Open Confirmation Dialog before saving
    setPendingModalEdit({
      fieldKey: key,
      fieldLabel: label,
      originalValue: origValue,
      newValue: tempValue,
    });
  };

  const handleConfirmModalSave = () => {
    if (!pendingModalEdit) return;
    onFieldUpdate(pendingModalEdit.fieldKey, pendingModalEdit.newValue);
    setPendingModalEdit(null);
    setEditingKey(null);
  };

  const handleCancelModal = () => {
    setPendingModalEdit(null);
  };

  const handleCancelEdit = () => {
    setEditingKey(null);
  };

  // Collect all fields across the document that need verification
  const collectVerificationFields = () => {
    const list: Array<{
      key: string;
      label: string;
      value: string;
      confidence: 'Medium' | 'Low';
      reason: string;
      recommendation: string;
    }> = [];

    const checkField = (field: ExtractedField, recMessage: string) => {
      if (field.confidence !== 'High' || field.value === 'Not confidently detected') {
        list.push({
          key: field.key,
          label: field.label,
          value: field.value,
          confidence: field.confidence === 'High' ? 'Medium' : field.confidence,
          reason: field.reason || field.value === 'Not confidently detected'
            ? 'Information missing or faint on physical document.'
            : 'Extracted with medium confidence. Requires verification.',
          recommendation: recMessage,
        });
      }
    };

    checkField(data.supplierName, 'Verify supplier name against standard vendor list.');
    checkField(data.invoiceNumber, 'Cross-check invoice number on document header.');
    checkField(data.invoiceDate, 'Confirm invoice date format (DD/MM/YYYY).');
    checkField(data.poNumber, 'Check PO number against Boon Huat hardware purchase log.');
    if (isFieldPresent(data.subtotal) && data.subtotal) checkField(data.subtotal, 'Verify line item calculations against subtotal.');
    if (isFieldPresent(data.gstAmount) && data.gstAmount) checkField(data.gstAmount, 'Confirm 9% GST calculation on tax invoice.');
    checkField(data.totalAmount, 'Check total payable amount including GST.');
    checkField(data.paymentDueDate, 'Verify payment terms and due date with supplier contract.');

    data.lineItems.forEach((item, idx) => {
      if (item.confidence !== 'High') {
        list.push({
          key: `line-item-${idx}`,
          label: `Line Item #${idx + 1}: ${item.description}`,
          value: `${item.quantity} @ ${item.unitPrice} = ${item.amount}`,
          confidence: item.confidence,
          reason: item.reason || 'Handwritten or low-contrast line item detail.',
          recommendation: 'Verify description, quantity, and unit price against site delivery receipt.',
        });
      }
    });

    return list;
  };

  const verificationItems = collectVerificationFields();
  const requiresVerification = verificationItems.length > 0;

  // Helper render function for an editable field row (without scattered confidence badges!)
  const renderFieldRow = (key: keyof ExtractedInvoiceData, field: ExtractedField) => {
    const isNotDetected = field.value === 'Not confidently detected';
    const isEditing = editingKey === key;
    const isFlagged = field.confidence !== 'High' || isNotDetected;

    return (
      <tr key={key} className="hover:bg-slate-50 transition-colors" id={`field-row-${key}`}>
        {/* Field Name */}
        <td className="px-4 py-3 text-xs font-semibold text-slate-700 w-1/3">
          <div className="flex items-center gap-1.5">
            <span>{field.label}</span>
            {field.isEdited && (
              <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded font-bold uppercase">
                Edited
              </span>
            )}
            {isFlagged && !field.isEdited && (
              <span className="text-[10px] bg-amber-100 text-amber-900 px-1.5 py-0.2 rounded font-bold uppercase">
                Requires Review
              </span>
            )}
          </div>
        </td>

        {/* Extracted Value / Edit Input */}
        <td className="px-4 py-3 text-xs font-bold text-slate-900 w-1/2">
          {isEditing ? (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={tempValue}
                onChange={(e) => setTempValue(e.target.value)}
                className="w-full px-2.5 py-1 border border-blue-500 rounded text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-blue-50 text-slate-900 font-bold"
                placeholder="Enter verified value..."
                autoFocus
                id={`input-edit-${key}`}
              />
              <button
                onClick={() => handleTriggerSaveEdit(key, field.label, field.value)}
                className="p-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 shrink-0 font-bold text-xs flex items-center gap-1"
                title="Save Edit"
                id={`btn-save-${key}`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save</span>
              </button>
              <button
                onClick={handleCancelEdit}
                className="p-1 rounded bg-slate-200 text-slate-700 hover:bg-slate-300 shrink-0"
                title="Cancel"
                id={`btn-cancel-${key}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <span
              className={`inline-block px-2.5 py-1 rounded font-mono ${
                isFlagged
                  ? 'bg-amber-50 text-amber-900 border border-amber-200 font-bold'
                  : isNotDetected
                  ? 'text-rose-600 italic font-normal bg-rose-50 border border-rose-100'
                  : 'text-slate-900'
              }`}
            >
              {field.value}
            </span>
          )}
        </td>

        {/* Action Button */}
        <td className="px-4 py-3 text-right w-1/6">
          {!isEditing && (
            <button
              onClick={() => handleStartEdit(key, field.value)}
              className="text-slate-500 hover:text-blue-700 p-1 rounded hover:bg-slate-100 transition-colors inline-flex items-center gap-1 text-xs font-bold"
              title="Edit field value"
              id={`btn-edit-${key}`}
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Edit</span>
            </button>
          )}
        </td>
      </tr>
    );
  };

  return (
    <div className="space-y-4" id="extracted-data-accordion-card">
      {/* Edit Confirmation Modal */}
      <EditConfirmationModal
        isOpen={!!pendingModalEdit}
        pendingEdit={pendingModalEdit}
        onConfirm={handleConfirmModalSave}
        onCancel={handleCancelModal}
      />

      {/* Accordion Control Bar */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-slate-800 text-sm sm:text-base">Extracted Invoice Fields</h3>
          <span className="text-xs text-slate-500 font-normal">
            ({requiresVerification ? `${verificationItems.length} item(s) flagged for Madam Lim` : 'All fields verified clear'})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setAllSections(true)}
            className="text-[11px] font-bold text-blue-700 hover:text-blue-800 hover:bg-blue-50 px-2.5 py-1 rounded transition-colors inline-flex items-center gap-1"
            id="btn-expand-all"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Expand All</span>
          </button>
          <span className="text-slate-300">|</span>
          <button
            onClick={() => setAllSections(false)}
            className="text-[11px] font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 px-2.5 py-1 rounded transition-colors inline-flex items-center gap-1"
            id="btn-collapse-all"
          >
            <Minimize2 className="w-3 h-3" />
            <span>Collapse All</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: Review Status */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <button
          onClick={() => toggleSection('reviewStatus')}
          className="w-full px-5 py-3.5 bg-slate-50 hover:bg-slate-100/80 transition-colors flex items-center justify-between text-left border-b border-slate-100"
          id="accordion-header-review-status"
        >
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="font-bold text-slate-800 text-xs sm:text-sm">
              Review Status
            </span>
            {verificationStatus === 'Verified & Approved' ? (
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold uppercase flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                Verified &amp; Approved
              </span>
            ) : requiresVerification ? (
              <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-bold uppercase">
                {verificationItems.length} Fields Requiring Verification
              </span>
            ) : (
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold uppercase">
                No Verification Required
              </span>
            )}
          </div>
          {openSections.reviewStatus ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {openSections.reviewStatus && (
          <div className="p-4 space-y-4">
            
            {/* Dedicated "Verification Required" Card */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <AlertTriangle className={`w-4 h-4 ${requiresVerification ? 'text-amber-600' : 'text-emerald-600'}`} />
                <span>Verification Required Section</span>
              </h4>

              {!requiresVerification ? (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-2 text-xs font-bold text-emerald-900">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>No verification required. All extracted invoice fields met high confidence standards.</span>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-xs text-slate-600 font-medium">
                    The following fields require Madam Lim's review before final approval:
                  </p>
                  <div className="divide-y divide-slate-200 bg-white border border-slate-200 rounded-lg overflow-hidden">
                    {verificationItems.map((item, idx) => (
                      <div key={idx} className="p-3.5 space-y-1.5 hover:bg-slate-50 transition-colors">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 text-xs">{item.label}</span>
                          <ConfidenceBadge level={item.confidence} size="sm" />
                        </div>
                        <p className="text-xs font-mono text-slate-700 bg-slate-100 px-2 py-0.5 rounded w-fit">
                          Extracted Value: {item.value}
                        </p>
                        <p className="text-[11px] text-amber-800 font-medium">
                          <span className="font-bold">Reason Flagged: </span>{item.reason}
                        </p>
                        <p className="text-[11px] text-blue-800 font-semibold flex items-center gap-1">
                          <Info className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span>Action: {item.recommendation}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Verification Actions Bar */}
            <div className="p-4 bg-slate-900 text-white rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div>
                <p className="text-xs font-bold text-slate-100">Madam Lim Approval Action</p>
                <p className="text-[11px] text-slate-400">
                  {verificationStatus === 'Verified & Approved'
                    ? 'This invoice is approved and ready for Excel export.'
                    : 'Approve or flag this invoice after reviewing the extracted details.'}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={onVerifyAndApprove}
                  className={`px-4 py-2 font-bold text-xs rounded-lg transition-colors shadow-xs inline-flex items-center gap-1.5 ${
                    verificationStatus === 'Verified & Approved'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-blue-600 hover:bg-blue-500 text-white'
                  }`}
                  id="btn-approve-accordion"
                >
                  <FileCheck className="w-4 h-4" />
                  <span>{verificationStatus === 'Verified & Approved' ? 'Approved & Ready' : 'Approve Invoice'}</span>
                </button>
                
                <button
                  onClick={onFlagForReview}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-lg transition-colors border border-slate-700"
                  id="btn-flag-accordion"
                >
                  Flag for Review
                </button>
              </div>
            </div>

          </div>
        )}
      </div>

      {/* SECTION 2: Invoice Information */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <button
          onClick={() => toggleSection('invoiceInformation')}
          className="w-full px-5 py-3.5 bg-slate-50 hover:bg-slate-100/80 transition-colors flex items-center justify-between text-left border-b border-slate-100"
          id="accordion-header-invoice-information"
        >
          <div className="flex items-center gap-2.5">
            <FileText className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="font-bold text-slate-800 text-xs sm:text-sm">
              Invoice Information
            </span>
          </div>
          {openSections.invoiceInformation ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {openSections.invoiceInformation && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-100/60 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="px-4 py-2">Field</th>
                  <th className="px-4 py-2">Value</th>
                  <th className="px-4 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {renderFieldRow('supplierName', data.supplierName)}
                {renderFieldRow('invoiceNumber', data.invoiceNumber)}
                {renderFieldRow('invoiceDate', data.invoiceDate)}
                {renderFieldRow('poNumber', data.poNumber)}
                {renderFieldRow('paymentDueDate', data.paymentDueDate)}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* SECTION 3: Invoice Totals */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <button
          onClick={() => toggleSection('invoiceTotals')}
          className="w-full px-5 py-3.5 bg-slate-50 hover:bg-slate-100/80 transition-colors flex items-center justify-between text-left border-b border-slate-100"
          id="accordion-header-invoice-totals"
        >
          <div className="flex items-center gap-2.5">
            <DollarSign className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-bold text-slate-800 text-xs sm:text-sm">
              Invoice Totals
            </span>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
              Total: {data.totalAmount.value}
            </span>
          </div>
          {openSections.invoiceTotals ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {openSections.invoiceTotals && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-100/60 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="px-4 py-2">Financial Field</th>
                  <th className="px-4 py-2">Amount (SGD)</th>
                  <th className="px-4 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.subtotal && isFieldPresent(data.subtotal) && renderFieldRow('subtotal', data.subtotal)}
                {data.gstAmount && isFieldPresent(data.gstAmount) && renderFieldRow('gstAmount', data.gstAmount)}
                {renderFieldRow('totalAmount', data.totalAmount)}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* SECTION 4: Invoice Items */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <button
          onClick={() => toggleSection('invoiceItems')}
          className="w-full px-5 py-3.5 bg-slate-50 hover:bg-slate-100/80 transition-colors flex items-center justify-between text-left border-b border-slate-100"
          id="accordion-header-invoice-items"
        >
          <div className="flex items-center gap-2.5">
            <ListOrdered className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="font-bold text-slate-800 text-xs sm:text-sm">
              Invoice Items ({data.lineItems?.length || 0} item)
            </span>
          </div>
          {openSections.invoiceItems ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {openSections.invoiceItems && (
          <div className="p-4 space-y-4">
            {/* Clean LineItemsTable with widened Item Description column, no redundant summary card above */}
            <LineItemsTable
              lineItems={data.lineItems}
              onUpdateLineItems={onUpdateLineItems}
            />
          </div>
        )}
      </div>

    </div>
  );
};
