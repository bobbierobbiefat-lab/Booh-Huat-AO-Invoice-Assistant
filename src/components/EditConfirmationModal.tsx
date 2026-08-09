import React from 'react';
import { AlertCircle, CheckCircle2, X, RefreshCw } from 'lucide-react';

export interface PendingEditState {
  type: 'field' | 'lineItem';
  fieldKey?: string;
  fieldLabel: string;
  originalValue: string;
  newValue: string;
  itemIndex?: number;
  itemChanges?: {
    description: string;
    quantity: string;
    unitPrice: string;
    amount: string;
  };
}

interface EditConfirmationModalProps {
  isOpen: boolean;
  pendingEdit: PendingEditState | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export const EditConfirmationModal: React.FC<EditConfirmationModalProps> = ({
  isOpen,
  pendingEdit,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen || !pendingEdit) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div
        className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden"
        id="edit-confirmation-modal"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2 text-blue-700 font-bold text-sm sm:text-base">
            <AlertCircle className="w-5 h-5 text-blue-600 shrink-0" />
            <span>Confirm Extracted Data Changes</span>
          </div>
          <button
            onClick={onCancel}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
            title="Cancel"
            id="btn-close-modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 text-xs text-slate-700">
          <p className="font-bold text-slate-800 text-sm">
            Are you sure you want to save these changes?
          </p>
          <p className="text-slate-500">
            You are updating extracted Accounts Payable data for Boon Huat Hardware records. All affected totals, summaries, and Excel previews will be updated immediately.
          </p>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Target Section / Field
              </span>
              <span className="font-bold text-slate-900 text-xs sm:text-sm">
                {pendingEdit.fieldLabel}
              </span>
            </div>

            {pendingEdit.type === 'field' ? (
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Original Value
                  </span>
                  <span className="font-mono text-slate-500 line-through bg-slate-100 px-2 py-1 rounded inline-block mt-0.5 max-w-full truncate text-[11px]">
                    {pendingEdit.originalValue || 'Blank'}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-blue-800 uppercase tracking-wider block">
                    New Value
                  </span>
                  <span className="font-mono font-bold text-blue-900 bg-blue-100/80 px-2 py-1 rounded inline-block mt-0.5 max-w-full truncate text-[11px]">
                    {pendingEdit.newValue || 'Blank'}
                  </span>
                </div>
              </div>
            ) : pendingEdit.itemChanges ? (
              <div className="space-y-2 pt-2 border-t border-slate-200 text-[11px]">
                <div className="space-y-1">
                  <span className="font-bold text-slate-700 block">Item Description:</span>
                  <p className="p-2 bg-blue-50 text-blue-900 rounded font-semibold border border-blue-100 leading-relaxed">
                    {pendingEdit.itemChanges.description}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1 text-center font-mono">
                  <div className="bg-slate-100 p-1.5 rounded">
                    <span className="text-[9px] text-slate-400 uppercase block font-sans">Qty</span>
                    <span className="font-bold text-slate-800">{pendingEdit.itemChanges.quantity}</span>
                  </div>
                  <div className="bg-slate-100 p-1.5 rounded">
                    <span className="text-[9px] text-slate-400 uppercase block font-sans">Unit Price</span>
                    <span className="font-bold text-slate-800">{pendingEdit.itemChanges.unitPrice}</span>
                  </div>
                  <div className="bg-blue-100 p-1.5 rounded">
                    <span className="text-[9px] text-blue-800 uppercase block font-sans font-bold">Total</span>
                    <span className="font-bold text-blue-900">{pendingEdit.itemChanges.amount}</span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition-colors"
            id="btn-cancel-modal-confirm"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors shadow-xs inline-flex items-center gap-1.5"
            id="btn-confirm-modal-save"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Confirm &amp; Save Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
};
