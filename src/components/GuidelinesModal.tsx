import React from 'react';
import { X, CheckCircle2, ShieldAlert, Scale, HelpCircle } from 'lucide-react';

interface GuidelinesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuidelinesModal: React.FC<GuidelinesModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto" id="guidelines-modal-backdrop">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-2xl w-full overflow-hidden" id="guidelines-modal-card">
        
        {/* Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-bold text-base">Boon Huat AP Invoice Assistant — Operational Rules</h2>
              <p className="text-xs text-slate-400">Accounts Payable Extraction &amp; Quality Guidelines</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
            id="btn-close-guidelines"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-xs text-slate-700 leading-relaxed max-h-[75vh] overflow-y-auto">
          
          <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-lg text-amber-950 font-medium">
            <p className="font-bold text-sm text-amber-900 mb-1">
              Purpose &amp; Objective for Madam Lim:
            </p>
            <p>
              To automate manual invoice data entry from supplier invoices (PDF, JPEG, PNG, scanned, and handwritten documents) to reduce errors while ensuring absolute accuracy, transparency, and fairness.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              1. Extracted Standard Fields
            </h3>
            <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200 font-medium">
              <div>• Supplier Name</div>
              <div>• Invoice Number</div>
              <div>• Invoice Date</div>
              <div>• Purchase Order (PO) Number</div>
              <div>• Item Description(s)</div>
              <div>• Quantity</div>
              <div>• Unit Price</div>
              <div>• Subtotal</div>
              <div>• GST Amount</div>
              <div>• Total Amount</div>
              <div>• Payment Due Date</div>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Scale className="w-4 h-4 text-blue-600" />
              2. Core Data Rules
            </h3>
            <ul className="list-disc list-inside space-y-1.5 pl-1">
              <li>
                <strong>Exact Preservation:</strong> Maintain all original values exactly as shown on the invoice. Do not calculate, estimate, or modify values.
              </li>
              <li>
                <strong>No Guesswork:</strong> If a field cannot be confidently identified, return <span className="font-semibold text-rose-700">&quot;Not confidently detected&quot;</span>.
              </li>
              <li>
                <strong>Confidence Ratings:</strong> Assign High, Medium, or Low confidence to every field.
              </li>
              <li>
                <strong>Simple English Reasons:</strong> Explain Medium or Low ratings in plain business language (e.g. handwriting hard to read, blurry image, text cut off, missing information).
              </li>
            </ul>
          </div>

          <div className="space-y-2 border-t border-slate-200 pt-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              3. Human Decision Supremacy
            </h3>
            <p className="bg-slate-100 p-3 rounded-lg border border-slate-200 font-semibold text-slate-800">
              The AI Assistant NEVER approves, rejects, or executes payment decisions. Its sole role is extraction and flagging. Madam Lim and Mr. Boon retain complete oversight and control.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 text-sm">4. Supplier Fairness Policy</h3>
            <p>
              Treat every supplier fairly and consistently regardless of company size, invoice format, or previous transaction volume.
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 text-white font-bold rounded-lg text-xs hover:bg-slate-800 transition-colors"
          >
            I Understand Rules
          </button>
        </div>

      </div>
    </div>
  );
};
