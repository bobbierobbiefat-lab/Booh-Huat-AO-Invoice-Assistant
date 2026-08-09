export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export interface ExtractedField {
  key: string;
  label: string;
  value: string; // Exact original value as shown, or "Not confidently detected"
  confidence: ConfidenceLevel;
  reason?: string; // Explanation if Medium or Low
  isEdited?: boolean;
}

export interface LineItem {
  id: string;
  itemCode?: string;
  description: string;
  quantity: string;
  unitPrice: string;
  amount: string;
  confidence: ConfidenceLevel;
  reason?: string;
  isEdited?: boolean;
}

export interface ReviewSummary {
  overallConfidence: ConfidenceLevel;
  fieldsRequiringVerification: string[];
  reasons: string[];
  recommendation: string;
}

export interface ExtractedInvoiceData {
  supplierName: ExtractedField;
  invoiceNumber: ExtractedField;
  invoiceDate: ExtractedField;
  poNumber: ExtractedField;
  itemDescriptionSummary: ExtractedField;
  quantitySummary: ExtractedField;
  unitPriceSummary: ExtractedField;
  subtotal?: ExtractedField;
  gstAmount?: ExtractedField;
  totalAmount: ExtractedField;
  paymentDueDate: ExtractedField;
  lineItems: LineItem[];
  reviewSummary: ReviewSummary;
  formattedSummaryText: string;
}

export const isFieldPresent = (field?: ExtractedField): boolean => {
  if (!field || !field.value) return false;
  const val = field.value.trim().toLowerCase();
  if (
    val === '' ||
    val === 'not present' ||
    val === 'not explicitly present' ||
    val === 'not confidently detected' ||
    val === 'n/a' ||
    val === 'none' ||
    val === 'null' ||
    val === 'undefined' ||
    val === 'not present on invoice' ||
    val === 'not available'
  ) {
    return false;
  }
  return true;
};

export type ExtractionPurposeStatus =
  | 'Extracted for Three-Way Match'
  | 'Extracted for Audit'
  | 'Extracted for Both'
  | 'Approved – Ready for Extraction';

export interface AuditEvent {
  id: string;
  timestamp: string;
  action: 'Uploaded' | 'Field Edited' | 'Status Changed' | 'Exported';
  details: string;
  actor: string;
}

export interface InvoiceRecord {
  id: string;
  fileName: string;
  fileType: 'pdf' | 'jpeg' | 'png' | 'scanned' | 'handwritten';
  fileDataUrl?: string; // base64 image or pdf data URL
  uploadedAt: string;
  extractedData: ExtractedInvoiceData;
  userVerificationStatus: 'Pending Verification' | 'Verified & Approved' | 'Flagged for Review';
  extractionPurposeStatus?: ExtractionPurposeStatus;
  verifiedBy?: string;
  verifiedAt?: string;
  userNotes?: string;
  auditTrail?: AuditEvent[];
  isExported?: boolean;
  isExportedForThreeWayMatch?: boolean;
  isExportedForAudit?: boolean;
}

export interface SampleInvoice {
  id: string;
  title: string;
  supplierName: string;
  type: 'Typed PDF' | 'Scanned Paper' | 'Handwritten Site Receipt' | 'Blurry/Cut-Off Invoice';
  description: string;
  fileDataUrl: string;
  fileType: 'jpeg' | 'png' | 'pdf' | 'scanned' | 'handwritten';
  sampleData: ExtractedInvoiceData;
}
