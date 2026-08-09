import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  ZoomIn,
  ZoomOut,
  RotateCw,
  Maximize2,
  Maximize,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Loader2,
  FileText,
  Layers,
} from 'lucide-react';

// Configure PDF.js Worker using Vite worker asset URL with unpkg fallback
if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker || `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
  } catch (e) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version || '4.10.38'}/build/pdf.worker.min.mjs`;
  }
}

interface PdfViewerProps {
  fileDataUrl: string;
  fileName?: string;
  externalScale?: number;
  externalRotation?: number;
  onScaleChange?: (scale: number) => void;
  onRotationChange?: (rotation: number) => void;
}

interface SinglePageProps {
  pdfDoc: pdfjsLib.PDFDocumentProxy;
  pageNumber: number;
  scale: number;
  rotation: number;
  fitToWidth: boolean;
  containerWidth: number;
}

const PdfPage: React.FC<SinglePageProps> = ({
  pdfDoc,
  pageNumber,
  scale,
  rotation,
  fitToWidth,
  containerWidth,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rendering, setRendering] = useState<boolean>(true);
  const [pageDimensions, setPageDimensions] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const renderTaskRef = useRef<any>(null);

  useEffect(() => {
    let isCancelled = false;

    const renderPage = async () => {
      try {
        setRendering(true);
        const page = await pdfDoc.getPage(pageNumber);
        if (isCancelled) return;

        // Calculate initial viewport at 1.0 scale
        const unscaledViewport = page.getViewport({ scale: 1.0, rotation });

        let finalScale = scale;
        if (fitToWidth && containerWidth > 0) {
          // Account for padding (approx 32px)
          const targetWidth = Math.max(containerWidth - 48, 200);
          finalScale = targetWidth / unscaledViewport.width;
        }

        const viewport = page.getViewport({ scale: finalScale, rotation });

        setPageDimensions({
          width: Math.round(viewport.width),
          height: Math.round(viewport.height),
        });

        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Support Retina / HighDPI Displays
        const dpr = window.devicePixelRatio || 1;
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        ctx.scale(dpr, dpr);

        // Cancel previous render task if still running
        if (renderTaskRef.current) {
          try {
            renderTaskRef.current.cancel();
          } catch (e) {
            // Ignore cancel error
          }
        }

        const renderContext = {
          canvasContext: ctx,
          viewport: viewport,
        };

        const task = page.render(renderContext);
        renderTaskRef.current = task;
        await task.promise;

        if (!isCancelled) {
          setRendering(false);
        }
      } catch (err: any) {
        if (err?.name !== 'RenderingCancelledException') {
          console.error(`Error rendering page ${pageNumber}:`, err);
        }
        if (!isCancelled) {
          setRendering(false);
        }
      }
    };

    renderPage();

    return () => {
      isCancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch (e) {
          // Ignore
        }
      }
    };
  }, [pdfDoc, pageNumber, scale, rotation, fitToWidth, containerWidth]);

  return (
    <div className="flex flex-col items-center my-4 relative group">
      {/* Page Header Pill */}
      <div className="mb-2 bg-slate-800 text-slate-200 text-[11px] font-bold px-3 py-1 rounded-full shadow-xs flex items-center gap-1.5 opacity-90">
        <Layers className="w-3 h-3 text-blue-400" />
        <span>Page {pageNumber} of {pdfDoc.numPages}</span>
      </div>

      {/* Canvas Wrapper */}
      <div className="relative shadow-md rounded-lg overflow-hidden border border-slate-300 bg-white transition-all">
        {rendering && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-2xs flex items-center justify-center z-10 min-h-[300px]">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-xs">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              <span>Rendering page {pageNumber}...</span>
            </div>
          </div>
        )}

        <canvas ref={canvasRef} className="block mx-auto max-w-full" />
      </div>
    </div>
  );
};

export const PdfViewer: React.FC<PdfViewerProps> = ({
  fileDataUrl,
  fileName,
  externalScale,
  externalRotation,
  onScaleChange,
  onRotationChange,
}) => {
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Local state for zoom, fit-to-width, rotation
  const [scale, setScale] = useState<number>(externalScale ? externalScale / 100 : 1.0);
  const [rotation, setRotation] = useState<number>(externalRotation || 0);
  const [fitToWidth, setFitToWidth] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(600);

  // Synchronize external scale / rotation props if provided
  useEffect(() => {
    if (externalScale !== undefined) {
      setScale(externalScale / 100);
      setFitToWidth(false);
    }
  }, [externalScale]);

  useEffect(() => {
    if (externalRotation !== undefined) {
      setRotation(externalRotation);
    }
  }, [externalRotation]);

  // Track container width for Fit to Width responsive calculation
  useEffect(() => {
    if (!containerRef.current) return;

    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth);
      }
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(containerRef.current);

    return () => observer.disconnect();
  }, []);

  // Parse PDF Document
  useEffect(() => {
    let isCancelled = false;
    setLoading(true);
    setError(null);
    setPdfDoc(null);

    const loadPdf = async () => {
      try {
        let pdfData: any = fileDataUrl;

        // Convert base64 Data URL to Uint8Array for maximum speed & memory safety
        if (typeof fileDataUrl === 'string' && fileDataUrl.startsWith('data:')) {
          const parts = fileDataUrl.split(',');
          if (parts.length === 2) {
            const bstr = atob(parts[1]);
            let n = bstr.length;
            const u8arr = new Uint8Array(n);
            while (n--) {
              u8arr[n] = bstr.charCodeAt(n);
            }
            pdfData = { data: u8arr };
          }
        }

        const loadingTask = pdfjsLib.getDocument(pdfData);
        const doc = await loadingTask.promise;

        if (!isCancelled) {
          setPdfDoc(doc);
          setNumPages(doc.numPages);
          setLoading(false);
        }
      } catch (err: any) {
        console.error('Failed to parse PDF document:', err);
        if (!isCancelled) {
          setError(err.message || 'Unable to render PDF file.');
          setLoading(false);
        }
      }
    };

    if (fileDataUrl) {
      loadPdf();
    } else {
      setLoading(false);
    }

    return () => {
      isCancelled = true;
    };
  }, [fileDataUrl]);

  const handleZoomIn = () => {
    setFitToWidth(false);
    const newScale = Math.min(scale + 0.2, 2.5);
    setScale(newScale);
    if (onScaleChange) onScaleChange(Math.round(newScale * 100));
  };

  const handleZoomOut = () => {
    setFitToWidth(false);
    const newScale = Math.max(scale - 0.2, 0.4);
    setScale(newScale);
    if (onScaleChange) onScaleChange(Math.round(newScale * 100));
  };

  const handleResetZoom = () => {
    setFitToWidth(false);
    setScale(1.0);
    setRotation(0);
    if (onScaleChange) onScaleChange(100);
    if (onRotationChange) onRotationChange(0);
  };

  const handleToggleFitWidth = () => {
    setFitToWidth((prev) => !prev);
  };

  const handleRotate = () => {
    const newRot = (rotation + 90) % 360;
    setRotation(newRot);
    if (onRotationChange) onRotationChange(newRot);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[450px] bg-slate-100 rounded-lg p-8 space-y-3">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-xs font-bold text-slate-700">Loading PDF Document Pages...</p>
        <p className="text-[11px] text-slate-400">Rendering vector pages with Mozilla PDF.js engine</p>
      </div>
    );
  }

  if (error || !pdfDoc) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[450px] bg-amber-50 rounded-lg p-8 border border-amber-200 space-y-3 text-center">
        <AlertCircle className="w-10 h-10 text-amber-600" />
        <div>
          <h4 className="font-bold text-slate-900 text-sm">PDF Rendering Notice</h4>
          <p className="text-xs text-slate-600 max-w-xs mt-1">
            {error || 'Could not parse document pages.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
      
      {/* Sub-Header Toolbar for PDF controls */}
      <div className="px-3 py-2 bg-slate-800 text-white text-xs flex items-center justify-between gap-2 shrink-0 border-b border-slate-700 select-none">
        
        {/* Left Info */}
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 text-blue-400 shrink-0" />
          <span className="font-bold text-slate-200 truncate" title={fileName}>
            {fileName || 'PDF Document'}
          </span>
          <span className="text-[10px] bg-slate-700 text-slate-300 px-2 py-0.5 rounded font-mono shrink-0">
            {numPages} {numPages === 1 ? 'Page' : 'Pages'}
          </span>
        </div>

        {/* Right Toolbar Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={handleZoomOut}
            className="p-1 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            title="Zoom Out (-20%)"
            id="pdf-btn-zoom-out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <span className="text-[11px] font-mono font-bold w-12 text-center text-slate-200">
            {fitToWidth ? 'Fit Width' : `${Math.round(scale * 100)}%`}
          </span>

          <button
            onClick={handleZoomIn}
            className="p-1 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            title="Zoom In (+20%)"
            id="pdf-btn-zoom-in"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleToggleFitWidth}
            className={`px-2 py-1 rounded text-[11px] font-bold transition-colors flex items-center gap-1 ${
              fitToWidth
                ? 'bg-blue-600 text-white'
                : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
            }`}
            title="Fit PDF to Viewer Width"
            id="pdf-btn-fit-width"
          >
            <Maximize className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Fit Width</span>
          </button>

          <button
            onClick={handleRotate}
            className="p-1 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            title="Rotate +90°"
            id="pdf-btn-rotate"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleResetZoom}
            className="p-1 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            title="Reset Zoom & Rotation"
            id="pdf-btn-reset"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Multi-Page Canvas Scroll Area */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto p-4 flex flex-col items-center min-h-[480px] max-h-[720px] bg-slate-200/80 custom-scrollbar"
        id="pdf-canvas-scroll-container"
      >
        {Array.from({ length: numPages }, (_, index) => (
          <PdfPage
            key={`page-${index + 1}`}
            pdfDoc={pdfDoc}
            pageNumber={index + 1}
            scale={scale}
            rotation={rotation}
            fitToWidth={fitToWidth}
            containerWidth={containerWidth}
          />
        ))}
      </div>

      {/* Footer Strip */}
      <div className="px-3 py-1.5 bg-slate-900 text-slate-400 text-[10px] flex items-center justify-between border-t border-slate-800">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
          <span>Mozilla PDF.js Canvas Engine Active</span>
        </span>
        <span>{numPages} {numPages === 1 ? 'Page' : 'Pages'} rendered seamlessly</span>
      </div>

    </div>
  );
};
