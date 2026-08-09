import React, { useState } from 'react';
import { InvoiceRecord, isFieldPresent, ExtractionPurposeStatus } from '../types';
import { ConfidenceBadge } from './ConfidenceBadge';
import { computeInvoiceReviewMetrics } from '../utils/reviewUtils';
import {
  History,
  Search,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Trash2,
  FileSpreadsheet,
  Check,
  Clock,
  Table,
  ChevronDown,
  ShieldCheck,
  FileCheck,
  Copy,
} from 'lucide-react';

interface InvoiceHistoryProps {
  history: InvoiceRecord[];
  onSelectRecord: (record: InvoiceRecord) => void;
  onClearHistory: () => void;
  onDeleteRecord: (id: string) => void;
  onUpdateHistory?: (updatedHistory: InvoiceRecord[]) => void;
}

export const getExtractionPurposeNote = (rec: InvoiceRecord): ExtractionPurposeStatus => {
  if (rec.extractionPurposeStatus) {
    return rec.extractionPurposeStatus;
  }
  if (rec.isExportedForThreeWayMatch && rec.isExportedForAudit) {
    return 'Extracted for Both';
  }
  if (rec.isExportedForThreeWayMatch) {
    return 'Extracted for Three-Way Match';
  }
  if (rec.isExportedForAudit || rec.isExported) {
    return 'Extracted for Audit';
  }
  return 'Approved – Ready for Extraction';
};

const escapeHtml = (str: string) => {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
};

export const InvoiceHistory: React.FC<InvoiceHistoryProps> = ({
  history,
  onSelectRecord,
  onClearHistory,
  onDeleteRecord,
  onUpdateHistory,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [confidenceFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [includeHeaders, setIncludeHeaders] = useState(true);
  const [showAuditModalId, setShowAuditModalId] = useState<string | null>(null);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [exportSuccessMessage, setExportSuccessMessage] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);

  const cleanVal = (val: string | undefined) => {
    if (!val) return 'Not confidently detected';
    return val.replace(/[\t\r\n]+/g, ' ').trim();
  };

  const filteredHistory = history.filter((record) => {
    const data = record.extractedData;
    const matchesSearch =
      data.supplierName.value.toLowerCase().includes(searchTerm.toLowerCase()) ||
      data.invoiceNumber.value.toLowerCase().includes(searchTerm.toLowerCase()) ||
      data.poNumber.value.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.fileName.toLowerCase().includes(searchTerm.toLowerCase());

    const metrics = computeInvoiceReviewMetrics(data, record.userVerificationStatus);
    const matchesConfidence =
      confidenceFilter === 'All' || metrics.overallConfidence === confidenceFilter;

    const note = getExtractionPurposeNote(record);

    const matchesStatus =
      statusFilter === 'All' ||
      record.userVerificationStatus === statusFilter ||
      note === statusFilter;

    return matchesSearch && matchesConfidence && matchesStatus;
  });

  const toggleSelectAllFiltered = () => {
    const filteredIds = filteredHistory.map((rec) => rec.id);
    const allSelected =
      filteredIds.length > 0 && filteredIds.every((id) => selectedIds.includes(id));

    if (allSelected) {
      setSelectedIds(selectedIds.filter((id) => !filteredIds.includes(id)));
    } else {
      const newSelected = Array.from(new Set([...selectedIds, ...filteredIds]));
      setSelectedIds(newSelected);
    }
  };

  const toggleSelectRecord = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((itemId) => itemId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Copy Selected records directly to clipboard (plain text TSV & HTML Table for Excel/Word/Docs)
  const handleCopySelected = async () => {
    if (selectedIds.length === 0) return;

    const selectedRecords = history.filter((rec) => selectedIds.includes(rec.id));
    if (selectedRecords.length === 0) return;

    const hasSubtotal = selectedRecords.some((rec) => isFieldPresent(rec.extractedData.subtotal));
    const hasGst = selectedRecords.some((rec) => isFieldPresent(rec.extractedData.gstAmount));

    const columns = [
      'Supplier Name',
      'Invoice Number',
      'Invoice Date',
      'PO Number',
      'Item Description',
      'Quantity',
      'Unit Price',
      ...(hasSubtotal ? ['Subtotal'] : []),
      ...(hasGst ? ['GST Amount'] : []),
      'Total Amount',
      'Payment Due Date',
      'Status Note',
      'AP Status',
    ];

    const tsvRows: string[][] = [];
    if (includeHeaders) {
      tsvRows.push(columns);
    }

    let htmlTable = `<table border="1" style="border-collapse: collapse; font-family: sans-serif; font-size: 13px; color: #1e293b;">`;
    if (includeHeaders) {
      htmlTable += `<thead style="background-color: #f1f5f9; font-weight: bold;"><tr>${columns
        .map((col) => `<th style="padding: 8px 12px; text-align: left; border: 1px solid #cbd5e1; background-color: #f1f5f9;">${col}</th>`)
        .join('')}</tr></thead>`;
    }
    htmlTable += `<tbody>`;

    selectedRecords.forEach((rec) => {
      const d = rec.extractedData;
      const note = getExtractionPurposeNote(rec);
      const row = [
        cleanVal(d.supplierName.value),
        cleanVal(d.invoiceNumber.value),
        cleanVal(d.invoiceDate.value),
        cleanVal(d.poNumber.value),
        cleanVal(d.itemDescriptionSummary?.value || d.lineItems?.[0]?.description),
        cleanVal(d.quantitySummary?.value || d.lineItems?.[0]?.quantity),
        cleanVal(d.unitPriceSummary?.value || d.lineItems?.[0]?.unitPrice),
        ...(hasSubtotal ? [isFieldPresent(d.subtotal) ? cleanVal(d.subtotal?.value) : ''] : []),
        ...(hasGst ? [isFieldPresent(d.gstAmount) ? cleanVal(d.gstAmount?.value) : ''] : []),
        cleanVal(d.totalAmount.value),
        cleanVal(d.paymentDueDate.value),
        note,
        rec.userVerificationStatus,
      ];

      tsvRows.push(row);

      htmlTable += `<tr>${row
        .map((val) => `<td style="padding: 6px 10px; border: 1px solid #e2e8f0;">${escapeHtml(val)}</td>`)
        .join('')}</tr>`;
    });

    htmlTable += `</tbody></table>`;

    const textPlain = tsvRows.map((r) => r.join('\t')).join('\n');

    try {
      if (navigator.clipboard && window.ClipboardItem) {
        const item = new ClipboardItem({
          'text/plain': new Blob([textPlain], { type: 'text/plain' }),
          'text/html': new Blob([htmlTable], { type: 'text/html' }),
        });
        await navigator.clipboard.write([item]);
      } else {
        await navigator.clipboard.writeText(textPlain);
      }
    } catch (err) {
      await navigator.clipboard.writeText(textPlain);
    }

    // Update extraction status notes on copied records
    const updatedHistory = history.map((rec) => {
      if (selectedIds.includes(rec.id)) {
        const prevNote = getExtractionPurposeNote(rec);
        const newNote: ExtractionPurposeStatus =
          prevNote === 'Extracted for Audit'
            ? 'Extracted for Both'
            : prevNote === 'Extracted for Both'
            ? 'Extracted for Both'
            : 'Extracted for Three-Way Match';
        return {
          ...rec,
          isExportedForThreeWayMatch: true,
          extractionPurposeStatus: newNote,
        };
      }
      return rec;
    });

    if (onUpdateHistory) {
      onUpdateHistory(updatedHistory);
    }

    setCopySuccess(true);
    setExportSuccessMessage(`Copied ${selectedRecords.length} selected record(s) to clipboard in table format.`);
    setTimeout(() => {
      setCopySuccess(false);
      setExportSuccessMessage(null);
    }, 3500);
  };

  // Helper to download CSV
  const downloadFile = (content: string, filename: string, mimeType: string = 'text/csv;charset=utf-8;') => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // 1. Export for Three-Way Match
  const handleExportThreeWayMatch = () => {
    setIsExportMenuOpen(false);

    const selectedRecords = history.filter((rec) => selectedIds.includes(rec.id));
    const targetRecords = selectedRecords.length > 0 ? selectedRecords : history;

    if (targetRecords.length === 0) {
      alert('Notice: No invoices found to export.');
      return;
    }

    const hasSubtotal = targetRecords.some((rec) => isFieldPresent(rec.extractedData.subtotal));
    const hasGst = targetRecords.some((rec) => isFieldPresent(rec.extractedData.gstAmount));

    const excelColumns = [
      'Supplier Name',
      'Invoice Number',
      'Invoice Date',
      'PO Number',
      'Item Description',
      'Quantity',
      'Unit Price',
      ...(hasSubtotal ? ['Subtotal'] : []),
      ...(hasGst ? ['GST Amount'] : []),
      'Total Amount',
      'Payment Due Date',
    ];

    const headerRow = excelColumns.join('\t');
    const dataRows = targetRecords.map((rec) => {
      const d = rec.extractedData;
      return [
        cleanVal(d.supplierName.value),
        cleanVal(d.invoiceNumber.value),
        cleanVal(d.invoiceDate.value),
        cleanVal(d.poNumber.value),
        cleanVal(d.itemDescriptionSummary.value),
        cleanVal(d.quantitySummary.value),
        cleanVal(d.unitPriceSummary.value),
        ...(hasSubtotal ? [isFieldPresent(d.subtotal) ? cleanVal(d.subtotal?.value) : ''] : []),
        ...(hasGst ? [isFieldPresent(d.gstAmount) ? cleanVal(d.gstAmount?.value) : ''] : []),
        cleanVal(d.totalAmount.value),
        cleanVal(d.paymentDueDate.value),
      ].join('\t');
    });

    const outputPayload = includeHeaders
      ? `${headerRow}\n${dataRows.join('\n')}`
      : dataRows.join('\n');

    try {
      navigator.clipboard.writeText(outputPayload);
    } catch (err) {
      console.warn('Clipboard write warning:', err);
    }

    const csvHeader = excelColumns.map((col) => `"${col}"`).join(',');
    const csvRows = targetRecords.map((rec) => {
      const d = rec.extractedData;
      return [
        `"${cleanVal(d.supplierName.value).replace(/"/g, '""')}"`,
        `"${cleanVal(d.invoiceNumber.value).replace(/"/g, '""')}"`,
        `"${cleanVal(d.invoiceDate.value).replace(/"/g, '""')}"`,
        `"${cleanVal(d.poNumber.value).replace(/"/g, '""')}"`,
        `"${cleanVal(d.itemDescriptionSummary.value).replace(/"/g, '""')}"`,
        `"${cleanVal(d.quantitySummary.value).replace(/"/g, '""')}"`,
        `"${cleanVal(d.unitPriceSummary.value).replace(/"/g, '""')}"`,
        ...(hasSubtotal ? [`"${isFieldPresent(d.subtotal) ? cleanVal(d.subtotal?.value).replace(/"/g, '""') : ''}"`] : []),
        ...(hasGst ? [`"${isFieldPresent(d.gstAmount) ? cleanVal(d.gstAmount?.value).replace(/"/g, '""') : ''}"`] : []),
        `"${cleanVal(d.totalAmount.value).replace(/"/g, '""')}"`,
        `"${cleanVal(d.paymentDueDate.value).replace(/"/g, '""')}"`,
      ].join(',');
    });

    const csvContent = [csvHeader, ...csvRows].join('\n');
    downloadFile(csvContent, `Three_Way_Match_Export_${new Date().toISOString().slice(0, 10)}.csv`);

    // Update extraction status notes
    const updatedHistory = history.map((rec) => {
      if (targetRecords.some((tr) => tr.id === rec.id)) {
        const prevNote = getExtractionPurposeNote(rec);
        const newNote: ExtractionPurposeStatus =
          prevNote === 'Extracted for Audit' ? 'Extracted for Both' : 'Extracted for Three-Way Match';
        return {
          ...rec,
          isExportedForThreeWayMatch: true,
          extractionPurposeStatus: newNote,
        };
      }
      return rec;
    });

    if (onUpdateHistory) {
      onUpdateHistory(updatedHistory);
    }

    setExportSuccessMessage(
      `Exported ${targetRecords.length} invoice(s) for Three-Way Match (copied to clipboard & downloaded CSV)`
    );
    setTimeout(() => setExportSuccessMessage(null), 4000);
  };

  // 2. Export Audit Record
  const handleExportAuditRecord = () => {
    setIsExportMenuOpen(false);

    const selectedRecords = history.filter((rec) => selectedIds.includes(rec.id));
    const targetRecords = selectedRecords.length > 0 ? selectedRecords : history;

    if (targetRecords.length === 0) {
      alert('Notice: No invoice records found in History Log to export audit record.');
      return;
    }

    const auditColumns = [
      'Record ID',
      'Supplier Name',
      'Invoice Number',
      'PO Number',
      'Invoice Date',
      'Total Amount (SGD)',
      'Date Logged / Uploaded',
      'AP Verification Status',
      'Extraction Status Note',
      'Verified / Approved By',
      'Approval Date & Time',
      'AI Extraction Confidence',
      'File Name',
      'File Type',
      'Total Audit Trail Events',
      'Chronological Audit Trail Summary',
    ];

    const csvHeader = auditColumns.map((col) => `"${col}"`).join(',');
    const csvRows = targetRecords.map((rec) => {
      const d = rec.extractedData;
      const approvalEvent = rec.auditTrail?.find(
        (e) => e.action === 'Status Changed' || e.details.toLowerCase().includes('approved')
      );

      const approvalTime =
        rec.verifiedAt ||
        approvalEvent?.timestamp ||
        (rec.userVerificationStatus === 'Verified & Approved' ? rec.uploadedAt : 'Pending Approval');

      const verifiedBy =
        rec.verifiedBy ||
        approvalEvent?.actor ||
        (rec.userVerificationStatus === 'Verified & Approved' ? 'Madam Lim (AP)' : 'Awaiting Review');

      const auditTrailSummary =
        rec.auditTrail && rec.auditTrail.length > 0
          ? rec.auditTrail.map((a) => `[${a.timestamp}] ${a.action}: ${a.details} (Actor: ${a.actor})`).join(' | ')
          : 'Uploaded and analyzed by AI Extraction Engine';

      const note = getExtractionPurposeNote(rec);

      return [
        `"${rec.id}"`,
        `"${cleanVal(d.supplierName.value).replace(/"/g, '""')}"`,
        `"${cleanVal(d.invoiceNumber.value).replace(/"/g, '""')}"`,
        `"${cleanVal(d.poNumber.value).replace(/"/g, '""')}"`,
        `"${cleanVal(d.invoiceDate.value).replace(/"/g, '""')}"`,
        `"${cleanVal(d.totalAmount.value).replace(/"/g, '""')}"`,
        `"${rec.uploadedAt}"`,
        `"${rec.userVerificationStatus}"`,
        `"${note.replace(/"/g, '""')}"`,
        `"${verifiedBy.replace(/"/g, '""')}"`,
        `"${approvalTime}"`,
        `"${computeInvoiceReviewMetrics(d, rec.userVerificationStatus).overallConfidence}"`,
        `"${rec.fileName.replace(/"/g, '""')}"`,
        `"${rec.fileType}"`,
        `"${rec.auditTrail?.length || 1}"`,
        `"${auditTrailSummary.replace(/"/g, '""')}"`,
      ].join(',');
    });

    const csvContent = [csvHeader, ...csvRows].join('\n');
    downloadFile(csvContent, `AP_Invoice_Audit_Record_${new Date().toISOString().slice(0, 10)}.csv`);

    // Update extraction status notes
    const updatedHistory = history.map((rec) => {
      if (targetRecords.some((tr) => tr.id === rec.id)) {
        const prevNote = getExtractionPurposeNote(rec);
        const newNote: ExtractionPurposeStatus =
          prevNote === 'Extracted for Three-Way Match' ? 'Extracted for Both' : 'Extracted for Audit';
        return {
          ...rec,
          isExportedForAudit: true,
          extractionPurposeStatus: newNote,
        };
      }
      return rec;
    });

    if (onUpdateHistory) {
      onUpdateHistory(updatedHistory);
    }

    setExportSuccessMessage(`Exported ${targetRecords.length} Audit Record(s) for record-keeping.`);
    setTimeout(() => setExportSuccessMessage(null), 4000);
  };

  const renderExtractionNoteBadge = (note: ExtractionPurposeStatus) => {
    if (note === 'Extracted for Three-Way Match') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          Extracted for 3-Way Match
        </span>
      );
    }
    if (note === 'Extracted for Audit') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-900 border border-indigo-200">
          <FileCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
          Extracted for Audit
        </span>
      );
    }
    if (note === 'Extracted for Both') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-900 border border-teal-200">
          <ShieldCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
          Extracted for Both
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-900 border border-blue-200">
        <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
        Approved – Ready
      </span>
    );
  };

  const activeAuditRecord = history.find((r) => r.id === showAuditModalId);

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden" id="invoice-history-card">
      {/* Toast Notification Banner */}
      {exportSuccessMessage && (
        <div className="bg-emerald-600 text-white px-4 py-2.5 text-xs font-bold flex items-center justify-between gap-2 animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-200 shrink-0" />
            <span>{exportSuccessMessage}</span>
          </div>
          <button
            onClick={() => setExportSuccessMessage(null)}
            className="text-emerald-100 hover:text-white font-bold text-xs cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Audit Log Detail Modal */}
      {activeAuditRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-400" />
                <h3 className="font-bold text-sm sm:text-base">Invoice Audit Trail Log</h3>
              </div>
              <button
                onClick={() => setShowAuditModalId(null)}
                className="text-slate-400 hover:text-white text-xs font-bold px-2 py-1 bg-slate-800 rounded cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[400px] overflow-y-auto text-xs">
              <div>
                <p className="font-bold text-slate-900 text-sm">
                  {activeAuditRecord.extractedData.supplierName.value}
                </p>
                <p className="text-slate-500 font-mono text-xs">
                  Invoice #{activeAuditRecord.extractedData.invoiceNumber.value} | File: {activeAuditRecord.fileName}
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                  Audit History Events:
                </p>

                {activeAuditRecord.auditTrail && activeAuditRecord.auditTrail.length > 0 ? (
                  activeAuditRecord.auditTrail.map((event) => (
                    <div key={event.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded">
                          {event.action}
                        </span>
                        <span className="text-slate-400 font-mono">{event.timestamp}</span>
                      </div>
                      <p className="font-semibold text-slate-800 text-xs">{event.details}</p>
                      <p className="text-xs text-slate-500">By: {event.actor}</p>
                    </div>
                  ))
                ) : (
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                        Uploaded &amp; Extracted
                      </span>
                      <span className="text-slate-400 font-mono">{activeAuditRecord.uploadedAt}</span>
                    </div>
                    <p className="font-semibold text-slate-800 text-xs">
                      Supplier invoice analyzed and logged.
                    </p>
                    <p className="text-xs text-slate-500">Actor: AI Extraction Engine</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-slate-700 shrink-0" />
          <div>
            <h3 className="font-bold text-slate-900 text-base">Extracted Invoices History Log</h3>
            <p className="text-xs text-slate-500">
              Select records to copy formatted invoice details directly to clipboard or export to Excel.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Copy Selected Button (Appears when 1+ records are selected) */}
          {selectedIds.length > 0 && (
            <button
              onClick={handleCopySelected}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs transition-all cursor-pointer animate-in fade-in"
              id="btn-copy-selected-history"
            >
              {copySuccess ? (
                <>
                  <Check className="w-4 h-4 text-emerald-200 shrink-0" />
                  <span>Copied {selectedIds.length} Record{selectedIds.length === 1 ? '' : 's'}!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-emerald-100 shrink-0" />
                  <span>Copy Selected ({selectedIds.length})</span>
                </>
              )}
            </button>
          )}

          {/* Main Export Dropdown Menu */}
          <div className="relative inline-block text-left" id="export-dropdown-container">
            <button
              onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg bg-blue-700 hover:bg-blue-800 text-white shadow-xs transition-colors cursor-pointer"
              id="btn-export-dropdown"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export Excel</span>
              {selectedIds.length > 0 && (
                <span className="bg-blue-900 text-blue-100 text-xs px-1.5 py-0.5 rounded-full font-extrabold">
                  {selectedIds.length}
                </span>
              )}
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  isExportMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isExportMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsExportMenuOpen(false)}
                />

                <div
                  className="absolute right-0 mt-2 w-80 rounded-xl bg-white shadow-xl border border-slate-200 z-50 p-2 space-y-1 animate-in fade-in zoom-in-95 duration-100"
                  id="export-menu-dropdown"
                >
                  <div className="px-3 py-1.5 border-b border-slate-100 flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <span>Export Options</span>
                    {selectedIds.length > 0 ? (
                      <span className="text-blue-700 font-extrabold">
                        {selectedIds.length} Record(s) Selected
                      </span>
                    ) : (
                      <span className="text-slate-500 font-semibold">
                        All Records
                      </span>
                    )}
                  </div>

                  {/* Option 1: Export for Three-Way Match */}
                  <button
                    onClick={handleExportThreeWayMatch}
                    className="w-full text-left p-3 rounded-lg hover:bg-emerald-50 transition-colors group flex items-start gap-3 border border-transparent hover:border-emerald-200 cursor-pointer"
                    id="btn-export-three-way-match"
                  >
                    <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors shrink-0">
                      <FileSpreadsheet className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-xs group-hover:text-emerald-900 flex items-center gap-1.5">
                        <span>Export for Three-Way Match</span>
                        <span className="text-xs px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-extrabold">
                          Excel
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                        Generates exact Excel format matching main review page for direct import into Three-Way Match application without changes.
                      </p>
                    </div>
                  </button>

                  {/* Option 2: Export Audit Record */}
                  <button
                    onClick={handleExportAuditRecord}
                    className="w-full text-left p-3 rounded-lg hover:bg-blue-50 transition-colors group flex items-start gap-3 border border-transparent hover:border-blue-200 cursor-pointer"
                    id="btn-export-audit-record"
                  >
                    <div className="p-2 rounded-lg bg-blue-100 text-blue-700 group-hover:bg-blue-600 group-hover:text-white transition-colors shrink-0">
                      <ShieldCheck className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-xs group-hover:text-blue-900 flex items-center gap-1.5">
                        <span>Export Audit Record</span>
                        <span className="text-xs px-1.5 py-0.2 rounded bg-blue-100 text-blue-800 font-extrabold">
                          Compliance
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                        Generates a separate Excel file for record-keeping, including approval timestamps, AP status, user details, and full workflow audit logs.
                      </p>
                    </div>
                  </button>
                </div>
              </>
            )}
          </div>

          {history.length > 0 && (
            <button
              onClick={onClearHistory}
              className="px-3 py-2 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors border border-slate-300 cursor-pointer"
              id="btn-clear-history"
            >
              Clear Log
            </button>
          )}
        </div>
      </div>

      {/* Filters & Header Toggle Option */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between text-xs">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search supplier, invoice #, PO #..."
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            id="input-search-history"
          />
        </div>

        {/* Option Checkbox & Combined Status Filter */}
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-1.5 text-slate-800 font-bold select-none cursor-pointer">
            <input
              type="checkbox"
              checked={includeHeaders}
              onChange={(e) => setIncludeHeaders(e.target.checked)}
              className="w-3.5 h-3.5 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500"
              id="checkbox-include-headers-history"
            />
            <span className="flex items-center gap-1">
              <Table className="w-3.5 h-3.5 text-emerald-600" />
              Include Column Headers when Copying
            </span>
          </label>

          <div className="flex items-center gap-2">
            <span className="text-slate-600 font-semibold shrink-0">Filter Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white focus:ring-2 focus:ring-blue-500 font-bold text-slate-800"
              id="select-status-filter"
            >
              <option value="All">All Statuses &amp; Notes</option>
              <optgroup label="AP Workflow Status">
                <option value="Verified &amp; Approved">Verified &amp; Approved</option>
                <option value="Pending Verification">Awaiting Review</option>
                <option value="Flagged for Review">Flagged for Review</option>
              </optgroup>
              <optgroup label="Extraction Purpose Status">
                <option value="Approved – Ready for Extraction">Approved – Ready for Extraction</option>
                <option value="Extracted for Three-Way Match">Extracted for Three-Way Match</option>
                <option value="Extracted for Audit">Extracted for Audit</option>
                <option value="Extracted for Both">Extracted for Both</option>
              </optgroup>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 uppercase text-xs tracking-wider">
              <th className="py-3 px-3 w-10 text-center">
                <input
                  type="checkbox"
                  checked={
                    filteredHistory.length > 0 &&
                    filteredHistory.every((rec) => selectedIds.includes(rec.id))
                  }
                  onChange={toggleSelectAllFiltered}
                  disabled={filteredHistory.length === 0}
                  className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500 cursor-pointer disabled:opacity-40"
                  title="Select all filtered invoices"
                  id="checkbox-select-all-history"
                />
              </th>
              <th className="py-3 px-4">Date Logged</th>
              <th className="py-3 px-4">Supplier Name</th>
              <th className="py-3 px-4">Invoice #</th>
              <th className="py-3 px-4">PO #</th>
              <th className="py-3 px-4">Total Amount</th>
              <th className="py-3 px-4">Confidence</th>
              <th className="py-3 px-4">AP Workflow Status</th>
              <th className="py-3 px-4">Status Note</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredHistory.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-8 text-center text-slate-400">
                  {history.length === 0
                    ? 'No invoices extracted yet. Upload a supplier invoice to begin.'
                    : 'No invoices match your search filters.'}
                </td>
              </tr>
            ) : (
              filteredHistory.map((rec) => {
                const d = rec.extractedData;
                const isApproved = rec.userVerificationStatus === 'Verified & Approved';
                const isSelected = selectedIds.includes(rec.id);
                const note = getExtractionPurposeNote(rec);

                return (
                  <tr
                    key={rec.id}
                    className={`transition-colors cursor-pointer ${
                      isSelected ? 'bg-emerald-50/80' : 'hover:bg-slate-50'
                    }`}
                    onClick={() => onSelectRecord(rec)}
                  >
                    <td
                      className="py-3 px-3 text-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectRecord(rec.id)}
                        className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500 cursor-pointer"
                        id={`checkbox-record-${rec.id}`}
                      />
                    </td>
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap font-mono text-xs">
                      {rec.uploadedAt}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {d.supplierName.value}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {d.invoiceNumber.value}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700">
                      {d.poNumber.value}
                    </td>
                    <td className="py-3 px-4 font-bold text-emerald-800 font-mono">
                      {d.totalAmount.value}
                    </td>
                    <td className="py-3 px-4">
                      <ConfidenceBadge level={computeInvoiceReviewMetrics(d, rec.userVerificationStatus).overallConfidence} size="sm" />
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold ${
                          isApproved
                            ? 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                            : rec.userVerificationStatus === 'Flagged for Review'
                            ? 'bg-amber-100 text-amber-900 border border-amber-200'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {isApproved && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                        {rec.userVerificationStatus === 'Flagged for Review' && (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        )}
                        {rec.userVerificationStatus === 'Pending Verification'
                          ? 'Awaiting Review'
                          : rec.userVerificationStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {renderExtractionNoteBadge(note)}
                    </td>
                    <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setShowAuditModalId(rec.id)}
                        className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded transition-colors cursor-pointer"
                        title="View Audit Log"
                      >
                        <Clock className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onSelectRecord(rec)}
                        className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded transition-colors cursor-pointer"
                        title="View invoice details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteRecord(rec.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-200 rounded transition-colors cursor-pointer"
                        title="Delete record"
                      >
                        <Trash2 className="w-4 h-4" />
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
