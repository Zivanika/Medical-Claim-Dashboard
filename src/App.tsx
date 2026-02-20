import { useState, useRef } from 'react';
import { PDFViewer } from './components/PDFViewer';
import { ClaimDataPanel } from './components/ClaimDataPanel';
import { Header } from './components/Header';
import type { ClaimData } from './types/index.ts';
import { transformToClaimData } from './utils/transformClaimData';
import sampleData from './assets/data.json';

export function App() {
  const [claimData, setClaimData] = useState<ClaimData | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const handleLoadSample = () => {
    setClaimData(transformToClaimData(sampleData));
    setPdfUrl(null);
  };

  const handleFileUpload = (files: { pdf: File; json: File }) => {
    // Handle PDF
    const pdfReader = new FileReader();
    pdfReader.onload = (e) => {
      setPdfUrl(e.target?.result as string);
    };
    pdfReader.readAsDataURL(files.pdf);

    // Handle JSON
    const jsonReader = new FileReader();
    jsonReader.onload = (e) => {
      try {
        const raw = JSON.parse(e.target?.result as string);
        setClaimData(transformToClaimData(raw));
      } catch (err) {
        console.error('Invalid JSON:', err);
      }
    };
    jsonReader.readAsText(files.json);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col custom-scrollbar" style={{ fontFamily: "'Satoshi', sans-serif" }}>
      <Header claimId={claimData?.claim_id ?? ''} />
      
      <main className="flex-1 flex overflow-hidden max-h-[calc(100vh-64px)]">
        {!claimData ? (
          <UploadArea onUpload={handleFileUpload} onLoadSample={handleLoadSample} />
        ) : (
          <>
            {pdfUrl ? (
              <PDFViewer pdfUrl={pdfUrl} currentPage={currentPage} onPageChange={setCurrentPage} />
            ) : (
              <div className="w-1/2 flex items-center justify-center bg-slate-200 border-r border-slate-300">
                <p className="text-slate-500">Upload a PDF to view the document</p>
              </div>
            )}
            <ClaimDataPanel 
              data={claimData} 
              currentPdfPage={currentPage}
              onPageJump={setCurrentPage}
            />
          </>
        )}
      </main>
    </div>
  );
}

function UploadArea({ onUpload, onLoadSample }: { onUpload: (files: { pdf: File; json: File }) => void; onLoadSample?: () => void }) {
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFiles, setUploadedFiles] = useState({ pdf: false, json: false });

  const handleFileSelect = (type: 'pdf' | 'json', file: File | null) => {
    if (file) {
      setUploadedFiles(prev => ({ ...prev, [type]: true }));
      
      if (uploadedFiles[type === 'pdf' ? 'json' : 'pdf']) {
        const files = {
          pdf: type === 'pdf' ? file : (pdfInputRef.current?.files?.[0] as File),
          json: type === 'json' ? file : (jsonInputRef.current?.files?.[0] as File),
        };
        onUpload(files);
      }
    }
  };

  return (
    <div className="w-full h-full flex items-center justify-center bg-slate-50 p-8">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-2xl border-2 border-dashed border-slate-300 p-12 text-center">
          <div className="mb-6">
            <div className="w-16 h-16 bg-indigo-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Upload Claim Documents</h2>
            <p className="text-slate-600">Upload PDF and JSON files to review medical claims</p>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-8">
            <div 
              className="border-2 border-slate-200 rounded-xl p-6 text-center hover:border-indigo-300 hover:bg-indigo-50/30 transition-all cursor-pointer"
              onClick={() => pdfInputRef.current?.click()}
            >
              <svg className="w-8 h-8 text-slate-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="font-semibold text-slate-900 mb-1">Claim PDF</p>
              <p className="text-xs text-slate-500">Upload .pdf file</p>
              {uploadedFiles.pdf && <p className="text-xs text-green-600 mt-1">✓ Uploaded</p>}
              <input 
                ref={pdfInputRef}
                type="file"
                accept=".pdf"
                onChange={(e) => handleFileSelect('pdf', e.target.files?.[0] || null)}
                className="hidden"
              />
            </div>

            <div 
              className="border-2 border-slate-200 rounded-xl p-6 text-center hover:border-indigo-300 hover:bg-indigo-50/30 transition-all cursor-pointer"
              onClick={() => jsonInputRef.current?.click()}
            >
              <svg className="w-8 h-8 text-slate-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              <p className="font-semibold text-slate-900 mb-1">Claim Data</p>
              <p className="text-xs text-slate-500">Upload .json file</p>
              {uploadedFiles.json && <p className="text-xs text-green-600 mt-1">✓ Uploaded</p>}
              <input 
                ref={jsonInputRef}
                type="file"
                accept=".json"
                onChange={(e) => handleFileSelect('json', e.target.files?.[0] || null)}
                className="hidden"
              />
            </div>
          </div>

          <p className="text-xs text-slate-500 mb-4">Both files are required to proceed</p>
          {onLoadSample && (
            <button
              onClick={onLoadSample}
              className="cursor-pointer text-sm font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
            >
              Or load sample claim data (JSON only)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}