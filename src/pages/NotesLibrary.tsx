import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, Bookmark, Download, History, BookOpen, Trash2, LayoutGrid, List as ListIcon, X, Sparkles, Book, Loader2, Plus, FileText } from 'lucide-react';
import { NoteMetadata, offlineStorage } from '../lib/offline/storage';
import { downloadNote } from '../lib/offline/downloader';
import { SAMPLE_NOTES, BOARDS, CLASSES, SUBJECTS } from '../constants/notesData';
import NoteCard from '../components/notes/NoteCard';
import ModernPDFViewer from '../components/notes/ModernPDFViewer';

export default function NotesLibrary() {
  const [notes, setNotes] = useState<NoteMetadata[]>([]);
  const [recentNotes, setRecentNotes] = useState<NoteMetadata[]>([]);
  const [favoriteNotes, setFavoriteNotes] = useState<NoteMetadata[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBoard, setSelectedBoard] = useState('CBSE');
  const [selectedClass, setSelectedClass] = useState('Class 10');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [isSyncingAll, setIsSyncingAll] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<Record<string, number>>({});
  
  // Storage Stats
  const [storageUsage, setStorageUsage] = useState('0 MB');
  const [isStorageModalOpen, setIsStorageModalOpen] = useState(false);

  useEffect(() => {
    loadNotes();
  }, []);

  // Reset subject filter when class changes to ensure valid options
  useEffect(() => {
    setSelectedSubject('All');
  }, [selectedClass]);

  const clearAllCache = async () => {
    const downloaded = notes.filter(n => n.downloadStatus === 'downloaded');
    for (const note of downloaded) {
      await offlineStorage.deleteNote(note.id);
    }
    loadNotes();
    setIsStorageModalOpen(false);
  };

  const loadNotes = async () => {
    const storedNotes = await offlineStorage.getAllNotes();
    const recent = await offlineStorage.getRecentNotes(10);
    const favorites = await offlineStorage.getFavoriteNotes();
    
    // Start with sample notes
    const merged = [...SAMPLE_NOTES];
    
    // Update sample notes with stored status AND add any extra stored notes
    storedNotes.forEach(stored => {
      const index = merged.findIndex(m => m.id === stored.id);
      if (index !== -1) {
        merged[index] = stored;
      } else {
        merged.push(stored);
      }
    });
    
    setNotes(merged);
    setRecentNotes(recent);
    setFavoriteNotes(favorites);
    updateStorageStats(storedNotes);
  };

  const updateStorageStats = (stored: NoteMetadata[]) => {
    const total = stored
      .filter(n => n.downloadStatus === 'downloaded')
      .reduce((acc, curr) => acc + (parseFloat(curr.fileSize || '0') || 0), 0);
    setStorageUsage(`${total.toFixed(1)} MB`);
  };

  const handleDownload = async (id: string) => {
    const note = notes.find(n => n.id === id);
    if (!note) return;
    
    // Use NoteMetadata interface for proper typing
    const currentNote: NoteMetadata = { ...note };
    
    setNotes(prev => prev.map(n => n.id === id ? { ...n, downloadStatus: 'downloading' } : n));
    setDownloadProgress(prev => ({ ...prev, [id]: 0 }));

    try {
      const success = await downloadNote(currentNote, (progress) => {
        setDownloadProgress(prev => ({ ...prev, [id]: progress }));
      });

      if (success) {
        await loadNotes();
      } else {
        setNotes(prev => prev.map(n => n.id === id ? { ...n, downloadStatus: 'not_downloaded' } : n));
      }
    } catch (err) {
      console.error('Download failed:', err);
      setNotes(prev => prev.map(n => n.id === id ? { ...n, downloadStatus: 'not_downloaded' } : n));
    } finally {
      setDownloadProgress(prev => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  const handleDownloadSubject = async () => {
    setIsSyncingAll(true);
    const subjectNotes = filteredNotes.filter(n => n.downloadStatus !== 'downloaded');
    for (const note of subjectNotes) {
      await handleDownload(note.id);
    }
    setIsSyncingAll(false);
  };

  const handleDelete = async (id: string) => {
    await offlineStorage.deleteNote(id);
    loadNotes();
  };

  const handleOpen = async (id: string) => {
    await offlineStorage.markAsOpened(id);
    setActiveNoteId(id);
  };

  const filteredNotes = notes.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         n.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBoard = n.board === selectedBoard;
    const matchesClass = n.class === selectedClass;
    const matchesSubject = selectedSubject === 'All' || n.subject === selectedSubject;
    return matchesSearch && matchesBoard && matchesClass && matchesSubject;
  });

  const [showAddModal, setShowAddModal] = useState(false);
  
  // Get dynamic subjects based on selections
  const currentSubjects = SUBJECTS[selectedBoard]?.[selectedClass] || [];
  
  const [newNote, setNewNote] = useState({
    title: '',
    subject: '',
    chapter: '',
    class: CLASSES[0],
    board: BOARDS[0],
    url: ''
  });

  // Update default subject when board/class change in modal
  useEffect(() => {
    const modalSubjects = SUBJECTS[newNote.board]?.[newNote.class] || [];
    if (modalSubjects.length > 0 && !modalSubjects.includes(newNote.subject)) {
      setNewNote(prev => ({ ...prev, subject: modalSubjects[0] }));
    }
  }, [newNote.board, newNote.class]);

  const [isAdding, setIsAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  const validateAndAddNote = async (url: string, fileBlob?: Blob) => {
    setIsAdding(true);
    setAddError(null);
    try {
      let blob = fileBlob;
      let finalUrl = url;

      if (!blob && url) {
        // Validate URL via proxy
        const response = await fetch(`/api/proxy-pdf?url=${encodeURIComponent(url)}`);
        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.details || err.error || "Invalid PDF URL");
        }
        blob = await response.blob();
      }

      if (!blob) throw new Error("No PDF data found");

      // Binary Signature Integrity Check
      if (blob.size < 2000) throw new Error("The file is too small to be a valid educational PDF.");

      const headerBuffer = await blob.slice(0, 2048).arrayBuffer();
      const headerBytes = new Uint8Array(headerBuffer);
      let isPDF = false;
      for (let i = 0; i < headerBytes.length - 5; i++) {
        if (headerBytes[i] === 0x25 && headerBytes[i+1] === 0x50 && headerBytes[i+2] === 0x44 && headerBytes[i+3] === 0x46 && headerBytes[i+4] === 0x2d) {
          isPDF = true;
          break;
        }
      }
      
      if (!isPDF) {
        throw new Error("This file is invalid or not a real PDF document.");
      }
      
      const id = Date.now().toString();
      const noteToAdd: NoteMetadata = {
        id,
        title: newNote.title || 'Untitled Note',
        subject: newNote.subject,
        chapter: newNote.chapter || '1',
        class: newNote.class,
        board: newNote.board,
        url: finalUrl || 'local_upload',
        fileSize: `${(blob.size / (1024 * 1024)).toFixed(1)} MB`,
        downloadStatus: 'downloaded'
      };

      await offlineStorage.saveNoteMetadata(noteToAdd);
      await offlineStorage.savePDFBlob(id, blob);
      
      await loadNotes();
      setShowAddModal(false);
      setNewNote({ title: '', subject: '', chapter: '', class: CLASSES[0], board: BOARDS[0], url: '' });
    } catch (err) {
      setAddError(err instanceof Error ? err.message : "Failed to add note");
    } finally {
      setIsAdding(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
       setAddError("Please upload a valid PDF file.");
       return;
    }
    await validateAndAddNote('', file);
  };

  return (
    <div className="min-h-screen bg-[#0b0d0e] text-[#ececf1] pb-32">
      {/* Add Note Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-lg bg-zinc-900 border border-white/10 rounded-3xl p-8 shadow-2xl"
            >
              <h2 className="text-2xl font-black italic mb-6">ADD STUDY MATERIAL</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-black uppercase text-zinc-500 mb-1 block">Note Title</label>
                  <input type="text" value={newNote.title} onChange={e => setNewNote({...newNote, title: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-cyan-500 outline-none transition-all" placeholder="e.g. Organic Chemistry Part 1" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase text-zinc-500 mb-1 block">Class</label>
                    <select value={newNote.class} onChange={e => setNewNote({...newNote, class: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none">
                      {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-zinc-500 mb-1 block">Subject</label>
                    <select value={newNote.subject} onChange={e => setNewNote({...newNote, subject: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none">
                      {(SUBJECTS[newNote.board]?.[newNote.class] || []).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase text-zinc-500 mb-1 block">PDF URL (Direct Link)</label>
                  <input type="url" value={newNote.url} onChange={e => setNewNote({...newNote, url: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-cyan-500 outline-none transition-all" placeholder="https://example.com/notes.pdf" />
                </div>

                <div className="relative py-4">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5" /></div>
                  <div className="relative flex justify-center text-[10px] font-black text-zinc-600 bg-zinc-900 px-4 uppercase tracking-[0.2em]">OR</div>
                </div>

                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/10 rounded-3xl hover:border-cyan-500/50 hover:bg-cyan-500/5 cursor-pointer transition-all group">
                   <div className="flex flex-col items-center justify-center pt-5 pb-6">
                     <FileText className="w-8 h-8 text-zinc-600 group-hover:text-cyan-500 mb-2 transition-colors" />
                     <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Upload PDF from device</p>
                   </div>
                   <input type="file" className="hidden" accept="application/pdf" onChange={handleFileUpload} />
                </label>

                {addError && <p className="text-red-400 text-[10px] font-bold uppercase tracking-wider bg-red-400/5 p-3 rounded-xl border border-red-400/10">{addError}</p>}

                <div className="flex gap-4 pt-4">
                  <button onClick={() => setShowAddModal(false)} className="flex-1 py-4 text-[10px] font-black uppercase tracking-widest border border-white/5 rounded-2xl hover:bg-white/5 transition-all">Cancel</button>
                  <button 
                    disabled={isAdding || (!newNote.url && !newNote.title)}
                    onClick={() => validateAndAddNote(newNote.url)}
                    className="flex-1 py-4 text-[10px] font-black uppercase tracking-widest bg-cyan-500 rounded-2xl shadow-xl shadow-cyan-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isAdding ? <Loader2 className="animate-spin" size={16} /> : <Plus size={16} />}
                    {isAdding ? 'VERIFYING...' : 'ADD NOTE'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Header Section */}
      <header className="relative pt-24 pb-16 px-8 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-cyan-500/10 to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col items-center text-center">
          <div className="flex items-center gap-4 mb-4">
            <button 
              onClick={() => setShowAddModal(true)}
              className="px-6 py-2.5 bg-white text-black rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-cyan-400 transition-all shadow-xl shadow-cyan-500/10 flex items-center gap-2"
            >
              <Plus size={14} /> Add Note
            </button>
          </div>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-4 py-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-full mb-6"
          >
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-500">Intelligent Offline Core v2.0</span>
          </motion.div>
          <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter mb-6 bg-gradient-to-b from-white to-white/20 bg-clip-text text-transparent leading-none">
            SYNCED<br />KNOWLEDGE
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-4 text-zinc-500 font-bold uppercase tracking-widest text-[10px]">
            <button 
              onClick={() => setIsStorageModalOpen(true)}
              className="flex items-center gap-2 hover:text-cyan-500 transition-colors"
            >
              <div className="w-2 h-2 rounded-full bg-emerald-500" /> {storageUsage} Cached
            </button>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span>{notes.length} Total Chapters</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span>Unlimited Offline Access</span>
          </div>
        </div>
      </header>

      {/* Storage Modal */}
      <AnimatePresence>
        {isStorageModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setIsStorageModalOpen(false)}
               className="absolute inset-0 bg-black/80 backdrop-blur-sm"
             />
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-[#0b0d0e] border border-white/10 rounded-[3rem] p-10 max-w-md w-full relative z-10 shadow-2xl"
             >
                <div className="flex items-center justify-between mb-8">
                   <h2 className="text-2xl font-black italic">STORAGE CORE</h2>
                   <button onClick={() => setIsStorageModalOpen(false)} className="text-zinc-500 hover:text-white"><X size={24} /></button>
                </div>
                
                <div className="space-y-6">
                   <div className="p-6 bg-white/5 rounded-2xl border border-white/5">
                      <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-2">Total Offline Usage</p>
                      <p className="text-4xl font-black italic text-cyan-500">{storageUsage}</p>
                   </div>

                   <p className="text-xs text-zinc-500 leading-relaxed font-bold">
                     All downloaded materials are stored locally in your browser's Cache API and IndexedDB. You can clear them anytime to free up space.
                   </p>

                   <div className="pt-4 flex flex-col gap-3">
                      <button 
                        onClick={clearAllCache}
                        className="w-full py-4 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/20 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-2"
                      >
                        <Trash2 size={16} /> Purge All Offline Notes
                      </button>
                      <button 
                        onClick={() => setIsStorageModalOpen(false)}
                        className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all"
                      >
                        Maybe Later
                      </button>
                   </div>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-8 space-y-24">
        
        {/* Recently Opened (Netflix style slider) */}
        {recentNotes.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black uppercase tracking-widest text-white/40 flex items-center gap-3">
                <History size={16} /> Jump Back In
              </h2>
            </div>
            <div className="flex gap-6 overflow-x-auto no-scrollbar pb-4 -mx-2 px-2">
              {recentNotes.map(note => (
                <div key={note.id} className="min-w-[300px] flex-shrink-0">
                  <NoteCard 
                    note={note} 
                    onDownload={handleDownload}
                    onDelete={handleDelete}
                    onOpen={handleOpen}
                    progress={downloadProgress[note.id]}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Global Controls & Filters */}
        <section className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-8 md:p-12 space-y-8">
          <div className="flex flex-col lg:flex-row gap-8 items-start lg:items-center">
            {/* Search */}
            <div className="relative flex-1 w-full lg:w-auto">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-600" size={24} />
              <input 
                type="text"
                placeholder="Search the archive..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#12121A] border border-white/5 rounded-2xl py-6 pl-16 pr-8 text-sm font-bold focus:outline-none focus:border-cyan-500/50 transition-all placeholder:text-zinc-700"
              />
            </div>
            
            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              <button 
                onClick={handleDownloadSubject}
                disabled={isSyncingAll || filteredNotes.every(n => n.downloadStatus === 'downloaded')}
                className="flex-1 lg:flex-none px-8 py-6 bg-cyan-500 text-black rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-cyan-400 transition-all shadow-xl shadow-cyan-500/20 disabled:opacity-50 flex items-center justify-center gap-3"
              >
                {isSyncingAll ? <Loader2 className="animate-spin" size={16} /> : <Download size={16} />}
                Sync Entire {selectedSubject} Pack
              </button>
              <div className="p-1.5 bg-white/5 border border-white/10 rounded-2xl flex items-center">
                <button 
                  onClick={() => setViewMode('grid')}
                  className={`p-4 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-white/10 text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}
                >
                  <LayoutGrid size={18} />
                </button>
                <button 
                  onClick={() => setViewMode('list')}
                  className={`p-4 rounded-xl transition-all ${viewMode === 'list' ? 'bg-white/10 text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}
                >
                  <ListIcon size={18} />
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-4">Education Board</label>
              <select 
                value={selectedBoard}
                onChange={(e) => setSelectedBoard(e.target.value)}
                className="w-full bg-white/5 border border-white/5 rounded-2xl px-6 py-5 text-[10px] font-black uppercase tracking-widest outline-none focus:border-cyan-500/50 appearance-none text-white cursor-pointer"
              >
                {BOARDS.map(b => <option key={b} value={b} className="bg-[#0b0d0e]">{b} Board</option>)}
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-4">Class Level</label>
              <select 
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full bg-white/5 border border-white/5 rounded-2xl px-6 py-5 text-[10px] font-black uppercase tracking-widest outline-none focus:border-cyan-500/50 appearance-none text-white cursor-pointer"
              >
                {CLASSES.map(c => <option key={c} value={c} className="bg-[#0b0d0e]">{c}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-4">Major Subject</label>
              <select 
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full bg-white/5 border border-white/5 rounded-2xl px-6 py-5 text-[10px] font-black uppercase tracking-widest outline-none focus:border-cyan-500/50 appearance-none text-white cursor-pointer"
              >
                <option value="All" className="bg-[#0b0d0e]">All Disciplines</option>
                {(SUBJECTS[selectedBoard]?.[selectedClass] || []).map(s => <option key={s} value={s} className="bg-[#0b0d0e]">{s}</option>)}
              </select>
            </div>
          </div>
        </section>

        {/* Content Section */}
        <section className="space-y-12">
          <div className="flex items-center gap-4">
             <div className="w-1.5 h-8 bg-cyan-500 rounded-full" />
             <h2 className="text-2xl font-black italic tracking-tight">{selectedSubject} Archives</h2>
             <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] ml-2">[{filteredNotes.length} Chapters Found]</span>
          </div>

          <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" : "space-y-6"}>
            {filteredNotes.map(note => (
              <NoteCard 
                key={note.id} 
                note={note} 
                onDownload={handleDownload}
                onDelete={handleDelete}
                onOpen={handleOpen}
                progress={downloadProgress[note.id]}
              />
            ))}
          </div>

          {filteredNotes.length === 0 && (
            <div className="py-24 text-center border-2 border-dashed border-white/5 rounded-[3rem] flex flex-col items-center gap-8">
              <div className="w-24 h-24 bg-white/[0.02] rounded-full flex items-center justify-center text-zinc-800">
                <BookOpen size={48} />
              </div>
              <div>
                <p className="text-xl font-black italic text-zinc-500 mb-2">No chapters found for this selection</p>
                <p className="text-[10px] font-bold text-zinc-700 uppercase tracking-widest">Try adjusting your subject or board filters</p>
              </div>
            </div>
          )}
        </section>

        {/* Sync Status Banner */}
        {isSyncingAll && (
           <motion.div 
             initial={{ y: 100 }}
             animate={{ y: 0 }}
             className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4"
           >
             <div className="bg-cyan-500 p-6 rounded-3xl shadow-2xl flex items-center gap-6">
                <div className="w-12 h-12 rounded-2xl bg-black/20 flex items-center justify-center">
                   <Loader2 className="animate-spin text-black" size={24} />
                </div>
                <div className="flex-1">
                   <p className="text-[10px] font-black uppercase tracking-widest text-black/60 mb-1">Global Synchronization</p>
                   <p className="text-sm font-black italic text-black">Acquiring educational assets for {selectedSubject}...</p>
                </div>
             </div>
           </motion.div>
        )}
      </div>

      <AnimatePresence>
        {activeNoteId && (
          <ModernPDFViewer 
            note={notes.find(n => n.id === activeNoteId)!} 
            onClose={() => {
              setActiveNoteId(null);
              loadNotes();
            }} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
