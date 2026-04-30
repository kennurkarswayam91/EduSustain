import { useState, useEffect } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileText, Video, HelpCircle, Share2, Bookmark, PlayCircle, 
  X, Sparkles, Loader2, ChevronLeft, CheckCircle2, AlertCircle,
  Download, ListChecks, Info, BookOpen, Layers, Youtube, Wand2,
  Image, Eye
} from "lucide-react";
import Markdown from "react-markdown";
import { generateCartoonExplanation, generateChapterNotes } from "../services/geminiService";
import { curriculumService } from "../services/curriculumService";
import { searchVideos, YouTubeVideo } from "../services/youtubeService";
import { Chapter, Question } from "../types";
import { useLanguage } from "../contexts/LanguageContext";
import { offlineStorage, NoteMetadata } from "../lib/offline/storage";
import NoteCard from "../components/notes/NoteCard";
import ModernPDFViewer from "../components/notes/ModernPDFViewer";
import { downloadNote, isNoteDownloaded } from "../lib/offline/downloader";

export default function ContentDetail() {
  const { id } = useParams();
  const location = useLocation();
  const { t, language } = useLanguage();

  const getLanguageName = (code: string) => {
    const names: Record<string, string> = { en: 'English', hi: 'Hindi', kn: 'Kannada', mr: 'Marathi' };
    return names[code] || 'English';
  };
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [activeTab, setActiveTab] = useState<"learning" | "videos" | "quiz" | "pdf" | "exam">("learning");
  const [showCartoon, setShowCartoon] = useState(false);
  const [cartoonContent, setCartoonContent] = useState("");
  const [isLoadingCartoon, setIsLoadingCartoon] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [isLoadingVideos, setIsLoadingVideos] = useState(false);
  const [isEnriching, setIsEnriching] = useState(false);

  // Quiz State
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [isOfflineReady, setIsOfflineReady] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    if (chapter) {
      isNoteDownloaded(chapter.id).then(setIsOfflineReady);
    }
  }, [chapter]);

  const handleOfflineSync = async () => {
    if (!chapter || !chapter.fileUrl) return;
    setIsSyncing(true);
    
    const noteMeta: NoteMetadata = {
      id: chapter.id,
      title: chapter.title,
      subject: chapter.subject || 'General',
      chapter: 'Core Content',
      class: chapter.grade || 'General',
      board: chapter.board || 'Universal',
      fileSize: 'Auto',
      url: chapter.fileUrl,
      downloadStatus: 'not_downloaded'
    };

    const success = await downloadNote(noteMeta);
    if (success) {
      setIsOfflineReady(true);
    }
    setIsSyncing(false);
  };

  useEffect(() => {
    if (activeTab === "videos" && chapter && videos.length === 0) {
      const fetchChapterVideos = async () => {
        setIsLoadingVideos(true);
        const query = chapter.youtubeSearchKeywords || `${chapter.board} Grade ${chapter.grade} ${chapter.subject} ${chapter.title} educational`;
        const results = await searchVideos(query);
        setVideos(results);
        setIsLoadingVideos(false);
      };
      fetchChapterVideos();
    }
  }, [activeTab, chapter, videos.length]);

  useEffect(() => {
    // Check if chapter was passed dynamically
    if (location.state?.dynamicChapter) {
      const dyn = location.state.dynamicChapter;
      setChapter(dyn);
      if (dyn.isNote || dyn.board === "ICSE" || dyn.board === "State Board") {
        setActiveTab("pdf");
      }
      setIsLoading(false);
      return;
    }

    if (id) {
      curriculumService.getChapterById(id).then(res => {
        if (res) {
          setChapter(res);
          // Default to PDF for non-CBSE if URL exists
          if (res.fileUrl && (res.board === "ICSE" || res.board === "State Board")) {
            setActiveTab("pdf");
          }
        }
        setIsLoading(false);
      });
    }
  }, [id, location.state]);

  const isPlaceholder = !chapter?.explanation || 
                        chapter?.explanation?.includes("This chapter covers key aspects") || 
                        chapter?.explanation?.includes("Exploring foundational and experimental themes") ||
                        (chapter?.explanation?.length || 0) < 200;

  useEffect(() => {
    // Auto-enrich if placeholder content and not a simple Note
    if (chapter && isPlaceholder && !isEnriching && !chapter.isNote) {
      handleEnrichContent();
    }
  }, [chapter, isPlaceholder]);

  const handleUnderstandClick = async () => {
    if (!chapter) return;
    setShowCartoon(true);
    setIsLoadingCartoon(true);
    try {
      const explanation = await generateCartoonExplanation(chapter.title);
      setCartoonContent(explanation);
    } catch (error) {
      setCartoonContent("Sorry, I couldn't generate a cartoon explanation right now.");
    } finally {
      setIsLoadingCartoon(false);
    }
  };

  const handleAnswerSelect = (option: string) => {
    if (isAnswered) return;
    setSelectedAnswer(option);
    setIsAnswered(true);
    if (option === chapter?.quiz?.questions[currentQuestionIdx].correctAnswer) {
      setScore(prev => prev + 1);
    }
  };

  const nextQuestion = () => {
    if (!chapter?.quiz) return;
    if (currentQuestionIdx < chapter.quiz.questions.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      setQuizFinished(true);
    }
  };

  const handleDownloadPDF = () => {
    if (!chapter) return;
    if (chapter.fileUrl) {
      window.open(chapter.fileUrl, '_blank');
    } else {
      window.print();
    }
  };

  const handleDownloadQuestions = () => {
    if (!chapter || !chapter.importantQuestions) return;
    
    const content = `
      ${chapter.title} - Exam Questions
      Board: ${chapter.board} | Grade: ${chapter.grade} | Subject: ${chapter.subject}
      --------------------------------------------------
      
      ${chapter.importantQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n\n')}
      
      --------------------------------------------------
      Generated by EduSustain
    `;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${chapter.title.replace(/\s+/g, '_')}_Questions.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleEnrichContent = async () => {
    if (!chapter) return;
    setIsEnriching(true);
    setIsGeneratingQuiz(true);
    try {
      const enriched = await generateChapterNotes(chapter, getLanguageName(language));
      
      // Robustly handle quiz questions structure
      let questions = [];
      if (enriched.quiz) {
        if (Array.isArray(enriched.quiz)) {
          questions = enriched.quiz;
        } else if (enriched.quiz.questions && Array.isArray(enriched.quiz.questions)) {
          questions = enriched.quiz.questions;
        }
      }

      setChapter({
        ...chapter,
        explanation: enriched.explanation || chapter.explanation,
        summary: enriched.summary || chapter.summary,
        images: enriched.images || chapter.images,
        importantQuestions: enriched.importantQuestions.length > 0 ? enriched.importantQuestions : chapter.importantQuestions,
        quiz: questions.length > 0 ? { 
          quizId: `ai-${chapter.id}`, 
          title: `${chapter.title} - AI Mastery Quiz`, 
          questions: questions 
        } : chapter.quiz
      });
    } catch (error) {
      console.error("Failed to enrich:", error);
      alert("Failed to generate content. Please try again later.");
    } finally {
      setIsEnriching(false);
      setIsGeneratingQuiz(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="animate-spin text-vibrant-purple" size={48} />
        <p className="text-xl font-black text-vibrant-dark uppercase tracking-widest">Loading Chapter...</p>
      </div>
    );
  }

  if (!chapter) {
    return (
      <div className="text-center py-20">
        <h1 className="text-4xl font-black text-vibrant-dark mb-4">Chapter not found!</h1>
        <Link to="/dashboard" className="brutal-btn-primary inline-block">Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-4">
          <Link to="/dashboard" className="flex items-center gap-2 text-xs font-black text-vibrant-dark/40 hover:text-vibrant-dark transition-colors uppercase tracking-widest group">
            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Catalog
          </Link>
          <div className="flex items-center gap-3">
             <div className="bg-vibrant-yellow border-2 border-vibrant-dark px-4 py-1 rounded-full text-xs font-black uppercase shadow-[2px_2px_0px_0px_#1A1A1A]">
                Grade {chapter.grade}
             </div>
             <div className="bg-vibrant-teal border-2 border-vibrant-dark px-4 py-1 rounded-full text-xs font-black uppercase text-vibrant-dark shadow-[2px_2px_0px_0px_#1A1A1A]">
                {chapter.board} • {chapter.subject}
             </div>
          </div>
          <h1 className="text-5xl font-black text-vibrant-dark tracking-tighter italic underline decoration-vibrant-red decoration-4 transition-all">{chapter.title}</h1>
        </div>
        <div className="flex gap-4">
          {chapter.fileUrl && (
            <button 
              onClick={handleDownloadPDF}
              className="bg-vibrant-yellow text-vibrant-dark border-4 border-vibrant-dark px-6 py-3 rounded-2xl font-black shadow-brutal flex items-center gap-2 hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all"
            >
              <Download size={20} /> {t('common.download')} PDF
            </button>
          )}
          <button 
            onClick={handleOfflineSync}
            disabled={isSyncing || isOfflineReady}
            className={`w-12 h-12 border-2 border-vibrant-dark rounded-xl flex items-center justify-center shadow-brutal transition-all ${
              isOfflineReady ? 'bg-emerald-500 text-white' : 'bg-white hover:bg-vibrant-yellow'
            } ${isSyncing ? 'animate-pulse' : ''}`}
            title={isOfflineReady ? "Available Offline" : "Sync for Offline Study"}
          >
            {isSyncing ? <Loader2 className="animate-spin" size={24} /> : isOfflineReady ? <CheckCircle2 size={24} /> : <Download size={24} />}
          </button>
          <button className="w-12 h-12 bg-white border-2 border-vibrant-dark rounded-xl flex items-center justify-center shadow-brutal hover:bg-vibrant-yellow transition-colors"><Bookmark size={24} /></button>
          <button className="w-12 h-12 bg-white border-2 border-vibrant-dark rounded-xl flex items-center justify-center shadow-brutal hover:bg-vibrant-teal transition-colors"><Share2 size={24} /></button>
        </div>
      </header>

      {/* Navigation Tabs */}
      {!chapter.isNote && (
        <nav className="flex flex-wrap gap-4 border-b-4 border-vibrant-dark pb-6">
          {[
            { id: "pdf", label: t('content.pdf_viewer'), icon: FileText },
            { id: "learning", label: t('content.learning_center'), icon: BookOpen },
            { id: "exam", label: t('content.exam_prep'), icon: ListChecks },
            { id: "videos", label: t('content.videos'), icon: Video },
            { id: "quiz", label: t('content.quiz'), icon: HelpCircle },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-8 py-3 rounded-2xl font-black text-sm uppercase tracking-widest border-4 transition-all flex items-center gap-2 ${
                activeTab === tab.id 
                  ? 'bg-vibrant-dark border-vibrant-dark text-white shadow-brutal translate-x-[-2px] translate-y-[-2px]' 
                  : 'bg-white border-vibrant-dark text-vibrant-dark hover:bg-vibrant-bg'
              }`}
            >
              <tab.icon size={18} /> {tab.label}
            </button>
          ))}
        </nav>
      )}

      <main>
        <AnimatePresence mode="wait">
          {activeTab === "learning" && !chapter.isNote && (
            <motion.div
              key="learning"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`grid grid-cols-1 ${chapter.isNote ? "" : "lg:grid-cols-3"} gap-10`}
            >
              {/* Main Explanation */}
              <div className={`${chapter.isNote ? "col-span-1" : "lg:col-span-2"} space-y-8`}>
                {chapter.summary && (
                  <section className="p-10 bg-vibrant-bg border-4 border-vibrant-dark border-dashed rounded-[3rem] shadow-brutal transition-transform hover:scale-[1.01]">
                    <h3 className="text-3xl font-black text-vibrant-dark mb-6 italic flex items-center gap-3">
                      <Sparkles className="text-vibrant-purple" /> Quick Chapter Summary
                    </h3>
                    <div className="text-xl font-bold text-vibrant-dark/80 leading-relaxed markdown-content bg-white/40 p-8 rounded-2xl border-2 border-vibrant-dark/10">
                       <Markdown>{chapter.summary}</Markdown>
                    </div>
                  </section>
                )}

                <section className="bg-white border-4 border-vibrant-dark rounded-[3rem] p-10 shadow-brutal-lg relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                    <BookOpen size={200} />
                  </div>
                  <div className="prose prose-xl prose-vibrant max-w-none relative z-10">
                    <div className="flex items-center gap-4 mb-10">
                      <div className="w-12 h-12 bg-vibrant-purple border-2 border-vibrant-dark rounded-xl flex items-center justify-center text-white shadow-brutal">
                        <FileText size={24} />
                      </div>
                      <h2 className="text-3xl font-black text-vibrant-dark">Comprehensive Study Notes</h2>
                    </div>
                    {isEnriching ? (
                      <div className="flex flex-col items-center justify-center py-20 animate-pulse">
                        <Loader2 className="text-vibrant-purple animate-spin mb-4" size={48} />
                        <p className="font-black text-vibrant-dark uppercase tracking-widest">AI is crafting your study package...</p>
                        <p className="text-xs font-bold text-vibrant-dark/40 mt-2">Generating notes, summary, and 20+ exam questions</p>
                      </div>
                    ) : (
                      <div className="space-y-12 text-lg font-bold text-vibrant-dark/80 leading-relaxed markdown-content">
                        <Markdown>{chapter.explanation}</Markdown>
                        
                        {chapter.images && chapter.images.length > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-12">
                            {chapter.images.slice(0, 2).map((img, i) => (
                              <div key={i} className="space-y-3">
                                <div className="aspect-video bg-vibrant-bg border-4 border-vibrant-dark rounded-[2rem] overflow-hidden shadow-brutal-teal">
                                  <img src={img} alt="Diagram" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                </div>
                                <p className="text-center text-xs font-black uppercase text-vibrant-dark/40 italic">Visual Aid: Concept Illustration</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {!isEnriching && !chapter.isNote && (
                    <div className="mt-12 p-8 bg-vibrant-bg border-4 border-vibrant-dark rounded-[2rem] border-dashed">
                      <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                         <div className="flex-1 space-y-2">
                           <h4 className="text-xl font-black text-vibrant-dark">Need more depth?</h4>
                           <p className="text-sm font-bold text-vibrant-dark/60 italic">Our AI can rewrite these notes to be even more detailed or focus on specific exam boards.</p>
                         </div>
                         <button 
                          onClick={handleEnrichContent}
                          className="brutal-btn bg-vibrant-yellow px-10 py-4 flex items-center gap-3"
                        >
                          <Wand2 size={20} /> Regenerate with AI
                        </button>
                      </div>
                    </div>
                  )}
                  
                  <div className="mt-12 flex flex-col md:flex-row gap-6">
                    {!chapter.isNote && (
                      <button 
                        onClick={handleUnderstandClick}
                        className="flex-1 brutal-btn bg-vibrant-red border-4 text-white flex items-center justify-center gap-3 py-6 shadow-brutal hover:bg-red-600 group"
                      >
                        <Sparkles size={24} className="group-hover:animate-spin" /> I didn't understand! (Story Mode)
                      </button>
                    )}
                    <button 
                      onClick={handleDownloadPDF}
                      className="flex-1 brutal-btn bg-vibrant-teal border-4 text-white flex items-center justify-center gap-3 py-6 shadow-brutal hover:bg-teal-600"
                    >
                      <Download size={24} /> Download PDF Notes
                    </button>
                  </div>
                </section>
              </div>

              {/* Sidebar Quick Access */}
              {!chapter.isNote && (
                <div className="space-y-8">
                  {chapter.images && chapter.images.length > 0 && (
                    <div className="bg-white border-4 border-vibrant-dark rounded-[2.5rem] p-8 shadow-brutal-teal">
                      <h3 className="text-xl font-black text-vibrant-dark mb-6 uppercase tracking-widest flex items-center gap-2">
                         <Image size={20} className="text-vibrant-teal" /> Visual Gallery
                      </h3>
                      <div className="space-y-6">
                        {chapter.images.map((img, i) => (
                          <div key={i} className="group relative">
                            <div className="aspect-video bg-vibrant-bg border-2 border-vibrant-dark rounded-xl overflow-hidden shadow-[4px_4px_0px_0px_#1A1A1A]">
                              <img 
                                src={img} 
                                alt={`Visual Aid ${i+1}`} 
                                className="w-full h-full object-cover transition-transform group-hover:scale-110" 
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
                               <button 
                                 onClick={() => window.open(img, '_blank')}
                                 className="bg-white p-2 rounded-full border-2 border-vibrant-dark shadow-brutal"
                               >
                                 <Eye size={20} />
                               </button>
                            </div>
                          </div>
                        ))}
                      </div>
                      <p className="text-[10px] font-bold text-vibrant-dark/40 mt-4 italic">Related diagrams and visual aids for better understanding.</p>
                    </div>
                  )}

                  {chapter.formulas && chapter.formulas.length > 0 && (
                    <div className="bg-vibrant-yellow border-4 border-vibrant-dark rounded-[2.5rem] p-8 shadow-brutal">
                      <h3 className="text-xl font-black text-vibrant-dark mb-6 uppercase tracking-widest flex items-center gap-2">
                         <Layers size={20} /> Key Formulas
                      </h3>
                      <div className="space-y-4">
                        {chapter.formulas.map((f, i) => (
                          <div key={i} className="bg-white/50 border-2 border-vibrant-dark rounded-xl p-4 font-black text-sm shadow-[2px_2px_0px_0px_#1A1A1A]">
                            {f}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {chapter.importantQuestions && (
                    <div className="bg-white border-4 border-vibrant-dark rounded-[2.5rem] p-8 shadow-brutal-purple">
                      <h3 className="text-xl font-black text-vibrant-dark mb-4 uppercase tracking-widest flex items-center gap-2">
                         <ListChecks size={20} className="text-vibrant-purple" /> Exam Questions
                      </h3>
                      <div className="space-y-4 mb-6">
                        {chapter.importantQuestions.map((q, i) => (
                          <div key={i} className="flex gap-4 group">
                             <span className="text-vibrant-purple font-black">0{i+1}</span>
                             <p className="text-sm font-bold text-vibrant-dark/70 group-hover:text-vibrant-dark transition-colors">{q}</p>
                          </div>
                        ))}
                      </div>
                      <button 
                        onClick={handleDownloadQuestions}
                        className="w-full py-3 bg-vibrant-bg border-2 border-vibrant-dark rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-vibrant-purple hover:text-white transition-all shadow-[2px_2px_0px_0px_#1A1A1A]"
                      >
                        Download Questions (TXT)
                      </button>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "exam" && (
            <motion.div
              key="exam"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-10"
            >
              <div className="bg-white border-4 border-vibrant-dark rounded-[3rem] p-10 shadow-brutal-lg">
                <div className="flex items-center justify-between mb-8 pb-4 border-b-4 border-vibrant-dark">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-vibrant-teal border-2 border-vibrant-dark rounded-xl flex items-center justify-center text-white">
                      <ListChecks size={24} />
                    </div>
                    <h2 className="text-3xl font-black text-vibrant-dark">Exam Preparation Questions</h2>
                  </div>
                  <button 
                    onClick={handleDownloadQuestions}
                    className="hidden md:flex items-center gap-2 px-6 py-2 bg-vibrant-yellow border-2 border-vibrant-dark rounded-xl text-xs font-black shadow-brutal hover:bg-yellow-400"
                  >
                    <Download size={16} /> Download Question Bank
                  </button>
                </div>

                {isEnriching ? (
                  <div className="flex flex-col items-center justify-center py-20 animate-pulse">
                    <Loader2 className="animate-spin text-vibrant-teal mb-4" size={48} />
                    <p className="font-black text-vibrant-dark uppercase tracking-widest">Generating Question Bank...</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {chapter.importantQuestions && chapter.importantQuestions.length > 0 ? (
                      chapter.importantQuestions.map((q, i) => (
                        <div key={i} className="p-6 bg-vibrant-bg border-2 border-vibrant-dark rounded-2xl shadow-brutal group hover:-rotate-1 transition-transform">
                          <div className="flex gap-4">
                            <span className="w-10 h-10 shrink-0 bg-vibrant-dark border-2 border-vibrant-dark rounded-lg flex items-center justify-center font-black text-white text-sm">
                              {i + 1}
                            </span>
                            <div className="space-y-4">
                              <p className="text-lg font-black text-vibrant-dark italic leading-tight group-hover:text-vibrant-purple transition-colors">{q.includes(':') ? q.split(':')[0] : q}</p>
                              {q.includes(':') && (
                                <div className="p-4 bg-white/50 border-2 border-vibrant-dark border-dashed rounded-xl font-bold text-sm text-vibrant-dark/60">
                                  <span className="text-vibrant-teal uppercase tracking-widest text-[10px] block mb-1">Key Insight</span>
                                  {q.split(':')[1]}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-full py-20 text-center space-y-6">
                        <AlertCircle size={64} className="mx-auto text-vibrant-dark/20" />
                        <h3 className="text-2xl font-black text-vibrant-dark">No Questions Yet</h3>
                        <p className="font-bold text-vibrant-dark/40 max-w-md mx-auto">Click "Enhance with AI" in the Learning Center to generate a bank of 20+ exam questions.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === "pdf" && (
            <motion.div
              key="pdf"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-800 border-4 border-vibrant-dark rounded-[3rem] p-4 md:p-10 shadow-brutal-lg max-w-6xl mx-auto h-[90vh] flex flex-col"
            >
              <div className="flex justify-between items-center mb-6 no-print">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-vibrant-teal rounded-lg flex items-center justify-center text-white border-2 border-vibrant-dark">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-white">{chapter.title}</h2>
                    <p className="text-[10px] font-bold text-zinc-400">PDF Reader • {chapter.subject} • Grade {chapter.grade}</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <button 
                    onClick={handleDownloadPDF}
                    className="bg-vibrant-yellow border-2 border-vibrant-dark px-4 py-2 rounded-xl font-black text-xs shadow-brutal flex items-center gap-2 hover:translate-x-[-2px]"
                  >
                    <Download size={16} /> DOWNLOAD
                  </button>
                  <button 
                    onClick={() => window.print()}
                    className="bg-white border-2 border-vibrant-dark px-4 py-2 rounded-xl font-black text-xs shadow-brutal flex items-center gap-2 hover:translate-x-[-2px]"
                  >
                    <Share2 size={16} /> PRINT
                  </button>
                </div>
              </div>

              <div className="flex-1 bg-white border-4 border-vibrant-dark rounded-2xl overflow-hidden shadow-[12px_12px_0px_0px_rgba(0,0,0,0.2)] relative flex flex-col">
                {chapter.fileUrl ? (
                  <>
                    <div className="flex-1 min-h-0">
                      <ModernPDFViewer 
                        note={{
                          id: chapter.id,
                          title: chapter.title,
                          subject: chapter.subject || 'General',
                          chapter: 'Core Content',
                          class: chapter.grade || 'General',
                          board: chapter.board || 'Universal',
                          url: chapter.fileUrl,
                          downloadStatus: isOfflineReady ? 'downloaded' : 'not_downloaded'
                        }} 
                        onClose={() => setActiveTab("learning")} 
                      />
                    </div>
                    <div className="absolute bottom-4 right-4 no-print z-[111]">
                      <a 
                        href={chapter.fileUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="bg-vibrant-dark text-white px-4 py-2 rounded-xl text-[10px] font-black shadow-brutal flex items-center gap-2 hover:bg-zinc-800 transition-colors"
                      >
                        <Eye size={12} /> View Original Source
                      </a>
                    </div>
                  </>
                ) : (
                  <div className="bg-white min-h-full p-12 overflow-y-auto">
                    <div className="flex justify-between items-center border-b-2 border-vibrant-dark pb-6 mb-8 uppercase tracking-widest text-[10px] font-black text-zinc-400">
                      <span>Curriculum ID: {chapter.id}</span>
                      <span>EduSustain Official Resource</span>
                    </div>
                    <h2 className="text-4xl font-black text-vibrant-dark mb-4 text-center">{chapter.title}</h2>
                    <h3 className="text-xl font-bold text-center text-vibrant-dark/40 mb-12">Official Notes & Study Material</h3>
                    
                    <div className="space-y-10">
                      <div className="space-y-4">
                          <h4 className="text-lg font-black underline decoration-vibrant-yellow decoration-4">Introduction</h4>
                          <p className="text-sm font-bold leading-loose text-justify">{chapter.explanation.split('\n')[0]}</p>
                      </div>
                      <div className="space-y-4">
                          <h4 className="text-lg font-black underline decoration-vibrant-purple decoration-4">Comprehensive Guide</h4>
                          <div className="p-8 bg-vibrant-bg border-4 border-vibrant-dark rounded-[2rem] font-bold text-lg leading-relaxed shadow-brutal">
                            <Markdown>{chapter.explanation}</Markdown>
                          </div>
                      </div>
                      {chapter.formulas && chapter.formulas.length > 0 && (
                        <div className="space-y-4">
                            <h4 className="text-lg font-black underline decoration-vibrant-teal decoration-4">Key Reference Points</h4>
                            <div className="grid grid-cols-2 gap-4">
                              {chapter.formulas.map((f, i) => (
                                <div key={i} className="p-4 border-2 border-vibrant-dark rounded-lg text-center font-black text-sm bg-white/50">{f}</div>
                              ))}
                            </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === "videos" && (
            <motion.div
              key="videos"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full"
            >
              {isLoadingVideos ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white border-4 border-vibrant-dark rounded-[3rem] shadow-brutal-lg">
                  <Loader2 className="animate-spin text-vibrant-red mb-4" size={48} />
                  <p className="font-black text-vibrant-dark uppercase tracking-widest">Searching Video Gallery...</p>
                </div>
              ) : videos.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  {videos.map((vid, idx) => (
                    <div key={vid.id} className="space-y-4 group">
                      <a 
                        href={`https://www.youtube.com/watch?v=${vid.id}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="block"
                      >
                        <div className="aspect-video bg-vibrant-dark border-4 border-vibrant-dark rounded-[2rem] overflow-hidden shadow-brutal-lg relative group-hover:translate-x-[-2px] group-hover:translate-y-[-2px] transition-all">
                          <img src={vid.thumbnail} alt={vid.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-16 h-16 bg-white border-4 border-vibrant-dark rounded-full flex items-center justify-center shadow-brutal group-hover:scale-110 transition-transform">
                              <PlayCircle size={32} className="text-vibrant-red fill-current" />
                            </div>
                          </div>
                        </div>
                        <div className="mt-4 px-2">
                           <div className="flex items-center gap-2 mb-1">
                              <Youtube className="text-vibrant-red" size={16} />
                              <span className="text-[10px] font-black uppercase text-vibrant-dark/40 tracking-widest">{vid.channelTitle}</span>
                           </div>
                           <h3 className="text-xl font-black text-vibrant-dark italic line-clamp-2 leading-tight group-hover:text-vibrant-red transition-colors">
                             {vid.title}
                           </h3>
                        </div>
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-20 bg-vibrant-bg border-4 border-dashed border-vibrant-dark rounded-[4rem]">
                  <AlertCircle size={64} className="text-vibrant-dark/20 mb-4" />
                  <h3 className="text-2xl font-black text-vibrant-dark mb-2">No Videos Found</h3>
                  <p className="font-bold text-vibrant-dark/60 mb-8">We couldn't find any specific videos for this topic yet.</p>
                  <button 
                    onClick={async () => {
                      setIsLoadingVideos(true);
                      const query = chapter.youtubeSearchKeywords || `${chapter.board} Grade ${chapter.grade} ${chapter.subject} ${chapter.title} educational`;
                      const results = await searchVideos(query);
                      setVideos(results);
                      setIsLoadingVideos(false);
                    }}
                    className="brutal-btn-primary"
                  >
                    Retry Search
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "quiz" && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-3xl mx-auto"
            >
              {chapter.quiz && chapter.quiz.questions && chapter.quiz.questions.length > 0 ? (
                !quizFinished ? (
                  <div className="bg-white border-4 border-vibrant-dark rounded-[3rem] p-10 shadow-brutal-lg">
                    <div className="flex items-center justify-between mb-10 pb-6 border-b-4 border-vibrant-dark border-dashed">
                      <div>
                        <p className="text-xs font-black text-vibrant-purple uppercase tracking-widest mb-1">Question {currentQuestionIdx + 1} of {chapter.quiz.questions.length}</p>
                        <h2 className="text-2xl font-black text-vibrant-dark italic">{chapter.quiz.title}</h2>
                      </div>
                      <div className="w-16 h-16 bg-vibrant-yellow border-4 border-vibrant-dark rounded-2xl flex items-center justify-center font-black text-2xl shadow-brutal -rotate-3">
                        {score}
                      </div>
                    </div>

                    <div className="space-y-8">
                      <h3 className="text-2xl font-black text-vibrant-dark leading-tight">
                        {chapter.quiz.questions[currentQuestionIdx].question}
                      </h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {chapter.quiz.questions[currentQuestionIdx].options.map((option) => {
                          const isCorrect = option === chapter.quiz!.questions[currentQuestionIdx].correctAnswer;
                          const isSelected = selectedAnswer === option;
                          
                          let btnClass = "bg-white border-4 border-vibrant-dark text-vibrant-dark hover:bg-vibrant-bg";
                          if (isAnswered) {
                            if (isCorrect) btnClass = "bg-vibrant-green border-vibrant-dark text-white";
                            else if (isSelected) btnClass = "bg-vibrant-red border-vibrant-dark text-white";
                          }

                          return (
                            <button
                              key={option}
                              onClick={() => handleAnswerSelect(option)}
                              disabled={isAnswered}
                              className={`p-6 rounded-2xl font-black text-left transition-all ${btnClass} ${!isAnswered ? 'hover:translate-x-[2px] hover:translate-y-[2px] shadow-brutal' : ''}`}
                            >
                              <div className="flex items-center gap-4">
                                 <div className={`w-8 h-8 rounded-lg border-2 border-vibrant-dark flex items-center justify-center font-black ${isAnswered && isCorrect ? 'bg-white text-vibrant-green' : 'bg-vibrant-bg text-vibrant-dark'}`}>
                                   {isAnswered && isCorrect ? "✓" : isAnswered && isSelected ? "✗" : ""}
                                 </div>
                                 {option}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {isAnswered && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="p-8 bg-vibrant-bg border-4 border-vibrant-dark rounded-2xl mt-6 relative overflow-hidden"
                        >
                           <div className="absolute top-0 left-0 w-2 h-full bg-vibrant-purple" />
                           <h4 className="text-sm font-black text-vibrant-purple uppercase tracking-widest mb-2 flex items-center gap-2">
                             <Sparkles size={16} /> AI Explanation
                           </h4>
                           <p className="text-lg font-bold text-vibrant-dark">
                             {chapter.quiz.questions[currentQuestionIdx].explanation || "That's correct! You've mastered this concept."}
                           </p>
                           <button 
                             onClick={nextQuestion}
                             className="mt-8 brutal-btn-dark w-full"
                           >
                             {currentQuestionIdx < chapter.quiz.questions.length - 1 ? "Next Question" : "Finish Quiz"}
                           </button>
                        </motion.div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-20 bg-vibrant-purple border-4 border-vibrant-dark rounded-[4rem] text-white shadow-brutal-lg">
                     <div className="text-9xl mb-8">🏆</div>
                     <h2 className="text-5xl font-black italic mb-4">Quiz Finished!</h2>
                     <p className="text-2xl font-bold opacity-80 mb-10">You scored {score} out of {chapter.quiz.questions.length} points.</p>
                     <div className="flex flex-col md:flex-row gap-6 justify-center">
                        <button 
                          onClick={() => {
                            setQuizFinished(false);
                            setCurrentQuestionIdx(0);
                            setScore(0);
                            setSelectedAnswer(null);
                            setIsAnswered(false);
                          }}
                          className="px-10 py-5 bg-vibrant-yellow border-4 border-vibrant-dark text-vibrant-dark rounded-2xl font-black text-xl shadow-brutal hover:translate-x-[-2px] transition-transform"
                        >
                          Try Again
                        </button>
                        <button 
                          onClick={() => setActiveTab("learning")}
                          className="px-10 py-5 bg-white border-4 border-vibrant-dark text-vibrant-dark rounded-2xl font-black text-xl shadow-brutal hover:translate-x-[-2px] transition-transform"
                        >
                          Back to Notes
                        </button>
                     </div>
                  </div>
                )
              ) : (
                <div className="flex flex-col items-center justify-center p-20 bg-white border-4 border-vibrant-dark rounded-[3rem] shadow-brutal-lg text-center gap-6">
                   <div className="w-20 h-20 bg-vibrant-yellow border-4 border-vibrant-dark rounded-2xl flex items-center justify-center shadow-brutal rotate-3">
                      <Sparkles size={40} />
                   </div>
                   <div className="space-y-2">
                     <h2 className="text-3xl font-black text-vibrant-dark">Drafting your Quiz...</h2>
                     <p className="font-bold text-vibrant-dark/60 max-w-sm mx-auto">We're using AI to generate high-quality practice questions for this chapter. This usually taking 5-10 seconds.</p>
                   </div>
                   <button 
                     disabled={isGeneratingQuiz}
                     onClick={handleEnrichContent}
                     className="brutal-btn-primary flex items-center gap-2 group"
                   >
                     {isGeneratingQuiz ? <Loader2 className="animate-spin" /> : <Wand2 size={20} className="group-hover:rotate-12 transition-transform" />}
                     {isGeneratingQuiz ? "Generating questions..." : "Generate Practice Quiz now"}
                   </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Cartoon Modal (Existing) */}
      <AnimatePresence>
        {showCartoon && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCartoon(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative w-full max-w-2xl bg-white border-4 border-vibrant-dark rounded-[2.5rem] shadow-brutal-lg overflow-hidden">
              <div className="p-10 space-y-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-vibrant-red border-2 border-vibrant-dark rounded-xl flex items-center justify-center text-white shadow-brutal transform rotate-3"><Sparkles size={24} /></div>
                    <h3 className="text-3xl font-black text-vibrant-dark tracking-tight">Cartoon Lab</h3>
                  </div>
                  <button onClick={() => setShowCartoon(false)} className="p-2 hover:bg-vibrant-red hover:text-white border-2 border-transparent hover:border-vibrant-dark rounded-full transition-all text-vibrant-dark"><X size={28} /></button>
                </div>
                <div className="min-h-[350px] flex flex-col items-center justify-center text-center">
                  {isLoadingCartoon ? (
                    <div className="space-y-6">
                      <div className="w-20 h-20 bg-vibrant-yellow border-4 border-vibrant-dark rounded-full flex items-center justify-center mx-auto animate-bounce"><Sparkles size={40} className="text-vibrant-dark" /></div>
                      <p className="text-xl font-black text-vibrant-dark uppercase tracking-widest animate-pulse">Generating your story...</p>
                    </div>
                  ) : (
                    <div className="prose prose-xl prose-vibrant text-left w-full h-[55vh] overflow-y-auto pr-6 custom-scrollbar space-y-6">
                        <div className="bg-vibrant-bg border-4 border-vibrant-dark p-8 rounded-[2rem] shadow-brutal">
                          {cartoonContent.split('\n').map((line, i) => (
                             <p key={i} className="mb-6 last:mb-0 font-bold leading-relaxed text-vibrant-dark">{line}</p>
                          ))}
                        </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
