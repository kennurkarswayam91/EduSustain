import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, 
  RotateCw, Download, Share2, Moon, Sun, Loader2,
  Maximize2, Minimize2, Bookmark, Info, FileText
} from 'lucide-react';
import { NoteMetadata, offlineStorage } from '../../lib/offline/storage';

// Set worker source
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

interface ModernPDFViewerProps {
  note: NoteMetadata;
  onClose: () => void;
}

export default function ModernPDFViewer({ note, onClose }: ModernPDFViewerProps) {
  const [pdf, setPdf] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.5);
  const [rotation, setRotation] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<any>(null);

  const loadDocument = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      let data: Uint8Array;
      
      // Try IndexedDB first
      const offlineBlob = await offlineStorage.getPDFBlob(note.id);
      
      if (offlineBlob) {
        console.log('[ModernPDFViewer] Loading from internal storage');
        const buffer = await offlineBlob.arrayBuffer();
        data = new Uint8Array(buffer);
      } else {
        console.log('[ModernPDFViewer] Fetching via proxy');
        const proxyUrl = `/api/proxy-pdf?url=${encodeURIComponent(note.url)}`;
        const response = await fetch(proxyUrl);
        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.details || errData.error || 'Failed to fetch PDF from source');
        }
        const buffer = await response.arrayBuffer();
        data = new Uint8Array(buffer);

        // Pre-render integrity check
        let isPDF = false;
        const sig = [0x25, 0x50, 0x44, 0x46, 0x2D];
        for (let i = 0; i < Math.min(data.length, 1024); i++) {
          if (data[i] === sig[0] && data[i+1] === sig[1] && data[i+2] === sig[2] && data[i+3] === sig[3] && data[i+4] === sig[4]) {
            isPDF = true;
            break;
          }
        }
        if (!isPDF) throw new Error('Received file appears corrupted or is not a valid PDF document.');
      }

      const loadingTask = pdfjsLib.getDocument({ data });
      const pdfDoc = await loadingTask.promise;
      setPdf(pdfDoc);
      setNumPages(pdfDoc.numPages);
      setIsLoading(false);
    } catch (err) {
      console.error('[ModernPDFViewer] Load error:', err);
      setError(err instanceof Error ? err.message : 'Failed to load PDF document');
      setIsLoading(false);
    }
  }, [note]);

  useEffect(() => {
    loadDocument();
  }, [loadDocument]);

  const renderPage = useCallback(async (pageNum: number, currentScale: number, currentRotation: number) => {
    if (!pdf || !canvasRef.current) return;

    // Cancel existing render task
    if (renderTaskRef.current) {
      renderTaskRef.current.cancel();
    }

    try {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: currentScale, rotation: currentRotation });
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (!context) return;

      const outputScale = window.devicePixelRatio || 1;
      canvas.width = Math.floor(viewport.width * outputScale);
      canvas.height = Math.floor(viewport.height * outputScale);
      canvas.style.width = Math.floor(viewport.width) + "px";
      canvas.style.height = Math.floor(viewport.height) + "px";

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
        transform: outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : undefined
      };

      renderTaskRef.current = page.render(renderContext);
      await renderTaskRef.current.promise;
      renderTaskRef.current = null;
    } catch (err: any) {
      if (err.name === 'RenderingCancelledException') return;
      console.error('[ModernPDFViewer] Render error:', err);
    }
  }, [pdf]);

  useEffect(() => {
    if (pdf) {
      renderPage(currentPage, scale, rotation);
    }
  }, [pdf, currentPage, scale, rotation, renderPage]);

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.25, 3.0));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.25, 0.5));
  const handleRotate = () => setRotation(prev => (prev + 90) % 360);
  
  const handlePrevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));
  const handleNextPage = () => setCurrentPage(prev => Math.min(prev + 1, numPages));

  if (isLoading) {
    return (
      <div className={`fixed inset-0 z-[100] flex flex-col items-center justify-center ${isDarkMode ? 'bg-[#0b0d0e]' : 'bg-white'}`}>
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full border-4 border-cyan-500/10 border-t-cyan-500 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <FileText className="text-cyan-500 w-8 h-8" />
            </div>
          </div>
          <div className="text-center">
            <h2 className={`font-black italic tracking-tight text-xl ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>OPENING DOCUMENT</h2>
            <p className="text-[10px] font-bold text-cyan-500 uppercase tracking-[0.2em] animate-pulse">Decrypting PDF Engine...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`fixed inset-0 z-[100] flex flex-col items-center justify-center p-6 ${isDarkMode ? 'bg-[#0b0d0e] text-white' : 'bg-white text-zinc-900'}`}>
        <div className="max-w-md w-full bg-zinc-900/50 border border-white/10 rounded-3xl p-8 text-center space-y-6">
          <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 border border-red-500/20 mx-auto">
            <X size={40} />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-black italic uppercase tracking-tight">ACCESS RESTRICTED</h3>
            <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest leading-relaxed">
              {error.includes('Cloudflare') 
                ? "This document is protected by bot-detection. Please open it in your browser directly to bypass the check."
                : error}
            </p>
          </div>
          <div className="flex flex-col gap-3 pt-4">
            <a 
              href={note.url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-4 bg-cyan-500 text-white font-black uppercase text-[10px] tracking-widest rounded-2xl shadow-xl shadow-cyan-500/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <Maximize2 size={16} /> Solve Challenge in Browser
            </a>
            <div className="flex gap-3">
              <button 
                onClick={loadDocument}
                className="flex-1 py-4 bg-white/5 text-white font-black uppercase text-[10px] tracking-widest rounded-2xl hover:bg-white/10 transition-all border border-white/5"
              >
                Retry
              </button>
              <button 
                onClick={onClose}
                className="flex-1 py-4 bg-white/5 text-white font-black uppercase text-[10px] tracking-widest rounded-2xl hover:bg-white/10 transition-all border border-white/5"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`fixed inset-0 z-[100] flex flex-col ${isDarkMode ? 'bg-[#0b0d0e] text-white' : 'bg-zinc-100 text-zinc-900'}`}
    >
      {/* Dynamic Header */}
      <header className={`h-16 flex items-center justify-between px-4 sm:px-6 border-b backdrop-blur-md z-[110] ${isDarkMode ? 'border-white/5 bg-black/40' : 'border-black/5 bg-white/40'}`}>
        <div className="flex items-center gap-3">
          <button 
            onClick={onClose}
            className={`p-2 rounded-xl transition-all ${isDarkMode ? 'hover:bg-white/10 text-zinc-400' : 'hover:bg-black/10 text-zinc-600'}`}
          >
            <ChevronLeft size={24} />
          </button>
          <div className="hidden sm:block">
            <h2 className="text-sm font-black italic tracking-tight leading-tight">{note.title}</h2>
            <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">{note.subject} • Chapter {note.chapter}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
           {/* Pagination */}
           <div className={`flex items-center gap-1 px-3 py-1.5 rounded-xl mr-2 ${isDarkMode ? 'bg-white/5' : 'bg-black/5'}`}>
              <button disabled={currentPage <= 1} onClick={handlePrevPage} className="p-1 disabled:opacity-20"><ChevronLeft size={16} /></button>
              <span className="text-[10px] font-black w-14 text-center tabular-nums">{currentPage} / {numPages}</span>
              <button disabled={currentPage >= numPages} onClick={handleNextPage} className="p-1 disabled:opacity-20"><ChevronRight size={16} /></button>
           </div>

           <div className="hidden lg:flex items-center gap-1">
             <button onClick={handleZoomOut} className={`p-2.5 rounded-xl transition-all ${isDarkMode ? 'hover:bg-white/10' : 'hover:bg-black/10'}`}><ZoomOut size={18} /></button>
             <button onClick={handleZoomIn} className={`p-2.5 rounded-xl transition-all ${isDarkMode ? 'hover:bg-white/10' : 'hover:bg-black/10'}`}><ZoomIn size={18} /></button>
             <button onClick={handleRotate} className={`p-2.5 rounded-xl transition-all ${isDarkMode ? 'hover:bg-white/10' : 'hover:bg-black/10'}`}><RotateCw size={18} /></button>
           </div>

           <div className="h-6 w-[1px] mx-1 bg-white/10 hidden sm:block" />

           <button onClick={() => setIsDarkMode(!isDarkMode)} className={`p-2.5 rounded-xl ${isDarkMode ? 'text-yellow-400 hover:bg-white/10' : 'text-zinc-600 hover:bg-black/10'}`}>
             {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
           </button>

           <button onClick={() => setShowInfo(!showInfo)} className={`p-2.5 rounded-xl ${showInfo ? 'bg-cyan-500 text-white' : isDarkMode ? 'text-zinc-400 hover:bg-white/10' : 'text-zinc-600 hover:bg-black/10'}`}>
             <Info size={18} />
           </button>
        </div>
      </header>

      {/* Main Viewport */}
      <main className="flex-1 relative overflow-auto p-4 sm:p-8 flex justify-center custom-scrollbar" ref={containerRef}>
        {error ? (
          <div className="flex flex-col items-center justify-center text-center max-w-sm gap-6 mt-20">
            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 border border-red-500/20">
              <X size={40} />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-black italic">DOCUMENT ERROR</h3>
              <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest leading-relaxed">{error}</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button 
                onClick={loadDocument}
                className="px-8 py-3 bg-white text-black font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-cyan-400 transition-colors"
              >
                Retry Connection
              </button>
              <a 
                href={note.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-8 py-3 bg-zinc-800 text-white font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-zinc-700 transition-colors flex items-center gap-2"
              >
                <Maximize2 size={14} /> Open in Browser
              </a>
            </div>
          </div>
        ) : (
          <div className="relative shadow-2xl transition-all duration-300">
             <canvas ref={canvasRef} className="max-w-full rounded-md" />
             
             {/* Interaction Overlay (optional) */}
             <div className="absolute inset-0 pointer-events-none" />
          </div>
        )}

        {/* Info Sidebar */}
        <AnimatePresence>
          {showInfo && (
            <motion.div
              initial={{ x: 300 }}
              animate={{ x: 0 }}
              exit={{ x: 300 }}
              className={`fixed top-16 bottom-0 right-0 w-80 p-6 z-[120] border-l backdrop-blur-xl ${isDarkMode ? 'bg-black/80 border-white/5' : 'bg-white/80 border-black/5'}`}
            >
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-cyan-400">Metadata</h3>
                  <button onClick={() => setShowInfo(false)} className="p-2 -mr-2"><X size={16} /></button>
                </div>

                <div className="space-y-4">
                  {[
                    { label: 'Subject', value: note.subject },
                    { label: 'Board', value: note.board },
                    { label: 'Class', value: note.class },
                    { label: 'Pages', value: numPages },
                    { label: 'Offline', value: note.downloadStatus === 'downloaded' ? 'Available' : 'Online Only' },
                  ].map((item, i) => (
                    <div key={i} className="flex flex-col gap-1">
                      <span className="text-[8px] font-black uppercase tracking-widest text-zinc-500">{item.label}</span>
                      <span className="text-[11px] font-bold">{item.value}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-8 space-y-3">
                  <button className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center gap-3 group hover:bg-white/10 transition-all">
                    <Download size={16} className="text-cyan-400" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Download Full PDF</span>
                  </button>
                  <button className="w-full py-4 bg-cyan-500 text-white rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-cyan-500/20 hover:scale-[1.02] active:scale-95 transition-all">
                    <Share2 size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Share Material</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating Controls for Mobile */}
      <footer className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 p-1 bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl sm:hidden z-[110]">
         <button onClick={handlePrevPage} className="p-3"><ChevronLeft size={20} /></button>
         <span className="px-4 text-[10px] font-black tabular-nums">{currentPage} / {numPages}</span>
         <button onClick={handleNextPage} className="p-3"><ChevronRight size={20} /></button>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(128, 128, 128, 0.2);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(128, 128, 128, 0.4);
        }
        canvas {
          filter: ${isDarkMode ? 'invert(0.9) hue-rotate(180deg)' : 'none'};
          transition: filter 0.3s ease;
        }
      `}</style>
    </motion.div>
  );
}
