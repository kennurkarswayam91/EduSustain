import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GraduationCap, Book, Search, ChevronRight, BookOpen, Layers, Plus, Filter, FileText, Loader2, Sparkles } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { curriculumService } from "../services/curriculumService";
import { noteService } from "../services/noteService";
import { Chapter, Board, Grade, Note } from "../types";
import { COMPLETE_CURRICULUM } from "../data/curriculum";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import NoteCard from "../components/NoteCard";
import UploadForm from "../components/UploadForm";

type Tab = 'chapters' | 'notes';

export default function Catalog() {
  const { user, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<Tab>('chapters');
  const [selectedBoard, setSelectedBoard] = useState<Board | "">("");
  const [selectedGrade, setSelectedGrade] = useState<Grade | "">("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showUploadForm, setShowUploadForm] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");

  const boards: Board[] = ["CBSE", "ICSE", "State Board"];
  const grades: Grade[] = ["6", "7", "8", "9", "10", "11", "12"];
  
  // Dynamic subjects based on curriculum
  const [availableSubjects, setAvailableSubjects] = useState<string[]>([]);

  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';

  useEffect(() => {
    const updateAvailableSubjects = () => {
      if (selectedBoard && selectedGrade) {
        const boardData = COMPLETE_CURRICULUM.find(b => b.boardId === selectedBoard);
        const gradeData = boardData?.grades.find(g => g.grade === selectedGrade);
        if (gradeData) {
          const subs = gradeData.subjects.map(s => s.subjectName);
          setAvailableSubjects(subs);
          // Don't auto-select to allow "All Subjects" view
        } else {
          setAvailableSubjects([]);
          setSelectedSubject("");
        }
      } else {
        setAvailableSubjects([
          "Mathematics", "Science", "Physics", "Chemistry", "Biology", 
          "English", "Social Science", "History", "Geography"
        ]);
      }
    };
    updateAvailableSubjects();
  }, [selectedBoard, selectedGrade, selectedSubject]);

  useEffect(() => {
    const fetchData = async () => {
      if (authLoading) {
        console.log('Skipping fetch: Auth still loading');
        return;
      }
      
      setIsLoading(true);
      try {
        console.log('Catalog Fetching Data:', { activeTab, selectedBoard, selectedGrade, selectedSubject });
        
        if (activeTab === 'chapters') {
          if (selectedBoard && selectedGrade && selectedSubject) {
            const res = await curriculumService.getChapters(selectedBoard as Board, selectedGrade as Grade, selectedSubject);
            setChapters(res || []);
          } else {
            console.log('Clearing chapters: Missing required filters');
            setChapters([]);
          }
        } else {
          // Fetching Notes
          const res = await noteService.getNotes({
            class: (selectedGrade as Grade) || undefined,
            board: (selectedBoard as Board) || undefined,
            subject: selectedSubject || undefined
          });
          console.log('Fetched Notes count:', res?.length);
          setNotes(res || []);
        }
      } catch (err) {
        console.error('Fetch error in Catalog:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [selectedBoard, selectedGrade, selectedSubject, activeTab, authLoading]);

  const clearFilters = () => {
    setSelectedBoard("");
    setSelectedGrade("");
    setSelectedSubject("");
    setSearchQuery("");
  };

  const filteredChapters = chapters.filter(ch => 
    ch.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ch.summary?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredNotes = notes.filter(n =>
    n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDeleteNote = async (note: Note) => {
    if (window.confirm("Are you sure you want to delete these notes?")) {
      try {
        await noteService.deleteNote(note);
        setNotes(notes.filter(n => n.id !== note.id));
      } catch (err) {
        alert("Failed to delete note");
      }
    }
  };

  return (
    <div className="space-y-12 pb-20">
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="flex items-center gap-4">
           <div className="w-16 h-16 bg-vibrant-purple border-4 border-vibrant-dark rounded-2xl flex items-center justify-center shadow-brutal rotate-3">
              <GraduationCap className="text-white" size={32} />
           </div>
           <div>
              <h1 className="text-5xl font-black text-vibrant-dark tracking-tight">{t('catalog.title')}</h1>
              <p className="text-lg font-bold text-vibrant-dark/50">{t('catalog.subtitle')}</p>
           </div>
        </div>
        <div className="relative group flex-1 max-w-md">
          <input 
            type="text" 
            placeholder={activeTab === 'chapters' ? t('catalog.search_chapters') : t('catalog.search_notes')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border-4 border-vibrant-dark rounded-2xl py-4 px-12 font-black shadow-brutal focus:outline-none placeholder:text-gray-400 transition-all"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-vibrant-dark stroke-[3px]" size={20} />
        </div>
        <Link 
          to="/exam-prep"
          className="px-6 py-4 bg-vibrant-yellow border-4 border-vibrant-dark lg:rounded-2xl rounded-xl font-black shadow-brutal flex items-center gap-3 hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[10px_10px_0px_0px_#1A1A1A] transition-all"
        >
          <Sparkles className="text-vibrant-purple fill-vibrant-purple" size={24} />
          <span className="hidden sm:inline">ADAPTIVE PRACTICE</span>
          <span className="sm:hidden">EXAM PREP</span>
        </Link>
      </header>

      {/* Tab Switcher */}
      <div className="flex bg-white border-4 border-vibrant-dark rounded-2xl p-2 w-fit shadow-brutal mx-auto lg:mx-0">
        <button
          onClick={() => setActiveTab('chapters')}
          className={`flex items-center gap-2 px-8 py-3 rounded-xl font-black transition-all ${
            activeTab === 'chapters' 
              ? 'bg-vibrant-dark text-white shadow-[4px_4px_0px_0px_#4D3BB2]' 
              : 'text-vibrant-dark/40 hover:text-vibrant-dark'
          }`}
        >
          <BookOpen size={20} /> {t('common.chapters')}
        </button>
        <button
          onClick={() => setActiveTab('notes')}
          className={`flex items-center gap-2 px-8 py-3 rounded-xl font-black transition-all ${
            activeTab === 'notes' 
              ? 'bg-vibrant-dark text-white shadow-[4px_4px_0px_0px_#4D3BB2]' 
              : 'text-vibrant-dark/40 hover:text-vibrant-dark'
          }`}
        >
          <FileText size={20} /> {t('common.notes')}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-80 space-y-8">
          {/* Board Selection */}
          <div className="bg-white border-4 border-vibrant-dark rounded-2xl p-6 shadow-brutal-purple">
            <div className="flex items-center gap-3 mb-4">
              <Book className="text-emerald-500" size={20} />
              <h3 className="text-xs font-black uppercase tracking-widest text-vibrant-dark/60">{t('common.board')}</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {boards.map(board => (
                <button 
                  key={board}
                  onClick={() => setSelectedBoard(selectedBoard === board ? "" : board)}
                  className={`px-4 py-2 rounded-xl transition-all cursor-pointer text-xs font-black border-2 ${
                    selectedBoard === board
                      ? 'bg-vibrant-dark border-vibrant-dark text-white shadow-[2px_2px_0px_0px_#1A1A1A]'
                      : 'bg-gray-50 border-vibrant-dark text-vibrant-dark hover:bg-vibrant-bg'
                  }`}
                >
                  {board}
                </button>
              ))}
            </div>
          </div>

          {/* Grade Selection */}
          <div className="bg-white border-4 border-vibrant-dark rounded-2xl p-6 shadow-brutal-purple">
            <div className="flex items-center gap-3 mb-4">
              <Layers className="text-blue-500" size={20} />
              <h3 className="text-xs font-black uppercase tracking-widest text-vibrant-dark/60">{t('common.class')}</h3>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {grades.map(grade => (
                <button 
                  key={grade}
                  onClick={() => setSelectedGrade(selectedGrade === grade ? "" : grade)}
                  className={`py-2 rounded-xl transition-all cursor-pointer text-xs font-black border-2 ${
                    selectedGrade === grade
                      ? 'bg-vibrant-dark border-vibrant-dark text-white shadow-[2px_2px_0px_0px_#1A1A1A]'
                      : 'bg-gray-50 border-vibrant-dark text-vibrant-dark hover:bg-vibrant-bg'
                  }`}
                >
                  {grade}
                </button>
              ))}
            </div>
          </div>

          {/* Subject Selection */}
          <div className="bg-white border-4 border-vibrant-dark rounded-2xl p-6 shadow-brutal-purple">
            <div className="flex items-center gap-3 mb-4">
              <BookOpen className="text-purple-500" size={20} />
              <h3 className="text-xs font-black uppercase tracking-widest text-vibrant-dark/60">{t('common.subject')}</h3>
            </div>
            <div className="flex flex-col gap-2">
              {availableSubjects.length > 0 && (
                <button 
                  onClick={() => setSelectedSubject("")}
                  className={`w-full text-left px-4 py-3 rounded-xl transition-all cursor-pointer text-sm font-black border-2 ${
                    selectedSubject === ""
                      ? 'bg-vibrant-dark border-vibrant-dark text-white shadow-[3px_3px_0px_0px_#1A1A1A]'
                      : 'bg-gray-50 border-vibrant-dark text-vibrant-dark hover:bg-vibrant-bg'
                  }`}
                >
                  {t('common.all_subjects')}
                </button>
              )}
              {availableSubjects.map(subject => (
                <button 
                  key={subject}
                  onClick={() => setSelectedSubject(selectedSubject === subject ? "" : subject)}
                  className={`w-full text-left px-4 py-3 rounded-xl transition-all cursor-pointer text-sm font-black border-2 ${
                    selectedSubject === subject
                      ? 'bg-vibrant-dark border-vibrant-dark text-white shadow-[3px_3px_0px_0px_#1A1A1A]'
                      : 'bg-gray-50 border-vibrant-dark text-vibrant-dark hover:bg-vibrant-bg'
                  }`}
                >
                  {subject}
                </button>
              ))}
              {availableSubjects.length === 0 && selectedBoard && selectedGrade && (
                <p className="text-[10px] font-bold text-vibrant-dark/40 uppercase text-center py-4">No subjects found</p>
              )}
            </div>
          </div>
        </aside>

        {/* Main Results */}
        <main className="flex-1">
          <AnimatePresence mode="wait">
            {activeTab === 'chapters' ? (
              // Chapters View
              filteredChapters.length > 0 ? (
                <motion.div
                  key="chapters-results"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-10"
                >
                  <div className="flex items-center justify-between border-b-4 border-vibrant-dark pb-4">
                    <h2 className="text-3xl font-black italic">{selectedSubject || 'All'} Chapters</h2>
                    <div className="bg-vibrant-yellow border-2 border-vibrant-dark px-4 py-2 rounded-xl text-xs font-black shadow-[3px_3px_0px_0px_#1A1A1A]">
                      {selectedBoard || 'All Boards'} • Grade {selectedGrade || 'All'}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {filteredChapters.map((chapter, idx) => (
                      <motion.div
                        key={chapter.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.1 }}
                        className="p-8 bg-white border-4 border-vibrant-dark rounded-[2.5rem] shadow-brutal hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[10px_10px_0px_0px_#1A1A1A] transition-all group flex flex-col justify-between"
                      >
                         <div>
                            <div className="w-12 h-12 bg-vibrant-bg border-2 border-vibrant-dark rounded-xl flex items-center justify-center mb-6 shadow-[3px_3px_0px_0px_#1A1A1A] group-hover:bg-vibrant-yellow transition-colors">
                               <BookOpen size={24} />
                            </div>
                            <h3 className="text-2xl font-black text-vibrant-dark leading-tight mb-2">{chapter.title}</h3>
                            <p className="text-sm font-bold text-vibrant-dark/40 mb-6">{chapter.summary?.slice(0, 100)}...</p>
                         </div>
                         
                         <div className="flex items-center justify-between pt-6 border-t-2 border-vibrant-dark border-dashed">
                            <div className="flex gap-2">
                               <div className="w-8 h-8 rounded-full bg-vibrant-teal border border-vibrant-dark flex items-center justify-center text-[10px] font-black text-white">V</div>
                               <div className="w-8 h-8 rounded-full bg-vibrant-red border border-vibrant-dark flex items-center justify-center text-[10px] font-black text-white">Q</div>
                               <div className="w-8 h-8 rounded-full bg-vibrant-purple border border-vibrant-dark flex items-center justify-center text-[10px] font-black text-white">N</div>
                            </div>
                            <Link 
                              to={`/content/${chapter.id}`}
                              className="px-6 py-2 bg-vibrant-dark text-white rounded-xl text-xs font-black shadow-[4px_4px_0px_0px_#4D3BB2] flex items-center gap-2 hover:translate-x-[2px] transition-transform"
                            >
                              Explore <ChevronRight size={16} />
                            </Link>
                         </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              ) : (
                renderEmptyState('chapters')
              )
            ) : (
              // Notes View
              <motion.div
                key="notes-results"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-10"
              >
                <div className="flex items-center justify-between border-b-4 border-vibrant-dark pb-4">
                  <h2 className="text-3xl font-black italic">Study Notes</h2>
                  {isTeacher && (
                    <button
                      onClick={() => setShowUploadForm(true)}
                      className="bg-vibrant-green text-white border-4 border-vibrant-dark px-6 py-2 rounded-2xl text-sm font-black shadow-brutal flex items-center gap-2 hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_#1A1A1A] transition-all"
                    >
                      <Plus size={20} /> Upload Notes
                    </button>
                  )}
                </div>

                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-20 gap-4">
                    <Loader2 className="animate-spin text-vibrant-purple" size={48} />
                    <p className="font-black italic text-vibrant-dark animate-pulse">Gathering Knowledge...</p>
                  </div>
                ) : filteredNotes.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {filteredNotes.map((note) => (
                      <NoteCard key={note.id} note={note} onDelete={handleDeleteNote} />
                    ))}
                  </div>
                ) : (
                  renderEmptyState('notes')
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Upload Modal */}
      <AnimatePresence>
        {showUploadForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-vibrant-dark/60 backdrop-blur-sm overflow-y-auto">
            <UploadForm 
              onSuccess={() => {
                setShowUploadForm(false);
                // Refresh notes
                noteService.getNotes().then(setNotes);
              }}
              onCancel={() => setShowUploadForm(false)}
            />
          </div>
        )}
      </AnimatePresence>
    </div>
  );

  function renderEmptyState(type: Tab) {
    return (
      <motion.div 
        key="empty"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-10 text-center p-24 border-4 border-vibrant-dark border-dashed rounded-[3rem] bg-white/50"
      >
         {isLoading ? (
           <div className="space-y-6">
             <div className="w-20 h-20 bg-vibrant-yellow border-4 border-vibrant-dark rounded-full flex items-center justify-center mx-auto animate-bounce animate-duration-1000">
               <BookOpen size={40} className="text-vibrant-dark" />
             </div>
             <h2 className="text-3xl font-black text-vibrant-dark uppercase tracking-widest animate-pulse italic">Scanning Library...</h2>
           </div>
         ) : type === 'chapters' ? (
           <div className="space-y-10">
            <div className="text-8xl mb-8">📚</div>
            <div className="space-y-4">
              <h2 className="text-4xl font-black text-vibrant-dark italic">{t('catalog.no_chapters')}</h2>
              <p className="text-xl font-bold text-vibrant-dark/40 max-w-lg mx-auto leading-relaxed">
                We have the base curriculum for {selectedSubject || 'this subject'}. 
                Select details to see results or let AI draft material for you!
              </p>
            </div>
           </div>
         ) : (
           <div className="space-y-10">
            <div className="text-8xl mb-8">📝</div>
            <div className="space-y-4">
              <h2 className="text-4xl font-black text-vibrant-dark italic">{t('catalog.no_notes')}</h2>
              <p className="text-xl font-bold text-vibrant-dark/40 max-w-lg mx-auto leading-relaxed">
                {selectedBoard || selectedGrade || selectedSubject 
                  ? `We don't have notes matching your filters yet. Click "Import Sample Library" below to populate your collection with ICSE, CBSE, and State Board materials!` 
                  : "Be the first to upload quality study notes for this section or import our global sample library!"
                }
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={clearFilters}
                className="bg-white text-vibrant-dark border-4 border-vibrant-dark px-10 py-4 rounded-2xl text-lg font-black shadow-brutal flex items-center gap-3 hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[10px_10px_0px_0px_#1A1A1A] transition-all"
              >
                <Filter size={24} /> {t('common.clear_filters')}
              </button>
              {isTeacher && (
                <button
                  onClick={() => setShowUploadForm(true)}
                  className="bg-vibrant-purple text-white border-4 border-vibrant-dark px-10 py-4 rounded-2xl text-lg font-black shadow-brutal flex items-center gap-3 hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[10px_10px_0px_0px_#1A1A1A] transition-all"
                >
                  <Plus size={24} /> {t('catalog.upload_notes')}
                </button>
              )}
              <button
                disabled={isLoading}
                onClick={async () => {
                  try {
                    setIsLoading(true);
                    await noteService.seedNotes();
                    const updated = await noteService.getNotes();
                    setNotes(updated || []);
                    alert("Sample library imported successfully! Try searching for ICSE or State Board notes now.");
                  } catch (err) {
                    console.error("Seed error:", err);
                    alert("Failed to import library. Please check your connection.");
                  } finally {
                    setIsLoading(false);
                  }
                }}
                className={`bg-vibrant-yellow text-vibrant-dark border-4 border-vibrant-dark px-10 py-4 rounded-2xl text-lg font-black shadow-brutal flex items-center gap-3 hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[10px_10px_0px_0px_#1A1A1A] transition-all ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isLoading ? <Loader2 className="animate-spin" size={24} /> : <Layers size={24} />} 
                {isLoading ? t('catalog.importing') : t('catalog.import_library')}
              </button>
            </div>
           </div>
         )}
      </motion.div>
    );
  }
}

