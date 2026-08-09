import React from 'react';
import { ExtractedInvoiceData } from '../types';
import { computeInvoiceReviewMetrics } from '../utils/reviewUtils';
import { Sparkles, DollarSign, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface SummaryMetricsRowProps {
  data: ExtractedInvoiceData;
}

export const SummaryMetricsRow: React.FC<SummaryMetricsRowProps> = ({ data }) => {
  const metrics = computeInvoiceReviewMetrics(data);
  const flaggedCount = metrics.flaggedCount;
  const hasFlags = metrics.requiresVerification;

  // Calculate score representation
  const confidenceScore =
    metrics.overallConfidence === 'High'
      ? '96%'
      : metrics.overallConfidence === 'Medium'
      ? '78%'
      : '52%';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6" id="summary-metrics-row">
      {/* Metric 1: Extraction Score */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 flex items-center space-x-4 shadow-xs">
        <div className="p-3 bg-emerald-50 rounded-xl shrink-0">
          <Sparkles className="w-6 h-6 text-emerald-600" />
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">
            Extraction Score
          </p>
          <p className="text-2xl font-bold text-emerald-700 leading-tight">
            {confidenceScore}{' '}
            <span className="text-xs font-semibold text-slate-400">
              ({metrics.overallConfidence})
            </span>
          </p>
        </div>
      </div>

      {/* Metric 2: Total Amount */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 flex items-center space-x-4 shadow-xs">
        <div className="p-3 bg-blue-50 rounded-xl shrink-0">
          <DollarSign className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">
            Total Amount
          </p>
          <p className="text-2xl font-bold text-slate-800 leading-tight">
            {data.totalAmount.value !== 'Not confidently detected'
              ? data.totalAmount.value
              : 'Pending'}
          </p>
        </div>
      </div>

      {/* Metric 3: Review Required */}
      <div
        className={`bg-white p-4 sm:p-5 rounded-xl border ${
          hasFlags ? 'border-amber-200' : 'border-slate-200'
        } flex items-center space-x-4 shadow-xs`}
      >
        <div className={`p-3 rounded-xl shrink-0 ${hasFlags ? 'bg-amber-50' : 'bg-emerald-50'}`}>
          {hasFlags ? (
            <AlertTriangle className="w-6 h-6 text-amber-600" />
          ) : (
            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
          )}
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">
            Review Required
          </p>
          <p
            className={`text-2xl font-bold leading-tight ${
              hasFlags ? 'text-amber-700' : 'text-emerald-700'
            }`}
          >
            {hasFlags ? `${flaggedCount} Fields` : '0 Fields'}{' '}
            <span className="text-xs font-normal text-slate-400">
              {hasFlags ? 'Flagged' : 'All Clear'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

