import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { InvoiceUploader } from './components/InvoiceUploader';
import { ExtractedDataPanels } from './components/ExtractedDataPanels';
import { SummaryMetricsRow } from './components/SummaryMetricsRow';
import { FormattedTextSummary } from './components/FormattedTextSummary';
import { InvoiceViewer } from './components/InvoiceViewer';
import { InvoiceHistory } from './components/InvoiceHistory';
import { GuidelinesModal } from './components/GuidelinesModal';
import { SAMPLE_INVOICES } from './data/sampleInvoices';
import { ExtractedInvoiceData, InvoiceRecord, LineItem, AuditEvent } from './types';
import { syncInvoiceReviewSummary, computeInvoiceReviewMetrics } from './utils/reviewUtils';
import { FileText, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'uploader' | 'history' | 'guidelines'>('uploader');
  const reviewSectionRef = useRef<HTMLDivElement>(null);
  const [history, setHistory] = useState<InvoiceRecord[]>(() => {
    try {
      const saved = localStorage.getItem('boon_huat_ap_history');
      if (saved) {
        const parsed: InvoiceRecord[] = JSON.parse(saved);
        return parsed.map((rec) => {
          const syncedData = syncInvoiceReviewSummary(rec.extractedData);
          const metrics = computeInvoiceReviewMetrics(syncedData);
          let status = rec.userVerificationStatus;
          if (status !== 'Verified & Approved') {
            status = metrics.requiresVerification ? 'Flagged for Review' : 'Pending Verification';
          }
          return {
            ...rec,
            extractedData: syncedData,
            userVerificationStatus: status,
          };
        });
      }
    } catch (e) {
      console.error('Failed to load invoice history', e);
    }
    // Default initial history with Sample 1 and Sample 2
    return [
      {
        id: 'rec-sample-1',
        fileName: 'Sinnong_Metal_Invoice_883921.jpeg',
        fileType: 'jpeg',
        fileDataUrl: SAMPLE_INVOICES[0].fileDataUrl,
        uploadedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        extractedData: syncInvoiceReviewSummary(SAMPLE_INVOICES[0].sampleData),
        userVerificationStatus: 'Verified & Approved',
        extractionPurposeStatus: 'Extracted for Three-Way Match',
        isExportedForThreeWayMatch: true,
        verifiedBy: 'Madam Lim',
        verifiedAt: new Date(Date.now() - 1800000).toISOString(),
        auditTrail: [
          {
            id: 'audit-1',
            timestamp: new Date(Date.now() - 3600000 * 2).toLocaleString(),
            action: 'Uploaded',
            details: 'Invoice Sinnong_Metal_Invoice_883921.jpeg extracted.',
            actor: 'AI Extraction Engine',
          },
          {
            id: 'audit-2',
            timestamp: new Date(Date.now() - 1800000).toLocaleString(),
            action: 'Status Changed',
            details: 'Invoice verified and approved for Accounts Payable processing.',
            actor: 'Madam Lim (AP)',
          },
        ],
      },
      {
        id: 'rec-sample-2',
        fileName: 'Teck_Chuan_Site_Receipt_Handwritten.jpeg',
        fileType: 'handwritten',
        fileDataUrl: SAMPLE_INVOICES[1].fileDataUrl,
        uploadedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
        extractedData: syncInvoiceReviewSummary(SAMPLE_INVOICES[1].sampleData),
        userVerificationStatus: 'Flagged for Review',
        extractionPurposeStatus: 'Approved – Ready for Extraction',
        auditTrail: [
          {
            id: 'audit-3',
            timestamp: new Date(Date.now() - 3600000 * 5).toLocaleString(),
            action: 'Uploaded',
            details: 'Invoice Teck_Chuan_Site_Receipt_Handwritten.jpeg extracted.',
            actor: 'AI Extraction Engine',
          },
        ],
      },
    ];
  });

  const [currentRecord, setCurrentRecord] = useState<InvoiceRecord | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [showGuidelines, setShowGuidelines] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('boon_huat_ap_history', JSON.stringify(history));
    } catch (e) {
      console.error('Failed to save history', e);
    }
  }, [history]);

  // Load sample 1 on initial boot if no active record
  useEffect(() => {
    if (!currentRecord && history.length > 0) {
      setCurrentRecord(history[0]);
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Helper to handle real file upload via server endpoint `/api/extract-invoice`
  const handleFileUpload = async (file: File) => {
    setIsLoading(true);
    setLoadingMessage('Extracting invoice...');
    setCurrentRecord(null); // Clear previous invoice while extracting new invoice

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);

      reader.onload = async () => {
        const fileDataUrl = reader.result as string;
        const mimeType = file.type || 'image/png';

        try {
          const res = await fetch('/api/extract-invoice', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fileDataUrl,
              mimeType,
              fileName: file.name,
            }),
          });

          const json = await res.json();

          if (!res.ok || !json.success) {
            throw new Error(json.error || 'Extraction failed');
          }

          const extractedData: ExtractedInvoiceData = json.data;
          const syncedData = syncInvoiceReviewSummary(extractedData);
          const metrics = computeInvoiceReviewMetrics(syncedData);

          const initialStatus = metrics.requiresVerification ? 'Flagged for Review' : 'Pending Verification';

          const newRecord: InvoiceRecord = {
            id: `rec-${Date.now()}`,
            fileName: file.name,
            fileType: file.type.includes('pdf') ? 'pdf' : 'jpeg',
            fileDataUrl,
            uploadedAt: new Date().toISOString(),
            extractedData: syncedData,
            userVerificationStatus: initialStatus,
            auditTrail: [
              {
                id: `audit-${Date.now()}`,
                timestamp: new Date().toLocaleString(),
                action: 'Uploaded',
                details: `Invoice document ${file.name} uploaded and analyzed. ${
                  metrics.requiresVerification
                    ? `${metrics.flaggedCount} fields flagged for manual review.`
                    : 'All fields extracted with high confidence.'
                }`,
                actor: 'AI Extraction Engine',
              },
            ],
          };

          setHistory((prev) => [newRecord, ...prev]);
          setCurrentRecord(newRecord);
          setIsLoading(false);
          showToast(`Invoice extracted successfully! Review fields below.`);

          // Automatically and smoothly scroll to review section after extraction completes
          setTimeout(() => {
            reviewSectionRef.current?.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
            });
          }, 150);
        } catch (err: any) {
          console.error('Error calling extraction API:', err);
          setIsLoading(false);
          alert(`Failed to extract invoice data: ${err.message}. Please verify file format or GEMINI API key.`);
        }
      };

      reader.onerror = () => {
        setIsLoading(false);
        alert(`Failed to read file: ${file.name}`);
      };
    } catch (error: any) {
      setIsLoading(false);
      alert(`File reading error: ${error.message}`);
    }
  };

  // Update field value on current record
  const handleFieldUpdate = (fieldKey: keyof ExtractedInvoiceData, newValue: string) => {
    if (!currentRecord) return;

    const updatedData = { ...currentRecord.extractedData };
    const fieldObj = updatedData[fieldKey];
    let fieldName = fieldKey as string;

    if (fieldObj && typeof fieldObj === 'object' && 'value' in fieldObj) {
      fieldName = (fieldObj as any).label || fieldKey;
      (fieldObj as any).value = newValue;
      (fieldObj as any).isEdited = true;
      (fieldObj as any).confidence = 'High';
      (fieldObj as any).reason = undefined;
    }

    const syncedData = syncInvoiceReviewSummary(updatedData);
    const metrics = computeInvoiceReviewMetrics(syncedData);

    let newStatus = currentRecord.userVerificationStatus;
    if (newStatus === 'Flagged for Review' && !metrics.requiresVerification) {
      newStatus = 'Pending Verification';
    } else if (metrics.requiresVerification && newStatus === 'Pending Verification') {
      newStatus = 'Flagged for Review';
    }

    const auditEvent: AuditEvent = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      action: 'Field Edited',
      details: `${fieldName} updated to "${newValue}"`,
      actor: 'Madam Lim (AP)',
    };

    const updatedRecord: InvoiceRecord = {
      ...currentRecord,
      extractedData: syncedData,
      userVerificationStatus: newStatus,
      auditTrail: [auditEvent, ...(currentRecord.auditTrail || [])],
    };

    setCurrentRecord(updatedRecord);
    setHistory((prev) => prev.map((r) => (r.id === updatedRecord.id ? updatedRecord : r)));
    showToast(`Updated ${fieldName}`);
  };

  // Update line items
  const handleUpdateLineItems = (newItems: LineItem[]) => {
    if (!currentRecord) return;

    const updatedData = {
      ...currentRecord.extractedData,
      lineItems: newItems,
    };

    const syncedData = syncInvoiceReviewSummary(updatedData);
    const metrics = computeInvoiceReviewMetrics(syncedData);

    let newStatus = currentRecord.userVerificationStatus;
    if (newStatus === 'Flagged for Review' && !metrics.requiresVerification) {
      newStatus = 'Pending Verification';
    } else if (metrics.requiresVerification && newStatus === 'Pending Verification') {
      newStatus = 'Flagged for Review';
    }

    const auditEvent: AuditEvent = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      action: 'Field Edited',
      details: `Invoice line items updated (${newItems.length} items total).`,
      actor: 'Madam Lim (AP)',
    };

    const updatedRecord: InvoiceRecord = {
      ...currentRecord,
      extractedData: syncedData,
      userVerificationStatus: newStatus,
      auditTrail: [auditEvent, ...(currentRecord.auditTrail || [])],
    };

    setCurrentRecord(updatedRecord);
    setHistory((prev) => prev.map((r) => (r.id === updatedRecord.id ? updatedRecord : r)));
    showToast('Updated line items list.');
  };

  // Verification actions
  const handleVerifyAndApprove = () => {
    if (!currentRecord) return;

    const auditEvent: AuditEvent = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      action: 'Status Changed',
      details: 'Invoice marked as Verified & Approved for Accounts Payable processing.',
      actor: 'Madam Lim (AP)',
    };

    const updatedRecord: InvoiceRecord = {
      ...currentRecord,
      userVerificationStatus: 'Verified & Approved',
      verifiedBy: 'Madam Lim',
      verifiedAt: new Date().toISOString(),
      auditTrail: [auditEvent, ...(currentRecord.auditTrail || [])],
    };

    setCurrentRecord(updatedRecord);
    setHistory((prev) => prev.map((r) => (r.id === updatedRecord.id ? updatedRecord : r)));
    showToast('Invoice marked as Verified & Approved by Madam Lim.');
  };

  const handleFlagForReview = () => {
    if (!currentRecord) return;

    const auditEvent: AuditEvent = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      action: 'Status Changed',
      details: 'Invoice flagged for manual review and clarification.',
      actor: 'Madam Lim (AP)',
    };

    const updatedRecord: InvoiceRecord = {
      ...currentRecord,
      userVerificationStatus: 'Flagged for Review',
      auditTrail: [auditEvent, ...(currentRecord.auditTrail || [])],
    };

    setCurrentRecord(updatedRecord);
    setHistory((prev) => prev.map((r) => (r.id === updatedRecord.id ? updatedRecord : r)));
    showToast('Invoice flagged for follow-up verification.');
  };

  const handleDeleteRecord = (id: string) => {
    setHistory((prev) => prev.filter((r) => r.id !== id));
    if (currentRecord?.id === id) {
      setCurrentRecord(null);
    }
    showToast('Record removed from history log.');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      
      {/* Navigation & Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'guidelines') {
            setShowGuidelines(true);
          } else {
            setActiveTab(tab);
          }
        }}
        historyCount={history.length}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl text-xs font-bold flex items-center gap-2 border border-slate-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {activeTab === 'history' ? (
          <InvoiceHistory
            history={history}
            onSelectRecord={(rec) => {
              setCurrentRecord(rec);
              setActiveTab('uploader');
            }}
            onClearHistory={() => setHistory([])}
            onDeleteRecord={handleDeleteRecord}
            onUpdateHistory={(updated) => setHistory(updated)}
          />
        ) : (
          <div className="space-y-6">
            
            {/* Top Upload / Selector Component */}
            <InvoiceUploader
              onFileUpload={handleFileUpload}
              isLoading={isLoading}
              loadingMessage={loadingMessage}
            />

            {/* Extracted Invoice Inspection View */}
            {currentRecord && (
              <div ref={reviewSectionRef} className="space-y-6 pt-4 border-t border-slate-200" id="extracted-review-section">
                
                {/* Status Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-xs gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shrink-0 shadow-xs">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-900 text-sm sm:text-base">
                        Reviewing: {currentRecord.fileName}
                      </h2>
                      <p className="text-xs text-slate-500">
                        Logged on {new Date(currentRecord.uploadedAt).toLocaleString()} • ID: {currentRecord.id}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Top Metrics Cards Row */}
                <SummaryMetricsRow data={currentRecord.extractedData} />

                {/* Main Two-Column Layout (Sticky Left Preview, Right Extracted Data) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* Left Column (5 Cols): Sticky Document Viewer */}
                  <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-20">
                    <InvoiceViewer
                      fileDataUrl={currentRecord.fileDataUrl}
                      fileName={currentRecord.fileName}
                    />
                  </div>

                  {/* Right Column (7 Cols): Clean, Always-Visible Extracted Data Sections */}
                  <div className="lg:col-span-7">
                    <ExtractedDataPanels
                      data={currentRecord.extractedData}
                      onFieldUpdate={handleFieldUpdate}
                      onUpdateLineItems={handleUpdateLineItems}
                      onVerifyAndApprove={handleVerifyAndApprove}
                      onFlagForReview={handleFlagForReview}
                      verificationStatus={currentRecord.userVerificationStatus}
                    />
                  </div>

                </div>

                {/* Full-Width Section Below Two-Column Grid: Summary and Excel Preview */}
                <div className="w-full pt-4 border-t border-slate-200">
                  <FormattedTextSummary
                    data={currentRecord.extractedData}
                    verificationStatus={currentRecord.userVerificationStatus}
                    onApproveInvoice={handleVerifyAndApprove}
                  />
                </div>

              </div>
            )}

          </div>
        )}

      </main>

      {/* Operational Rules Modal */}
      <GuidelinesModal
        isOpen={showGuidelines}
        onClose={() => setShowGuidelines(false)}
      />

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-6 text-xs border-t border-slate-800 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-1">
          <p className="font-semibold text-slate-300">
            Boon Huat Hardware &amp; Supplies Pte Ltd • AP Invoice Assistant
          </p>
          <p className="text-slate-500">
            Automated Invoice Data Extraction System • Designed for Madam Lim &amp; Accounts Payable Verification
          </p>
        </div>
      </footer>

    </div>
  );
}
