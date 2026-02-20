import { useState } from 'react';
import { Document, Page } from 'react-pdf';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Loader2 } from 'lucide-react';
import { pdfjs } from 'react-pdf';
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;


interface PDFViewerProps {
  pdfUrl: string;
  currentPage: number;
  onPageChange: (page: number) => void;
}

export function PDFViewer({ pdfUrl, currentPage, onPageChange }: PDFViewerProps) {
  const [totalPages, setTotalPages] = useState(0);
  const [zoom, setZoom] = useState(100);

  const handleDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setTotalPages(numPages);
  };

  return (
    <section className="w-1/2 bg-slate-200 border-r border-slate-300 flex flex-col overflow-scroll max-h-screen">
      <div className="h-12 bg-white border-b border-slate-300 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="p-1 hover:bg-slate-100 rounded text-slate-600 disabled:opacity-50"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            
            <span className="text-sm font-medium">
              Page <input
                type="number"
                value={currentPage}
                onChange={(e) => onPageChange(Math.min(totalPages, Math.max(1, parseInt(e.target.value) || 1)))}
                className="w-8 h-6 text-center border border-slate-300 rounded mx-1"
              /> / {totalPages}
            </span>
            
            <button
              onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="p-1 hover:bg-slate-100 rounded text-slate-600 disabled:opacity-50"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-100 rounded p-1">
            <button
              onClick={() => setZoom(Math.max(50, zoom - 10))}
              className="p-1 hover:bg-white hover:shadow-sm rounded text-slate-600 transition"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-slate-500 px-2">{zoom}%</span>
            <button
              onClick={() => setZoom(Math.min(200, zoom + 10))}
              className="p-1 hover:bg-white hover:shadow-sm rounded text-slate-600 transition"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-slate-500/10 flex justify-center p-8 ">
        <Document
          file={pdfUrl}
          onLoadSuccess={handleDocumentLoadSuccess}
          loading={<div className="text-slate-500 flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> <p className="text-sm">Loading PDF...</p></div>}
        >
          <div style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}>
            <Page pageNumber={currentPage} width={800} />
          </div>
        </Document>
      </div>
    </section>
  );
}