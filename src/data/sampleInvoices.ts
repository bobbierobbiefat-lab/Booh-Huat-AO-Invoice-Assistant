import { SampleInvoice } from "../types";

// Helper to create realistic visual invoice images as Data URLs for immediate demo preview
function createMockInvoiceDataUrl(
  supplier: string,
  invNo: string,
  date: string,
  po: string,
  items: { desc: string; qty: string; price: string; total: string }[],
  subtotal: string,
  gst: string,
  total: string,
  dueDate: string,
  style: 'typed' | 'handwritten' | 'blurry' | 'missing_po'
): string {
  const isHandwritten = style === 'handwritten';
  const isBlurry = style === 'blurry';
  
  const fontStyle = isHandwritten 
    ? "font-family: 'Comic Sans MS', 'Caveat', cursive; color: #1e3a8a;" 
    : "font-family: 'Helvetica Neue', Arial, sans-serif; color: #1f2937;";

  const blurFilter = isBlurry ? "filter: blur(0.7px) contrast(1.1);" : "";
  const bgFill = isHandwritten ? "#fefece" : isBlurry ? "#f1f5f9" : "#ffffff";
  const stampOpacity = isHandwritten ? 0.7 : 0.9;

  const rowsSvg = items.map((item, idx) => `
    <tr style="border-bottom: 1px dashed #cbd5e1;">
      <td style="padding: 8px 4px; ${fontStyle}">${idx + 1}. ${item.desc}</td>
      <td style="padding: 8px 4px; text-align: center; ${fontStyle}">${item.qty}</td>
      <td style="padding: 8px 4px; text-align: right; ${fontStyle}">${item.price}</td>
      <td style="padding: 8px 4px; text-align: right; font-weight: bold; ${fontStyle}">${item.total}</td>
    </tr>
  `).join("");

  const svgContent = `
    <svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
      <defs>
        <filter id="paper-texture">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" result="noise"/>
          <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.03 0"/>
        </filter>
      </defs>
      <rect width="600" height="800" fill="${bgFill}"/>
      ${isHandwritten ? '<rect width="600" height="800" fill="#fef3c7" opacity="0.4"/>' : ''}
      ${isBlurry ? '<rect width="600" height="800" fill="#94a3b8" opacity="0.08"/>' : ''}
      
      <g style="${blurFilter}">
        <!-- Header -->
        <rect x="25" y="25" width="550" height="110" fill="${isHandwritten ? '#3b82f6' : '#1e293b'}" rx="6" opacity="${stampOpacity}"/>
        <text x="45" y="65" fill="#ffffff" font-size="20" font-weight="bold" font-family="Arial, sans-serif">${supplier.toUpperCase()}</text>
        <text x="45" y="88" fill="#cbd5e1" font-size="12" font-family="Arial, sans-serif">Hardware &amp; Building Supplies Supplier • Singapore</text>
        <text x="45" y="108" fill="#94a3b8" font-size="11" font-family="Arial, sans-serif">GST Reg No: M90382711X • Tel: +65 6748 8899</text>
        
        <text x="550" y="65" text-anchor="end" fill="#ffffff" font-size="18" font-weight="bold" font-family="Arial, sans-serif">TAX INVOICE</text>
        <text x="550" y="88" text-anchor="end" fill="#fbbf24" font-size="13" font-weight="bold" font-family="Arial, sans-serif">${invNo}</text>
        
        <!-- Customer & Details Grid -->
        <rect x="25" y="150" width="265" height="100" fill="#ffffff" stroke="#cbd5e1" rx="4"/>
        <text x="35" y="170" fill="#64748b" font-size="11" font-weight="bold">BILLED TO:</text>
        <text x="35" y="190" fill="#0f172a" font-size="13" font-weight="bold">Boon Huat Hardware &amp; Supplies Pte Ltd</text>
        <text x="35" y="208" fill="#334155" font-size="11">Attn: Madam Lim / Accounts Payable</text>
        <text x="35" y="225" fill="#334155" font-size="11">32 Defu Lane 10, #01-18, Singapore 539210</text>

        <rect x="310" y="150" width="265" height="100" fill="#ffffff" stroke="#cbd5e1" rx="4"/>
        <text x="320" y="170" fill="#64748b" font-size="11" font-weight="bold">INVOICE DETAILS:</text>
        <text x="320" y="190" fill="#334155" font-size="11"><tspan font-weight="bold">Date:</tspan> ${date}</text>
        <text x="320" y="210" fill="#334155" font-size="11"><tspan font-weight="bold">PO No:</tspan> ${po}</text>
        <text x="320" y="230" fill="#334155" font-size="11"><tspan font-weight="bold">Payment Due:</tspan> ${dueDate}</text>

        <!-- Line Items Table -->
        <foreignObject x="25" y="270" width="550" height="340">
          <table xmlns="http://www.w3.org/1999/xhtml" style="width:100%; border-collapse:collapse; font-size:12px;">
            <thead>
              <tr style="background-color:#f1f5f9; border-bottom:2px solid #cbd5e1; text-align:left;">
                <th style="padding:8px 4px; width:50%;">Item Description</th>
                <th style="padding:8px 4px; width:15%; text-align:center;">Qty</th>
                <th style="padding:8px 4px; width:17%; text-align:right;">Unit Price</th>
                <th style="padding:8px 4px; width:18%; text-align:right;">Amount (SGD)</th>
              </tr>
            </thead>
            <tbody>
              ${rowsSvg}
            </tbody>
          </table>
        </foreignObject>

        <!-- Totals Section -->
        <rect x="330" y="620" width="245" height="120" fill="#ffffff" stroke="#94a3b8" rx="4"/>
        <text x="345" y="645" fill="#475569" font-size="12">Subtotal:</text>
        <text x="560" y="645" text-anchor="end" fill="#0f172a" font-size="12" font-weight="bold">${subtotal}</text>
        
        <text x="345" y="670" fill="#475569" font-size="12">GST (9%):</text>
        <text x="560" y="670" text-anchor="end" fill="#0f172a" font-size="12" font-weight="bold">${gst}</text>
        
        <line x1="345" y1="685" x2="560" y2="685" stroke="#cbd5e1"/>

        <text x="345" y="715" fill="#1e293b" font-size="15" font-weight="bold">TOTAL AMOUNT:</text>
        <text x="560" y="715" text-anchor="end" fill="#2563eb" font-size="16" font-weight="bold">${total}</text>

        <!-- Footer / Rubber Stamp -->
        <rect x="25" y="720" width="280" height="50" fill="none" stroke="#dc2626" stroke-width="2" stroke-dasharray="4" rx="4"/>
        <text x="35" y="740" fill="#dc2626" font-size="11" font-weight="bold" font-family="sans-serif">BOON HUAT HARDWARE RECEIVING STAMP</text>
        <text x="35" y="756" fill="#dc2626" font-size="10" font-family="sans-serif">Goods Received in Good Order &amp; Condition</text>
      </g>
    </svg>
  `;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svgContent)}`;
}

export const SAMPLE_INVOICES: SampleInvoice[] = [
  {
    id: "sample-1-sinnong",
    title: "Sinnong Metal & Hardware Pte Ltd",
    supplierName: "Sinnong Metal & Hardware Pte Ltd",
    type: "Typed PDF",
    description: "Standard clean typed tax invoice with complete PO, GST Breakdown, and clear line items.",
    fileType: "jpeg",
    fileDataUrl: createMockInvoiceDataUrl(
      "Sinnong Metal & Hardware Pte Ltd",
      "INV-883921",
      "18/07/2026",
      "PO-2026-0892",
      [
        { desc: 'Galvanized Steel Pipes 2" (6 meters)', qty: "20 pcs", price: "$65.00", total: "$1,300.00" },
        { desc: 'Heavy Duty Brass Gate Valve 1/2"', qty: "15 pcs", price: "$30.00", total: "$450.00" },
        { desc: "Stainless Hex Bolts & Nuts M10x50", qty: "100 sets", price: "$7.00", total: "$700.00" },
      ],
      "$2,450.00",
      "$220.50",
      "$2,670.50",
      "17/08/2026",
      "typed"
    ),
    sampleData: {
      supplierName: {
        key: "supplierName",
        label: "Supplier Name",
        value: "Sinnong Metal & Hardware Pte Ltd",
        confidence: "High",
      },
      invoiceNumber: {
        key: "invoiceNumber",
        label: "Invoice Number",
        value: "INV-883921",
        confidence: "High",
      },
      invoiceDate: {
        key: "invoiceDate",
        label: "Invoice Date",
        value: "18/07/2026",
        confidence: "High",
      },
      poNumber: {
        key: "poNumber",
        label: "Purchase Order (PO) Number",
        value: "PO-2026-0892",
        confidence: "High",
      },
      itemDescriptionSummary: {
        key: "itemDescriptionSummary",
        label: "Item Description",
        value: "Galvanized Steel Pipes 2\", Heavy Duty Brass Gate Valve 1/2\", Stainless Hex Bolts & Nuts M10x50",
        confidence: "High",
      },
      quantitySummary: {
        key: "quantitySummary",
        label: "Quantity",
        value: "20 pcs, 15 pcs, 100 sets",
        confidence: "High",
      },
      unitPriceSummary: {
        key: "unitPriceSummary",
        label: "Unit Price",
        value: "$65.00, $30.00, $7.00",
        confidence: "High",
      },
      subtotal: {
        key: "subtotal",
        label: "Subtotal",
        value: "$2,450.00",
        confidence: "High",
      },
      gstAmount: {
        key: "gstAmount",
        label: "GST Amount",
        value: "$220.50",
        confidence: "High",
      },
      totalAmount: {
        key: "totalAmount",
        label: "Total Amount",
        value: "$2,670.50",
        confidence: "High",
      },
      paymentDueDate: {
        key: "paymentDueDate",
        label: "Payment Due Date",
        value: "17/08/2026",
        confidence: "High",
      },
      lineItems: [
        {
          id: "item-1",
          description: 'Galvanized Steel Pipes 2" (6 meters)',
          quantity: "20 pcs",
          unitPrice: "$65.00",
          amount: "$1,300.00",
          confidence: "High",
        },
        {
          id: "item-2",
          description: 'Heavy Duty Brass Gate Valve 1/2"',
          quantity: "15 pcs",
          unitPrice: "$30.00",
          amount: "$450.00",
          confidence: "High",
        },
        {
          id: "item-3",
          description: "Stainless Hex Bolts & Nuts M10x50",
          quantity: "100 sets",
          unitPrice: "$7.00",
          amount: "$700.00",
          confidence: "High",
        },
      ],
      reviewSummary: {
        overallConfidence: "High",
        fieldsRequiringVerification: [],
        reasons: [],
        recommendation: "All key fields extracted with high confidence. Proceed with standard entry verification.",
      },
      formattedSummaryText: `Invoice Extraction Summary

PO Number: PO-2026-0892
Confidence: High

Supplier Name: Sinnong Metal & Hardware Pte Ltd
Confidence: High

Invoice Number: INV-883921
Confidence: High

Invoice Date: 18/07/2026
Confidence: High

Item Description: Galvanized Steel Pipes 2", Heavy Duty Brass Gate Valve 1/2", Stainless Hex Bolts & Nuts M10x50
Confidence: High

Quantity: 20 pcs, 15 pcs, 100 sets
Confidence: High

Unit Price: $65.00, $30.00, $7.00
Confidence: High

Subtotal: $2,450.00
Confidence: High

GST: $220.50
Confidence: High

Total Amount: $2,670.50
Confidence: High

Payment Due Date: 17/08/2026
Confidence: High

------------------------------------

Review Summary

Overall Confidence: High

Fields Requiring Verification: None

Reason(s): None

Recommendation: All fields matched with high confidence. Madam Lim can proceed to review and save.`,
    },
  },
  {
    id: "sample-2-teckchuan",
    title: "Teck Chuan Hardware (Handwritten)",
    supplierName: "Teck Chuan Hardware & Building Supplies",
    type: "Handwritten Site Receipt",
    description: "Handwritten site delivery invoice with cursive handwriting, smeared PO field, and non-GST pricing.",
    fileType: "handwritten",
    fileDataUrl: createMockInvoiceDataUrl(
      "Teck Chuan Hardware & Building Supplies",
      "TC-7041",
      "20/07/2026",
      "PO-???? (Smeared)",
      [
        { desc: "PVC Pressure Elbows 20mm Class 15", qty: "50 pcs", price: "$2.20", total: "$110.00" },
        { desc: "Solvent Cement Heavy Duty 500g", qty: "6 cans", price: "$15.00", total: "$90.00" },
        { desc: "Safety Helmets (Yellow - Site Crew)", qty: "6 units", price: "$30.00", total: "$180.00" },
      ],
      "$380.00",
      "Not confidently detected",
      "$380.00",
      "Immediate / COD",
      "handwritten"
    ),
    sampleData: {
      supplierName: {
        key: "supplierName",
        label: "Supplier Name",
        value: "Teck Chuan Hardware & Building Supplies",
        confidence: "High",
      },
      invoiceNumber: {
        key: "invoiceNumber",
        label: "Invoice Number",
        value: "TC-7041",
        confidence: "Medium",
        reason: "Digit '4' in TC-7041 is handwritten and resembles '9'. Please verify with supplier receipt book.",
      },
      invoiceDate: {
        key: "invoiceDate",
        label: "Invoice Date",
        value: "20/07/2026",
        confidence: "High",
      },
      poNumber: {
        key: "poNumber",
        label: "Purchase Order (PO) Number",
        value: "Not confidently detected",
        confidence: "Low",
        reason: "Handwriting in PO box is smudged with grease mark.",
      },
      itemDescriptionSummary: {
        key: "itemDescriptionSummary",
        label: "Item Description",
        value: "PVC Pressure Elbows 20mm, Solvent Cement 500g, Safety Helmets",
        confidence: "Medium",
        reason: "Handwritten cursive descriptions require visual confirmation.",
      },
      quantitySummary: {
        key: "quantitySummary",
        label: "Quantity",
        value: "50 pcs, 6 cans, 6 units",
        confidence: "High",
      },
      unitPriceSummary: {
        key: "unitPriceSummary",
        label: "Unit Price",
        value: "$2.20, $15.00, $30.00",
        confidence: "High",
      },
      subtotal: {
        key: "subtotal",
        label: "Subtotal",
        value: "$380.00",
        confidence: "High",
      },
      gstAmount: {
        key: "gstAmount",
        label: "GST Amount",
        value: "Not present",
        confidence: "High",
      },
      totalAmount: {
        key: "totalAmount",
        label: "Total Amount",
        value: "$380.00",
        confidence: "High",
      },
      paymentDueDate: {
        key: "paymentDueDate",
        label: "Payment Due Date",
        value: "Immediate / COD",
        confidence: "Medium",
        reason: "Handwritten note 'COD' indicated near total.",
      },
      lineItems: [
        {
          id: "item-1",
          description: "PVC Pressure Elbows 20mm Class 15",
          quantity: "50 pcs",
          unitPrice: "$2.20",
          amount: "$110.00",
          confidence: "Medium",
          reason: "Handwritten description.",
        },
        {
          id: "item-2",
          description: "Solvent Cement Heavy Duty 500g",
          quantity: "6 cans",
          unitPrice: "$15.00",
          amount: "$90.00",
          confidence: "High",
        },
        {
          id: "item-3",
          description: "Safety Helmets (Yellow - Site Crew)",
          quantity: "6 units",
          unitPrice: "$30.00",
          amount: "$180.00",
          confidence: "High",
        },
      ],
      reviewSummary: {
        overallConfidence: "Medium",
        fieldsRequiringVerification: [
          "Purchase Order (PO) Number",
          "Invoice Number",
          "Payment Due Date",
        ],
        reasons: [
          "Handwriting is difficult to read in the PO box due to a grease stain.",
          "Digit in Invoice Number is slightly unclear.",
          "GST information is not present on document.",
          "Payment terms noted as handwritten COD.",
        ],
        recommendation: "Recommend Madam Lim verify PO number against receiving slip and confirm non-GST vendor status before payment.",
      },
      formattedSummaryText: `Invoice Extraction Summary

PO Number: Not confidently detected
Confidence: Low

Supplier Name: Teck Chuan Hardware & Building Supplies
Confidence: High

Invoice Number: TC-7041
Confidence: Medium

Invoice Date: 20/07/2026
Confidence: High

Item Description: PVC Pressure Elbows 20mm, Solvent Cement 500g, Safety Helmets
Confidence: Medium

Quantity: 50 pcs, 6 cans, 6 units
Confidence: High

Unit Price: $2.20, $15.00, $30.00
Confidence: High

Subtotal: $380.00
Confidence: High

GST: Not confidently detected
Confidence: Low

Total Amount: $380.00
Confidence: High

Payment Due Date: Immediate / COD
Confidence: Medium

------------------------------------

Review Summary

Overall Confidence: Medium

Fields Requiring Verification: Purchase Order (PO) Number, Invoice Number, GST Amount, Payment Due Date

Reason(s):
- Handwriting is difficult to read in the PO box due to a grease stain.
- Digit in Invoice Number is slightly unclear.
- GST information is not present on document.
- Payment terms noted as handwritten COD.

Recommendation: Recommend Madam Lim verify PO number against receiving slip and confirm non-GST vendor status before payment.`,
    },
  },
  {
    id: "sample-3-banhoe",
    title: "Ban Hoe Pneumatics (Blurry Fax / Cut-off Footer)",
    supplierName: "Ban Hoe Pneumatics & Rubber Seals",
    type: "Blurry/Cut-Off Invoice",
    description: "Scanned fax document with faded thermal printing and cut-off footer missing payment due date.",
    fileType: "scanned",
    fileDataUrl: createMockInvoiceDataUrl(
      "Ban Hoe Pneumatics & Rubber Seals",
      "BH/2026/019",
      "12/07/2026",
      "PO-BH-441",
      [
        { desc: "NBR O-Ring Assortment Kit (500pcs)", qty: "5 kits", price: "$120.00", total: "$600.00" },
        { desc: "High-Pressure Hydraulic Hose 10m", qty: "2 rolls", price: "$260.00", total: "$520.00" },
      ],
      "$1,120.00",
      "$100.80",
      "$1,220.80",
      "Not confidently detected (Cut-off)",
      "blurry"
    ),
    sampleData: {
      supplierName: {
        key: "supplierName",
        label: "Supplier Name",
        value: "Ban Hoe Pneumatics & Rubber Seals",
        confidence: "High",
      },
      invoiceNumber: {
        key: "invoiceNumber",
        label: "Invoice Number",
        value: "BH/2026/019",
        confidence: "Medium",
        reason: "Text at top header is slightly faded due to thermal fax scan.",
      },
      invoiceDate: {
        key: "invoiceDate",
        label: "Invoice Date",
        value: "12/07/2026",
        confidence: "High",
      },
      poNumber: {
        key: "poNumber",
        label: "Purchase Order (PO) Number",
        value: "PO-BH-441",
        confidence: "Medium",
        reason: "Faded thermal paper print in PO box.",
      },
      itemDescriptionSummary: {
        key: "itemDescriptionSummary",
        label: "Item Description",
        value: "NBR O-Ring Assortment Kit (500pcs), High-Pressure Hydraulic Hose 10m",
        confidence: "High",
      },
      quantitySummary: {
        key: "quantitySummary",
        label: "Quantity",
        value: "5 kits, 2 rolls",
        confidence: "High",
      },
      unitPriceSummary: {
        key: "unitPriceSummary",
        label: "Unit Price",
        value: "$120.00, $260.00",
        confidence: "High",
      },
      subtotal: {
        key: "subtotal",
        label: "Subtotal",
        value: "$1,120.00",
        confidence: "High",
      },
      gstAmount: {
        key: "gstAmount",
        label: "GST Amount",
        value: "$100.80",
        confidence: "High",
      },
      totalAmount: {
        key: "totalAmount",
        label: "Total Amount",
        value: "$1,220.80",
        confidence: "High",
      },
      paymentDueDate: {
        key: "paymentDueDate",
        label: "Payment Due Date",
        value: "Not confidently detected",
        confidence: "Low",
        reason: "Bottom right footer was partially cut off during fax transmission scan.",
      },
      lineItems: [
        {
          id: "item-1",
          description: "NBR O-Ring Assortment Kit (500pcs)",
          quantity: "5 kits",
          unitPrice: "$120.00",
          amount: "$600.00",
          confidence: "High",
        },
        {
          id: "item-2",
          description: "High-Pressure Hydraulic Hose 10m",
          quantity: "2 rolls",
          unitPrice: "$260.00",
          amount: "$520.00",
          confidence: "High",
        },
      ],
      reviewSummary: {
        overallConfidence: "Medium",
        fieldsRequiringVerification: [
          "Payment Due Date",
          "Invoice Number",
          "Purchase Order (PO) Number",
        ],
        reasons: [
          "Document footer is partially cut off, suppressing due date.",
          "Image is slightly blurry and faded from fax scan.",
        ],
        recommendation: "Recommend Madam Lim check standard 30-day payment term with Ban Hoe Pneumatics.",
      },
      formattedSummaryText: `Invoice Extraction Summary

PO Number: PO-BH-441
Confidence: Medium

Supplier Name: Ban Hoe Pneumatics & Rubber Seals
Confidence: High

Invoice Number: BH/2026/019
Confidence: Medium

Invoice Date: 12/07/2026
Confidence: High

Item Description: NBR O-Ring Assortment Kit (500pcs), High-Pressure Hydraulic Hose 10m
Confidence: High

Quantity: 5 kits, 2 rolls
Confidence: High

Unit Price: $120.00, $260.00
Confidence: High

Subtotal: $1,120.00
Confidence: High

GST: $100.80
Confidence: High

Total Amount: $1,220.80
Confidence: High

Payment Due Date: Not confidently detected
Confidence: Low

------------------------------------

Review Summary

Overall Confidence: Medium

Fields Requiring Verification: Payment Due Date, Invoice Number, Purchase Order (PO) Number

Reason(s):
- Document footer is partially cut off, suppressing due date.
- Image is slightly blurry and faded from fax scan.

Recommendation: Recommend Madam Lim check standard 30-day payment term with Ban Hoe Pneumatics.`,
    },
  },
  {
    id: "sample-4-eng",
    title: "Eng Hardware Trading (Missing PO Number)",
    supplierName: "Eng Hardware Trading",
    type: "Scanned Paper",
    description: "Typed invoice where the supplier omitted the PO Number field.",
    fileType: "jpeg",
    fileDataUrl: createMockInvoiceDataUrl(
      "Eng Hardware Trading",
      "EHT-99201",
      "22/07/2026",
      "Not Provided",
      [
        { desc: "Concrete Fastener Anchors 1/2 x 4\"", qty: "500 pcs", price: "$4.20", total: "$2,100.00" },
        { desc: "Industrial Diamond Cutting Blades 14\"", qty: "10 pcs", price: "$180.00", total: "$1,800.00" },
        { desc: "Heavy Duty Safety Gloves Size L", qty: "100 pairs", price: "$9.20", total: "$920.00" },
      ],
      "$4,820.00",
      "$433.80",
      "$5,253.80",
      "21/08/2026",
      "missing_po"
    ),
    sampleData: {
      supplierName: {
        key: "supplierName",
        label: "Supplier Name",
        value: "Eng Hardware Trading",
        confidence: "High",
      },
      invoiceNumber: {
        key: "invoiceNumber",
        label: "Invoice Number",
        value: "EHT-99201",
        confidence: "High",
      },
      invoiceDate: {
        key: "invoiceDate",
        label: "Invoice Date",
        value: "22/07/2026",
        confidence: "High",
      },
      poNumber: {
        key: "poNumber",
        label: "Purchase Order (PO) Number",
        value: "Not confidently detected",
        confidence: "Low",
        reason: "PO Number field is left blank on the supplier invoice.",
      },
      itemDescriptionSummary: {
        key: "itemDescriptionSummary",
        label: "Item Description",
        value: "Concrete Fastener Anchors, Diamond Cutting Blades 14\", Heavy Duty Safety Gloves",
        confidence: "High",
      },
      quantitySummary: {
        key: "quantitySummary",
        label: "Quantity",
        value: "500 pcs, 10 pcs, 100 pairs",
        confidence: "High",
      },
      unitPriceSummary: {
        key: "unitPriceSummary",
        label: "Unit Price",
        value: "$4.20, $180.00, $9.20",
        confidence: "High",
      },
      subtotal: {
        key: "subtotal",
        label: "Subtotal",
        value: "$4,820.00",
        confidence: "High",
      },
      gstAmount: {
        key: "gstAmount",
        label: "GST Amount",
        value: "$433.80",
        confidence: "High",
      },
      totalAmount: {
        key: "totalAmount",
        label: "Total Amount",
        value: "$5,253.80",
        confidence: "High",
      },
      paymentDueDate: {
        key: "paymentDueDate",
        label: "Payment Due Date",
        value: "21/08/2026",
        confidence: "High",
      },
      lineItems: [
        {
          id: "item-1",
          description: "Concrete Fastener Anchors 1/2 x 4\"",
          quantity: "500 pcs",
          unitPrice: "$4.20",
          amount: "$2,100.00",
          confidence: "High",
        },
        {
          id: "item-2",
          description: "Industrial Diamond Cutting Blades 14\"",
          quantity: "10 pcs",
          unitPrice: "$180.00",
          amount: "$1,800.00",
          confidence: "High",
        },
        {
          id: "item-3",
          description: "Heavy Duty Safety Gloves Size L",
          quantity: "100 pairs",
          unitPrice: "$9.20",
          amount: "$920.00",
          confidence: "High",
        },
      ],
      reviewSummary: {
        overallConfidence: "Medium",
        fieldsRequiringVerification: ["Purchase Order (PO) Number"],
        reasons: ["Information is not present: PO Number was left blank on the invoice by Eng Hardware Trading."],
        recommendation: "Recommend Madam Lim manually tag the internal Boon Huat PO number before posting to ERP.",
      },
      formattedSummaryText: `Invoice Extraction Summary

PO Number: Not confidently detected
Confidence: Low

Supplier Name: Eng Hardware Trading
Confidence: High

Invoice Number: EHT-99201
Confidence: High

Invoice Date: 22/07/2026
Confidence: High

Item Description: Concrete Fastener Anchors, Diamond Cutting Blades 14", Heavy Duty Safety Gloves
Confidence: High

Quantity: 500 pcs, 10 pcs, 100 pairs
Confidence: High

Unit Price: $4.20, $180.00, $9.20
Confidence: High

Subtotal: $4,820.00
Confidence: High

GST: $433.80
Confidence: High

Total Amount: $5,253.80
Confidence: High

Payment Due Date: 21/08/2026
Confidence: High

------------------------------------

Review Summary

Overall Confidence: Medium

Fields Requiring Verification: Purchase Order (PO) Number

Reason(s):
- Information is not present: PO Number was left blank on the invoice by Eng Hardware Trading.

Recommendation: Recommend Madam Lim manually tag the internal Boon Huat PO number before posting to ERP.`,
    },
  },
];
