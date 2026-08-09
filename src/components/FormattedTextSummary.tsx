import React, { useState } from 'react';
import { ExtractedInvoiceData, isFieldPresent } from '../types';
import {
  Copy,
  Check,
  FileText,
  FileSpreadsheet,
  Table,
  Lock,
  Building2,
  Calendar,
  DollarSign,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface FormattedTextSummaryProps {
  data: ExtractedInvoiceData;
  verificationStatus: 'Pending Verification' | 'Verified & Approved' | 'Flagged for Review';
  onApproveInvoice?: () => void;
}

export const FormattedTextSummary: React.FC<FormattedTextSummaryProps> = ({
  data,
  verificationStatus,
  onApproveInvoice,
}) => {
  const [activeTab, setActiveTab] = useState<'summary' | 'excel'>('summary');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedExcelNoHeaders, setCopiedExcelNoHeaders] = useState(false);
  const [copiedExcelWithHeaders, setCopiedExcelWithHeaders] = useState(false);

  const isApproved = verificationStatus === 'Verified & Approved';

  // Helper to sanitize single-line tab output
  const cleanVal = (val: string | undefined) => {
    if (!val) return 'Not confidently detected';
    return val.replace(/[\t\r\n]+/g, ' ').trim();
  };

  const hasSubtotal = isFieldPresent(data.subtotal);
  const hasGst = isFieldPresent(data.gstAmount);

  // Plain summary text
  const summaryTextForClipboard = [
    `Boon Huat Hardware & Supplies Pte Ltd - Invoice Extraction Summary\n`,
    `Supplier Name: ${cleanVal(data.supplierName.value)}`,
    `Invoice Number: ${cleanVal(data.invoiceNumber.value)}`,
    `Invoice Date: ${cleanVal(data.invoiceDate.value)}`,
    `PO Number: ${cleanVal(data.poNumber.value)}`,
    `Item Summary: ${cleanVal(data.itemDescriptionSummary.value)}`,
    `Quantity: ${cleanVal(data.quantitySummary.value)}`,
    `Unit Price: ${cleanVal(data.unitPriceSummary.value)}`,
    ...(hasSubtotal && data.subtotal ? [`Subtotal: ${cleanVal(data.subtotal.value)}`] : []),
    ...(hasGst && data.gstAmount ? [`GST Amount: ${cleanVal(data.gstAmount.value)}`] : []),
    `Total Amount: ${cleanVal(data.totalAmount.value)}`,
    `Payment Due Date: ${cleanVal(data.paymentDueDate.value)}`,
    `\n------------------------------------`,
    `AP Verification Status: ${verificationStatus}`,
  ].join('\n');

  // Excel Columns dynamically structured based on document presence
  const excelColumns = [
    { label: 'Supplier Name', value: cleanVal(data.supplierName.value) },
    { label: 'Invoice Number', value: cleanVal(data.invoiceNumber.value) },
    { label: 'Invoice Date', value: cleanVal(data.invoiceDate.value) },
    { label: 'PO Number', value: cleanVal(data.poNumber.value) },
    { label: 'Item Description', value: cleanVal(data.itemDescriptionSummary.value) },
    { label: 'Quantity', value: cleanVal(data.quantitySummary.value) },
    { label: 'Unit Price', value: cleanVal(data.unitPriceSummary.value) },
    ...(hasSubtotal && data.subtotal ? [{ label: 'Subtotal', value: cleanVal(data.subtotal.value) }] : []),
    ...(hasGst && data.gstAmount ? [{ label: 'GST Amount', value: cleanVal(data.gstAmount.value) }] : []),
    { label: 'Total Amount', value: cleanVal(data.totalAmount.value) },
    { label: 'Payment Due Date', value: cleanVal(data.paymentDueDate.value) },
  ];

  const headersTabRow = excelColumns.map((col) => col.label).join('\t');
  const valuesTabRow = excelColumns.map((col) => col.value).join('\t');

  const handleCopySummary = () => {
    if (!isApproved) return;
    navigator.clipboard.writeText(summaryTextForClipboard);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const handleCopyExcelData = (includeHeaders: boolean) => {
    if (!isApproved) return;
    const textToCopy = includeHeaders ? `${headersTabRow}\n${valuesTabRow}` : valuesTabRow;
    navigator.clipboard.writeText(textToCopy);

    if (includeHeaders) {
      setCopiedExcelWithHeaders(true);
      setTimeout(() => setCopiedExcelWithHeaders(false), 2000);
    } else {
      setCopiedExcelNoHeaders(true);
      setTimeout(() => setCopiedExcelNoHeaders(false), 2000);
    }
  };

  return (
    <div
      className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden w-full my-8"
      id="summary-and-excel-preview-section"
    >
      {/* Reminder Banner Before Approval */}
      {!isApproved ? (
        <div className="px-6 py-3.5 bg-amber-50 border-b border-amber-200 text-amber-900 text-xs font-semibold flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Please approve this invoice before exporting data. Copy buttons remain locked until approval.</span>
          </div>
          {onApproveInvoice && (
            <button
              onClick={onApproveInvoice}
              className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-lg transition-colors shrink-0 shadow-2xs"
              id="btn-approve-from-summary-banner"
            >
              Approve Invoice Now
            </button>
          )}
        </div>
      ) : (
        <div className="px-6 py-3 bg-emerald-50 border-b border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Invoice Approved. All export tools unlocked for Madam Lim's Accounts Payable records.</span>
        </div>
      )}

      {/* Header Bar with Tabs & Copy Buttons */}
      <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-slate-900 text-base sm:text-lg">
            Summary and Excel Preview
          </h2>
          <p className="text-xs text-slate-500">
            Review formatted invoice summaries and copy structured tab-separated rows directly into Excel.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 p-1 bg-slate-200/80 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('summary')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'summary'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
            id="tab-btn-summary-full"
          >
            <FileText className="w-4 h-4" />
            <span>Summary View</span>
          </button>

          <button
            onClick={() => setActiveTab('excel')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'excel'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
            id="tab-btn-excel-full"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Excel Preview</span>
          </button>
        </div>
      </div>

      {/* Action Buttons Toolbar */}
      <div className="px-6 py-3 bg-slate-100/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="text-slate-500 font-medium">
          {activeTab === 'summary'
            ? 'Plain text invoice summary for email/notes'
            : 'Standard 11-column Accounts Payable spreadsheet row'}
        </span>

        <div className="flex flex-wrap items-center gap-2">
          {activeTab === 'summary' ? (
            <button
              onClick={handleCopySummary}
              disabled={!isApproved}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all shadow-2xs ${
                isApproved
                  ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
              }`}
              title={isApproved ? 'Copy Summary text' : 'Approve invoice before exporting data'}
              id="btn-copy-summary-action"
            >
              {!isApproved ? (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Copy Summary (Locked)</span>
                </>
              ) : copiedSummary ? (
                <>
                  <Check className="w-3.5 h-3.5 text-white" />
                  <span>Summary Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Summary</span>
                </>
              )}
            </button>
          ) : (
            <>
              {/* Copy to Excel without headers */}
              <button
                onClick={() => handleCopyExcelData(false)}
                disabled={!isApproved}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-all shadow-2xs ${
                  isApproved
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
                }`}
                title={isApproved ? 'Copy values only' : 'Approve invoice before exporting data'}
                id="btn-copy-excel-data"
              >
                {!isApproved ? (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>Copy to Excel (Locked)</span>
                  </>
                ) : copiedExcelNoHeaders ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-white" />
                    <span>Copied Values!</span>
                  </>
                ) : (
                  <>
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Copy to Excel</span>
                  </>
                )}
              </button>

              {/* Copy to Excel with headers */}
              <button
                onClick={() => handleCopyExcelData(true)}
                disabled={!isApproved}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-all shadow-2xs ${
                  isApproved
                    ? 'bg-emerald-800 hover:bg-emerald-900 text-white cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
                }`}
                title={
                  isApproved ? 'Copy with column header row' : 'Approve invoice before exporting data'
                }
                id="btn-copy-excel-with-headers"
              >
                {!isApproved ? (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>Copy to Excel with Headers (Locked)</span>
                  </>
                ) : copiedExcelWithHeaders ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-white" />
                    <span>Copied Headers + Values!</span>
                  </>
                ) : (
                  <>
                    <Table className="w-3.5 h-3.5" />
                    <span>Copy to Excel with Headers</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {/* TAB 1: SUMMARY VIEW */}
      {activeTab === 'summary' && (
        <div className="p-6 bg-slate-50 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-blue-700 font-bold text-xs uppercase">
                <Building2 className="w-4 h-4 text-blue-600" />
                <span>Supplier Details</span>
              </div>
              <p className="text-sm font-bold text-slate-900">{cleanVal(data.supplierName.value)}</p>
              <p className="text-xs text-slate-600 font-mono">Invoice #: {cleanVal(data.invoiceNumber.value)}</p>
              <p className="text-xs text-blue-900 font-mono">PO #: {cleanVal(data.poNumber.value)}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-slate-700 font-bold text-xs uppercase">
                <Calendar className="w-4 h-4 text-slate-600" />
                <span>Dates &amp; Terms</span>
              </div>
              <p className="text-xs text-slate-700">Invoice Date: <span className="font-bold">{cleanVal(data.invoiceDate.value)}</span></p>
              <p className="text-xs text-slate-700">Payment Due: <span className="font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">{cleanVal(data.paymentDueDate.value)}</span></p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs uppercase">
                <DollarSign className="w-4 h-4 text-emerald-600" />
                <span>Financial Summary</span>
              </div>
              {hasSubtotal && data.subtotal && (
                <p className="text-xs text-slate-700">Subtotal: <span className="font-mono font-bold">{cleanVal(data.subtotal.value)}</span></p>
              )}
              {hasGst && data.gstAmount && (
                <p className="text-xs text-slate-700">GST (9%): <span className="font-mono font-bold">{cleanVal(data.gstAmount.value)}</span></p>
              )}
              <p className="text-sm font-bold text-emerald-900 font-mono">Total Payable: {cleanVal(data.totalAmount.value)}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Raw Summary Output Box</span>
              <span className="text-[11px] text-slate-400">Formatted text representation</span>
            </div>
            <div className="p-4 bg-slate-900 text-slate-100 font-mono text-xs rounded-xl overflow-x-auto leading-relaxed">
              <pre className="whitespace-pre-wrap">{summaryTextForClipboard}</pre>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EXCEL PREVIEW */}
      {activeTab === 'excel' && (
        <div className="p-6 bg-slate-50 space-y-4">
          <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-2xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-3 py-2.5 border-r border-slate-200 w-12 text-center">Col</th>
                  <th className="px-4 py-2.5 border-r border-slate-200 w-48">Excel Column Header</th>
                  <th className="px-4 py-2.5">Extracted Value (Tab-Separated Output)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {excelColumns.map((col, idx) => (
                  <tr key={idx} className="hover:bg-emerald-50/60 transition-colors">
                    <td className="px-3 py-2.5 font-mono text-slate-400 border-r border-slate-200 text-center w-12 font-bold">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-slate-700 border-r border-slate-200 w-48">
                      {col.label}
                    </td>
                    <td className="px-4 py-2.5 font-bold text-slate-900 font-mono">
                      {col.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-4 bg-slate-900 text-slate-100 font-mono text-xs rounded-xl space-y-2 border border-slate-800">
            <p className="text-[10px] uppercase font-bold text-emerald-400">
              Live Clipboard Row Output:
            </p>
            <div className="p-3 bg-slate-950 rounded-lg text-emerald-300 whitespace-pre overflow-x-auto border border-slate-800 font-mono text-[11px]">
              {valuesTabRow}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
