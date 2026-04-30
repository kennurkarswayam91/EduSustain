import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, ZoomIn, ZoomOut, Bookmark, ChevronLeft, Share2, Moon, Sun, Loader2, Maximize2, Minimize2 } from 'lucide-react';
import { NoteMetadata, offlineStorage } from '../../lib/offline/storage';
import { downloadNote } from '../../lib/offline/downloader';

// PDF Viewer imports
import { Worker, Viewer, SpecialZoomLevel } from '@react-pdf-viewer/core';
import { defaultLayoutPlugin } from '@react-pdf-viewer/default-layout';

// Import styles
import '@react-pdf-viewer/core/lib/styles/index.css';
import '@react-pdf-viewer/default-layout/lib/styles/index.css';

interface PDFViewerProps {
  note: NoteMetadata;
  onClose: () => void;
}

export default function PDFViewer({ note, onClose }: PDFViewerProps) {
  const [isFullscreen, setIsFullscreen] = useState(true);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isBookmarked, setIsBookmarked] = useState(note.isFavorite || false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const defaultLayoutPluginInstance = defaultLayoutPlugin();

  useEffect(() => {
    loadPdf();
    offlineStorage.markAsOpened(note.id);
  }, [note]);

  useEffect(() => {
    return () => {
      if (pdfUrl && pdfUrl.startsWith('blob:')) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);

  const loadPdf = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Check cache first
      const cache = await caches.open('offline-notes-cache');
      const cachedResponse = await cache.match(note.url);
      
      if (cachedResponse) {
        console.log('[PDFViewer] Loading from cache:', note.url);
        const blob = await cachedResponse.blob();
        
        // Verify cached blob
        const buffer = await blob.slice(0, 5).arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const isPDF = bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d;
        
        if (isPDF && blob.size > 100) {
          setPdfUrl(URL.createObjectURL(blob));
        } else {
          console.warn('[PDFViewer] Cache corrupted, fetching fresh copy');
          await (await caches.open('offline-notes-cache')).delete(note.url);
          throw new Error('CORRUPT_CACHE');
        }
      } else {
        throw new Error('NO_CACHE');
      }
    } catch (err) {
      if (err instanceof Error && (err.message === 'NO_CACHE' || err.message === 'CORRUPT_CACHE')) {
        await fetchFreshPdf();
      } else {
        console.error('Failed to load PDF:', err);
        setError(err instanceof Error ? err.message : 'Failed to display PDF document');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const fetchFreshPdf = async () => {
    setIsLoading(true);
    setError(null);
    try {
      console.log('[PDFViewer] Fetching via proxy:', note.url);
      const proxyUrl = `/api/proxy-pdf?url=${encodeURIComponent(note.url)}`;
      
      const response = await fetch(proxyUrl);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const statusText = errorData.details || errorData.error || `Server returned ${response.status}`;
        throw new Error(statusText);
      }
      
      const blob = await response.blob();
      if (blob.size < 100) {
        throw new Error('Downloaded PDF is empty or severely corrupted.');
      }
      
      // Verify signature locally (scan first 1kB)
      const scanBuffer = await blob.slice(0, 1024).arrayBuffer();
      const bytes = new Uint8Array(scanBuffer);
      let isPDF = false;
      for (let i = 0; i < bytes.length - 5; i++) {
        if (bytes[i] === 0x25 && bytes[i+1] === 0x50 && bytes[i+2] === 0x44 && bytes[i+3] === 0x46 && bytes[i+4] === 0x2d) {
          isPDF = true;
          break;
        }
      }

      if (!isPDF) {
        throw new Error('Access Restriction: The source website blocked this request or returned a non-PDF file. Try "Open in Browser" to view it directly.');
      }

      const newUrl = URL.createObjectURL(blob);
      setPdfUrl(newUrl);
      
      // Background cache update
      downloadNote(note).catch(console.error);
    } catch (fetchErr) {
      console.error('Proxy fetch failed:', fetchErr);
      setError(fetchErr instanceof Error ? fetchErr.message : 'Network error accessing PDF');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleBookmark = async () => {
    await offlineStorage.toggleFavorite(note.id);
    setIsBookmarked(!isBookmarked);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`fixed inset-0 z-[60] flex flex-col ${isDarkMode ? 'bg-[#0b0d0e]' : 'bg-[#f4f4f5]'}`}
    >
      <header className={`h-16 flex items-center justify-between px-6 border-b ${isDarkMode ? 'border-white/5 bg-[#0b0d0e]/80' : 'border-black/5 bg-white/80'} backdrop-blur-md z-10`}>
        <div className="flex items-center gap-4">
          <button 
            onClick={onClose}
            className={`p-2 rounded-lg transition-colors ${isDarkMode ? 'hover:bg-white/5 text-zinc-400 hover:text-white' : 'hover:bg-black/5 text-zinc-600 hover:text-black'}`}
          >
            <ChevronLeft size={24} />
          </button>
          <div className="flex flex-col">
            <h2 className={`text-sm font-black italic tracking-tight ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>{note.title}</h2>
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{note.subject} • {note.chapter}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`p-3 rounded-xl transition-all ${isDarkMode ? 'bg-white/5 text-zinc-400' : 'bg-black/5 text-zinc-600'}`}
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          
          <button 
            onClick={toggleBookmark}
            className={`p-3 rounded-xl transition-all ${isBookmarked ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30' : 'bg-white/5 border border-white/10 text-zinc-400'}`}
          >
            <Bookmark size={18} fill={isBookmarked ? 'currentColor' : 'none'} />
          </button>

          <button 
             onClick={onClose}
             className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl transition-all hover:bg-red-500 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>
      </header>

      <main className={`flex-1 relative overflow-hidden ${isDarkMode ? 'bg-[#12121A]' : 'bg-[#e2e2e7]'}`}>
        {error ? (
          <div className="w-full h-full flex items-center justify-center p-8">
            <div className="max-w-md w-full bg-red-500/10 border border-red-500/20 rounded-[2.5rem] p-10 text-center space-y-6">
              <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto text-red-500">
                <X size={40} />
              </div>
              <div>
                <h3 className="text-xl font-black italic text-white mb-2">ACCESS FAILED</h3>
                <p className="text-xs font-bold text-red-500 uppercase tracking-widest leading-relaxed">
                  {error}
                </p>
              </div>
              <div className="space-y-4">
                <button 
                  onClick={fetchFreshPdf}
                  className="w-full py-4 bg-red-500 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-red-600 transition-all shadow-xl shadow-red-500/20"
                >
                  Reload from Source
                </button>
                <div className="relative">
                  <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t border-white/10" />
                  <span className={`relative px-4 text-[8px] font-black uppercase tracking-[0.2em] ${isDarkMode ? 'bg-[#0b0d0e] text-white/30' : 'bg-[#f4f4f5] text-black/30'}`}>OR</span>
                </div>
                <button 
                  onClick={() => window.open(note.url, '_blank')}
                  className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-2 ${isDarkMode ? 'bg-white/5 text-white hover:bg-white/10' : 'bg-black/5 text-black hover:bg-black/10'}`}
                >
                  <Share2 size={14} />
                  Open in Browser
                </button>
              </div>
            </div>
          </div>
        ) : pdfUrl ? (
          <div className={`h-full w-full ${isDarkMode ? 'dark-pdf-theme' : ''}`}>
             <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
                <div className="h-full w-full">
                  <Viewer
                    fileUrl={pdfUrl}
                    plugins={[defaultLayoutPluginInstance]}
                    theme={isDarkMode ? 'dark' : 'light'}
                    defaultScale={SpecialZoomLevel.PageFit}
                    renderLoader={() => (
                      <div className="flex flex-col items-center justify-center h-full gap-4 text-zinc-500">
                        <Loader2 className="w-8 h-8 animate-spin" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Rendering Notes...</span>
                      </div>
                    )}
                    characterMap={{
                      isPacked: true,
                      url: 'https://unpkg.com/pdfjs-dist@3.11.174/cmaps/',
                    } as any}
                  />
                </div>
             </Worker>
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
             <div className="flex flex-col items-center gap-4 text-zinc-600">
               <Loader2 className="w-12 h-12 text-cyan-500 animate-spin" />
               <p className="text-[10px] font-black uppercase tracking-widest">Initialising PDF Engine...</p>
             </div>
          </div>
        )}
      </main>

      <style>{`
        .dark-pdf-theme {
          background-color: #12121A;
        }
        .rpv-core__viewer {
          background-color: transparent !important;
        }
        .rpv-default-layout__container {
          border: none !important;
        }
      `}</style>
    </motion.div>
  );
}
