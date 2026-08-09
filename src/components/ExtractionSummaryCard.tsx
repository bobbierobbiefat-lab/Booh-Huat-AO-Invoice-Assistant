import React from 'react';
import { ExtractedInvoiceData } from '../types';
import { computeInvoiceReviewMetrics } from '../utils/reviewUtils';
import { ConfidenceBadge } from './ConfidenceBadge';
import { ShieldAlert, AlertTriangle, CheckCircle2, FileCheck, Info, DollarSign, Sparkles } from 'lucide-react';

interface ExtractionSummaryCardProps {
  data: ExtractedInvoiceData;
  onVerifyAndApprove: () => void;
  onFlagForReview: () => void;
  verificationStatus: 'Pending Verification' | 'Verified & Approved' | 'Flagged for Review';
}

export const ExtractionSummaryCard: React.FC<ExtractionSummaryCardProps> = ({
  data,
  onVerifyAndApprove,
  onFlagForReview,
  verificationStatus,
}) => {
  const metrics = computeInvoiceReviewMetrics(data, verificationStatus);
  const flaggedFields = metrics.flaggedFields;
  const hasFlags = metrics.requiresVerification;

  // Calculate score percentage representation
  const confidenceScore = metrics.overallConfidence === 'High' ? '96%' : metrics.overallConfidence === 'Medium' ? '78%' : '52%';

  return (
    <div className="space-y-6" id="extraction-summary-card">
      
      {/* Metric Summary Cards Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Card 1: Extraction Score */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center space-x-4 shadow-xs">
          <div className="p-3 bg-green-50 rounded-xl shrink-0">
            <Sparkles className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">Extraction Score</p>
            <p className="text-2xl font-bold text-green-700 leading-tight">
              {confidenceScore} <span className="text-xs font-semibold text-slate-400">({metrics.overallConfidence})</span>
            </p>
          </div>
        </div>

        {/* Card 2: Total Amount */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center space-x-4 shadow-xs">
          <div className="p-3 bg-blue-50 rounded-xl shrink-0">
            <DollarSign className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">Total Amount</p>
            <p className="text-2xl font-bold text-slate-800 leading-tight">
              {data.totalAmount.value !== "Not confidently detected" ? data.totalAmount.value : "Pending"}
            </p>
          </div>
        </div>

        {/* Card 3: Review Required */}
        <div className={`bg-white p-5 rounded-xl border ${hasFlags ? 'border-amber-200' : 'border-slate-200'} flex items-center space-x-4 shadow-xs`}>
          <div className={`p-3 rounded-xl shrink-0 ${hasFlags ? 'bg-amber-50' : 'bg-emerald-50'}`}>
            {hasFlags ? (
              <AlertTriangle className="w-6 h-6 text-amber-600" />
            ) : (
              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            )}
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">Review Required</p>
            <p className={`text-2xl font-bold leading-tight ${hasFlags ? 'text-amber-700' : 'text-emerald-700'}`}>
              {hasFlags ? `${flaggedFields.length} Fields` : '0 Fields'} <span className="text-xs font-normal text-slate-400">{hasFlags ? 'Flagged' : 'All Clear'}</span>
            </p>
          </div>
        </div>

      </div>

      {/* Verification & Recommendation Panel */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        
        {/* Top Header Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                Verification &amp; Decision Summary
              </h3>
              <p className="text-xs text-slate-500">
                Supplier: <span className="font-bold text-slate-700">{data.supplierName.value}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {verificationStatus === 'Verified & Approved' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-900 font-bold text-xs border border-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Verified &amp; Approved
              </span>
            ) : verificationStatus === 'Flagged for Review' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 font-bold text-xs border border-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Flagged for Review
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold text-xs border border-slate-200">
                Pending Madam Lim Review
              </span>
            )}
          </div>
        </div>

        {/* Panel Content */}
        <div className="p-5 space-y-4">
          
          {hasFlags ? (
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Requires Manual Verification
              </h4>
              <div className="space-y-2.5">
                {flaggedFields.map((field, idx) => (
                  <div key={idx} className="p-4 bg-amber-50/80 border-l-4 border-amber-400 rounded-r-lg">
                    <p className="text-xs font-bold text-amber-900 mb-0.5">Field: {field.label}</p>
                    <p className="text-xs text-amber-800">{field.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-4 bg-emerald-50/80 border-l-4 border-emerald-500 rounded-r-lg flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-emerald-900">All Core Fields Extracted With High Confidence</p>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Supplier details, invoice number, totals, GST amount, and PO details were clearly identified.
                </p>
              </div>
            </div>
          )}

          {/* Deep Blue Recommendation Box (Clean Minimalism) */}
          <div className="bg-blue-900 text-white rounded-xl p-5 shadow-sm space-y-3">
            <div className="flex items-center space-x-2">
              <Info className="w-5 h-5 text-blue-300 shrink-0" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-blue-100">
                Recommendation for Madam Lim
              </h4>
            </div>

            <p className="text-xs leading-relaxed text-blue-100/90 font-normal">
              {metrics.recommendation}
            </p>

            {/* Action buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-2">
              <button
                onClick={onVerifyAndApprove}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition-colors shadow-xs flex items-center gap-1.5"
                id="btn-verify-approve-main"
              >
                <FileCheck className="w-4 h-4" />
                <span>Verify &amp; Approve Invoice</span>
              </button>

              <button
                onClick={onFlagForReview}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-lg transition-colors border border-blue-800/60"
                id="btn-flag-review-main"
              >
                Flag for Follow-up
              </button>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-slate-400" />
            <span>AI extraction only formats and flags data. Final authorization remains strictly with Madam Lim.</span>
          </p>

        </div>

      </div>

    </div>
  );
};

