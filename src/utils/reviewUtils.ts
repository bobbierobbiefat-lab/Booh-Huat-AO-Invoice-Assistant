import { ExtractedInvoiceData, ExtractedField, ConfidenceLevel, isFieldPresent } from '../types';

export interface FlaggedFieldInfo {
  key: string;
  label: string;
  value: string;
  confidence: ConfidenceLevel;
  reason: string;
  recommendation: string;
}

export interface ComputedReviewMetrics {
  flaggedFields: FlaggedFieldInfo[];
  flaggedCount: number;
  overallConfidence: ConfidenceLevel;
  overallStatusText: 'Verified & Approved' | 'Flagged for Review' | 'No Verification Required' | 'Pending Verification';
  requiresVerification: boolean;
  reasons: string[];
  recommendation: string;
}

/**
 * Computes exact, field-level verification and review metrics for an invoice data object.
 * This function serves as the SINGLE SOURCE OF TRUTH across the application.
 */
export function computeInvoiceReviewMetrics(
  data: ExtractedInvoiceData,
  userVerificationStatus?: string
): ComputedReviewMetrics {
  const flaggedFields: FlaggedFieldInfo[] = [];

  const checkField = (
    fieldKey: string,
    field: ExtractedField | undefined,
    defaultLabel: string,
    recMsg: string
  ) => {
    if (!field) return;

    const rawVal = field.value ? field.value.trim() : '';
    const isNotDetected =
      !rawVal ||
      rawVal.toLowerCase() === 'not confidently detected' ||
      rawVal.toLowerCase() === 'not present' ||
      rawVal.toLowerCase() === 'not explicitly present' ||
      rawVal.toLowerCase() === 'n/a';

    const isLowOrMedium = field.confidence !== 'High';
    const isEdited = !!field.isEdited;

    // A field is flagged if it was NOT manually edited by Madam Lim AND either has Medium/Low confidence or was not confidently detected
    if (!isEdited && (isLowOrMedium || isNotDetected)) {
      const fieldConfidence = isNotDetected && field.confidence === 'High' ? 'Low' : field.confidence;
      flaggedFields.push({
        key: fieldKey,
        label: field.label || defaultLabel,
        value: field.value || 'Not confidently detected',
        confidence: fieldConfidence,
        reason:
          field.reason ||
          (isNotDetected
            ? 'Information not present or faint on physical document.'
            : `${field.label || defaultLabel} extracted with ${fieldConfidence.toLowerCase()} confidence. Requires manual verification.`),
        recommendation: recMsg,
      });
    }
  };

  checkField('supplierName', data.supplierName, 'Supplier Name', 'Verify supplier name against approved vendor catalog.');
  checkField('invoiceNumber', data.invoiceNumber, 'Invoice Number', 'Cross-check invoice number on document header.');
  checkField('invoiceDate', data.invoiceDate, 'Invoice Date', 'Confirm invoice date format (DD/MM/YYYY).');
  checkField('poNumber', data.poNumber, 'Purchase Order (PO) Number', 'Check PO number against Boon Huat hardware purchase log.');

  if (data.subtotal && isFieldPresent(data.subtotal)) {
    checkField('subtotal', data.subtotal, 'Subtotal', 'Verify line item subtotal calculation.');
  }
  if (data.gstAmount && isFieldPresent(data.gstAmount)) {
    checkField('gstAmount', data.gstAmount, 'GST Amount', 'Confirm 9% GST calculation on tax invoice.');
  }

  checkField('totalAmount', data.totalAmount, 'Total Amount', 'Check total payable amount including GST.');
  checkField('paymentDueDate', data.paymentDueDate, 'Payment Due Date', 'Verify payment terms and due date with supplier contract.');

  // Check Line Items
  if (data.lineItems && Array.isArray(data.lineItems)) {
    data.lineItems.forEach((item, idx) => {
      if (!item.isEdited && item.confidence !== 'High') {
        flaggedFields.push({
          key: `lineItem-${idx}`,
          label: `Line Item #${idx + 1}: ${item.description || 'Hardware Item'}`,
          value: `${item.quantity || ''} @ ${item.unitPrice || ''} = ${item.amount || ''}`,
          confidence: item.confidence,
          reason: item.reason || 'Handwritten or low-contrast line item text.',
          recommendation: 'Verify description, quantity, and price against site receipt.',
        });
      }
    });
  }

  const flaggedCount = flaggedFields.length;
  const requiresVerification = flaggedCount > 0;

  // Compute overall confidence level
  let overallConfidence: ConfidenceLevel = 'High';
  if (flaggedCount > 0) {
    const hasLow = flaggedFields.some((f) => f.confidence === 'Low');
    overallConfidence = hasLow ? 'Low' : 'Medium';
  }

  // Compute status text
  let overallStatusText: 'Verified & Approved' | 'Flagged for Review' | 'No Verification Required' | 'Pending Verification';

  if (userVerificationStatus === 'Verified & Approved') {
    overallStatusText = 'Verified & Approved';
  } else if (userVerificationStatus === 'Flagged for Review' || requiresVerification) {
    overallStatusText = 'Flagged for Review';
  } else {
    overallStatusText = 'No Verification Required';
  }

  const reasons = flaggedFields.map((f) => `${f.label}: ${f.reason}`);
  const recommendation = requiresVerification
    ? 'Recommend Madam Lim verify flagged fields against document before payment authorization.'
    : 'All key fields extracted with high confidence. Proceed with standard entry verification.';

  return {
    flaggedFields,
    flaggedCount,
    overallConfidence,
    overallStatusText,
    requiresVerification,
    reasons,
    recommendation,
  };
}

/**
 * Ensures `data.reviewSummary` matches `computeInvoiceReviewMetrics`.
 */
export function syncInvoiceReviewSummary(data: ExtractedInvoiceData): ExtractedInvoiceData {
  const metrics = computeInvoiceReviewMetrics(data);
  return {
    ...data,
    reviewSummary: {
      overallConfidence: metrics.overallConfidence,
      fieldsRequiringVerification: metrics.flaggedFields.map((f) => f.label),
      reasons: metrics.reasons,
      recommendation: metrics.recommendation,
    },
  };
}
