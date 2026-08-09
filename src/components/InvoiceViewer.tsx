import React, { useState, useEffect } from 'react';
import { PdfViewer } from './PdfViewer';
import {
  ZoomIn,
  ZoomOut,
  RotateCw,
  FileSearch,
  Eye,
  Maximize2,
  Download,
  ExternalLink,
  AlertCircle,
  FileText,
  FileCheck2,
  Layers,
} from 'lucide-react';

interface InvoiceViewerProps {
  fileDataUrl?: string;
  fileName?: string;
}

export const InvoiceViewer: React.FC<InvoiceViewerProps> = ({ fileDataUrl, fileName }) => {
  const [zoom, setZoom] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);
  const [loadError, setLoadError] = useState<boolean>(false);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  // Safely convert dataUrl or base64 to Blob Object URL for PDF/Images
  useEffect(() => {
    setZoom(100);
    setRotation(0);
    setLoadError(false);

    if (!fileDataUrl) {
      setBlobUrl(null);
      return;
    }

    if (fileDataUrl.startsWith('blob:')) {
      setBlobUrl(fileDataUrl);
      return;
    }

    // Direct dataUrl usage for raster images avoids base64 atob issues
    if (fileDataUrl.startsWith('data:image/') || (!fileDataUrl.startsWith('data:application/pdf') && !fileName?.toLowerCase().endsWith('.pdf'))) {
      setBlobUrl(fileDataUrl);
      return;
    }

    try {
      if (fileDataUrl.startsWith('data:')) {
        const parts = fileDataUrl.split(',');
        if (parts.length === 2) {
          const mimeMatch = parts[0].match(/:(.*?);/);
          const mime = mimeMatch ? mimeMatch[1] : 'application/pdf';

          // SVG string
          if (mime.includes('svg')) {
            const blob = new Blob([decodeURIComponent(parts[1])], { type: 'image/svg+xml' });
            const url = URL.createObjectURL(blob);
            setBlobUrl(url);
            return () => URL.revokeObjectURL(url);
          }

          // Convert Base64 to Binary for PDF
          const bstr = atob(parts[1]);
          let n = bstr.length;
          const u8arr = new Uint8Array(n);
          while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
          }
          const blob = new Blob([u8arr], { type: mime });
          const url = URL.createObjectURL(blob);
          setBlobUrl(url);
          return () => {
            URL.revokeObjectURL(url);
          };
        }
      }
      setBlobUrl(fileDataUrl);
    } catch (err) {
      console.warn('Fallback to direct dataUrl:', err);
      setBlobUrl(fileDataUrl);
    }
  }, [fileDataUrl, fileName]);

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 25, 250));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 25, 40));
  const handleReset = () => {
    setZoom(100);
    setRotation(0);
  };
  const handleRotate = () => setRotation((prev) => (prev + 90) % 360);

  const handleDownload = () => {
    if (!fileDataUrl) return;
    const link = document.createElement('a');
    link.href = fileDataUrl;
    link.download = fileName || 'supplier-invoice';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleOpenNewTab = () => {
    const targetUrl = blobUrl || fileDataUrl;
    if (!targetUrl) return;

    if (isPdf) {
      const win = window.open(targetUrl, '_blank');
      if (!win) {
        const newWin = window.open();
        if (newWin) {
          newWin.document.write(
            `<title>${fileName || 'Invoice PDF'}</title><body style="margin:0; background:#0f172a;"><object data="${targetUrl}" type="application/pdf" style="width:100%; height:100vh; border:none;"><embed src="${targetUrl}" type="application/pdf" style="width:100%; height:100vh;" /></object></body>`
          );
        }
      }
    } else {
      const win = window.open();
      if (win) {
        win.document.write(
          `<title>${fileName || 'Invoice Image'}</title><body style="margin:0; background:#0f172a; display:flex; align-items:center; justify-content:center; height:100vh;"><img src="${targetUrl}" style="max-width:100%; max-height:100vh; object-fit:contain; margin:auto;" /></body>`
        );
      }
    }
  };

  const isPdf =
    fileDataUrl?.startsWith('data:application/pdf') ||
    fileDataUrl?.toLowerCase().endsWith('.pdf') ||
    fileName?.toLowerCase().endsWith('.pdf');

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden flex flex-col h-full" id="invoice-viewer-card">
      
      {/* Header Bar with Controls */}
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Eye className="w-4 h-4 text-blue-600 shrink-0" />
          <h3 className="font-bold text-slate-800 text-xs sm:text-sm truncate" title={fileName || 'Supplier Invoice'}>
            {fileName || 'Supplier Invoice Document'}
          </h3>
          {isPdf && (
            <span className="text-[10px] bg-red-100 text-red-800 px-1.5 py-0.2 rounded font-bold uppercase shrink-0">
              PDF Document
            </span>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1 shrink-0">
          {!isPdf && (
            <>
              <button
                onClick={handleZoomOut}
                className="p-1.5 rounded hover:bg-slate-200 text-slate-600 transition-colors"
                title="Zoom Out (-25%)"
                id="btn-zoom-out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>

              <span className="text-xs font-bold text-slate-700 w-10 text-center select-none">
                {zoom}%
              </span>

              <button
                onClick={handleZoomIn}
                className="p-1.5 rounded hover:bg-slate-200 text-slate-600 transition-colors"
                title="Zoom In (+25%)"
                id="btn-zoom-in"
              >
                <ZoomIn className="w-4 h-4" />
              </button>

              <button
                onClick={handleReset}
                className="p-1.5 rounded hover:bg-slate-200 text-slate-600 transition-colors"
                title="Fit to Screen / Reset View"
                id="btn-fit-screen"
              >
                <Maximize2 className="w-4 h-4" />
              </button>

              <button
                onClick={handleRotate}
                className="p-1.5 rounded hover:bg-slate-200 text-slate-600 transition-colors"
                title="Rotate Clockwise (+90°)"
                id="btn-rotate"
              >
                <RotateCw className="w-4 h-4" />
              </button>

              <div className="h-4 w-px bg-slate-300 mx-1" />
            </>
          )}

          {fileDataUrl && (
            <button
              onClick={handleDownload}
              className="p-1.5 rounded hover:bg-blue-100 text-blue-700 transition-colors"
              title="Download Document"
              id="btn-download"
            >
              <Download className="w-4 h-4" />
            </button>
          )}

          {fileDataUrl && (
            <button
              onClick={handleOpenNewTab}
              className="p-1.5 rounded hover:bg-blue-100 text-blue-700 transition-colors"
              title="Open Fullscreen in New Window"
              id="btn-open-tab"
            >
              <ExternalLink className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Document Display Area */}
      <div className="p-2 bg-slate-100 flex-1 overflow-auto min-h-[520px] max-h-[780px] flex items-center justify-center relative select-none">
        {fileDataUrl && !loadError ? (
          isPdf ? (
            <PdfViewer
              fileDataUrl={fileDataUrl}
              fileName={fileName}
            />
          ) : (
            <div
              style={{
                transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
                transformOrigin: 'center center',
                transition: 'transform 0.15s ease-out',
              }}
              className="shadow-md rounded-lg bg-white overflow-hidden max-w-full flex items-center justify-center transition-all w-full h-full p-2"
            >
              <img
                src={blobUrl || fileDataUrl}
                alt={fileName || 'Invoice Document Preview'}
                className="max-w-[580px] w-full h-auto object-contain block max-h-[720px]"
                onError={() => setLoadError(true)}
              />
            </div>
          )
        ) : loadError ? (
          <div className="text-center p-8 bg-white border border-slate-200 rounded-xl shadow-xs max-w-sm space-y-4">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">PDF Document Ready</h4>
              <p className="text-xs text-slate-500 mt-1">
                Click below to view the full PDF document in a dedicated viewer window.
              </p>
            </div>
            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={handleOpenNewTab}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 shadow-xs"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Open Full PDF Document</span>
              </button>
              <button
                onClick={handleDownload}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition-colors border border-slate-200"
              >
                Download PDF File
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center text-slate-400 py-20 space-y-2">
            <FileSearch className="w-12 h-12 mx-auto text-slate-300" />
            <p className="text-sm font-medium text-slate-600">No invoice document selected</p>
            <p className="text-xs text-slate-400">Upload an invoice or select a sample to preview</p>
          </div>
        )}
      </div>

      {/* Footer Info Strip */}
      <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
        <span>Format: {isPdf ? 'PDF Tax Invoice (Mozilla PDF.js)' : 'Image (PNG/JPEG)'}</span>
        <span className="flex items-center gap-1">
          <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>Document preview active</span>
        </span>
      </div>

    </div>
  );
};

