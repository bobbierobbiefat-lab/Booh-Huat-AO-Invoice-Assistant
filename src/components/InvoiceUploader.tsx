import React, { useRef, useState } from 'react';
import { Upload, Info } from 'lucide-react';

interface InvoiceUploaderProps {
  onFileUpload: (file: File) => void;
  isLoading: boolean;
  loadingMessage?: string;
}

export const InvoiceUploader: React.FC<InvoiceUploaderProps> = ({
  onFileUpload,
  isLoading,
  loadingMessage = 'Extracting invoice...',
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      onFileUpload(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileUpload(e.target.files[0]);
    }
  };

  return (
    <div className="space-y-6" id="invoice-uploader-section">
      
      {/* Primary Upload Drag & Drop Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-blue-500 bg-blue-50/60 scale-[1.005]'
            : 'border-slate-300 hover:border-blue-400 bg-white hover:bg-slate-50/50'
        } ${isLoading ? 'opacity-60 pointer-events-none' : ''}`}
        id="drop-zone"
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/jpeg,image/png,image/webp,application/pdf"
          className="hidden"
          id="file-input"
        />

        {isLoading ? (
          <div className="py-8 flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <div>
              <h3 className="text-base font-bold text-slate-800">{loadingMessage}</h3>
              <p className="text-xs text-slate-500 mt-1">
                Analyzing layout, supplier details, line items, and totals...
              </p>
            </div>
          </div>
        ) : (
          <div className="py-4 space-y-3">
            <div className="w-14 h-14 mx-auto rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-xs">
              <Upload className="w-7 h-7" />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Upload Supplier Invoice Document
              </h2>
              <p className="text-sm text-slate-500 max-w-md mx-auto mt-1">
                Drag and drop your supplier invoice here, or click to browse files
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 flex-wrap pt-1">
              <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200">
                PDF Documents
              </span>
              <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200">
                JPEG / PNG Photos
              </span>
              <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200">
                Scanned Invoices
              </span>
              <span className="px-2.5 py-1 rounded-md bg-yellow-100 text-yellow-800 text-xs font-bold border border-yellow-200">
                Handwritten Receipts
              </span>
            </div>

            <p className="text-xs text-slate-400">
              Maximum file size: 20 MB • Supports standard Singapore supplier formats
            </p>
          </div>
        )}
      </div>

      {/* Guidance Note */}
      <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 text-xs text-blue-900 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">Extraction Principles for Madam Lim:</p>
          <ul className="list-disc list-inside space-y-0.5 text-blue-800">
            <li>Original values are preserved exactly as shown on the document. No guesswork or estimation.</li>
            <li>Low or Medium confidence fields are flagged automatically with simple explanations.</li>
            <li>Final verification remains strictly with Madam Lim and Mr. Boon before saving.</li>
          </ul>
        </div>
      </div>

    </div>
  );
};
