import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, Menu, Sparkles, AlertCircle, Maximize2, Minimize2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { chatWithAI } from "../services/geminiService";
import { useLanguage } from "../contexts/LanguageContext";
import AssistantSidebar from "../components/doubt-solver/AssistantSidebar";
import AnswerViewer from "../components/doubt-solver/AnswerViewer";
import { TextToSpeechHandler } from "../lib/TextToSpeechHandler";

interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
  timestamp: Date;
  data?: any;
}

export default function DoubtSolver() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "ai",
      text: "Greetings, Student. I am your AI Master Tutor. How can I assist you in your learning mission today? You can use the Voice Assistant on the left or type your query in the sidebar.",
      timestamp: new Date(),
    }
  ]);
  
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isAutoReadEnabled, setIsAutoReadEnabled] = useState(true);

  const ttsRef = useRef<TextToSpeechHandler | null>(null);

  useEffect(() => {
    ttsRef.current = new TextToSpeechHandler();
    return () => ttsRef.current?.stop();
  }, []);

  useEffect(() => {
    if (ttsRef.current) {
      ttsRef.current.setLanguage(getLanguageCode(language));
    }
  }, [language]);

  const getLanguageCode = (lang: string) => {
    switch (lang) {
      case 'hi': return 'hi-IN';
      case 'kn': return 'kn-IN';
      case 'mr': return 'mr-IN';
      default: return 'en-US';
    }
  };

  const handleReadAloud = (text: string) => {
    ttsRef.current?.speak(text);
  };

  const handleSend = async (overrideInput?: string) => {
    const textToSend = overrideInput?.trim() || input.trim();
    console.log("DoubtSolver: Attempting to send query:", textToSend);
    
    if (!textToSend || isTyping) {
      console.warn("DoubtSolver: Send blocked. Text empty or typing in progress.");
      return;
    }

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      text: textToSend,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput(""); 
    setIsTyping(true);

    try {
      console.log("DoubtSolver: Requesting AI with language:", language);
      const response = await chatWithAI(textToSend, language);
      console.log("DoubtSolver: Received AI response.");
      
      const explanation = typeof response === 'string' ? response : response.explanation;
      
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "ai",
        text: explanation,
        timestamp: new Date(),
        data: typeof response === 'string' ? null : response
      };
      
      setMessages(prev => [...prev, aiMsg]);

      // Auto-read if enabled
      if (isAutoReadEnabled) {
        console.log("DoubtSolver: Auto-reading response...");
        handleReadAloud(explanation);
      }
    } catch (error) {
      console.error("DoubtSolver: AI Error:", error);
    } finally {
      setIsTyping(false);
    }
  };

  const lastAIResponse = [...messages].reverse().find(m => m.role === 'ai')?.text;

  return (
    <div className="flex h-screen bg-[#0b0d0e] text-[#ececf1] overflow-hidden font-sans">
      {/* Sidebar - Assistant Controls */}
      <AssistantSidebar 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        language={getLanguageCode(language)}
        onTranscript={(t) => setInput(t)}
        onAutoSubmit={() => handleSend()}
        lastAIResponse={lastAIResponse}
        onQuickAction={(action) => handleSend(action)}
        input={input}
        setInput={setInput}
        onSend={() => handleSend()}
        isTyping={isTyping}
        isAutoRead={isAutoReadEnabled}
        onToggleAutoRead={() => setIsAutoReadEnabled(!isAutoReadEnabled)}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative h-full">
        {/* Top Navigation / Header */}
        <header className="h-20 flex items-center justify-between px-8 border-b border-white/5 bg-[#0b0d0e]/80 backdrop-blur-md sticky top-0 z-40">
          <div className="flex items-center gap-6">
            {!isSidebarOpen && (
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-3 bg-white/5 hover:bg-cyan-500/10 border border-white/10 rounded-2xl text-zinc-400 hover:text-cyan-400 transition-all"
              >
                <Menu size={20} />
              </button>
            )}
            <Link to="/dashboard" className="p-2 hover:bg-white/5 rounded-lg transition-colors text-zinc-400 hover:text-white flex items-center gap-2 group">
              <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
              <span className="text-[10px] font-black uppercase tracking-widest hidden md:inline">Exit Workspace</span>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
               <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_#10b981]"></div>
               <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500/80">Tutor Verified</span>
            </div>
            <button 
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-zinc-400 hover:text-white transition-all flex items-center gap-2"
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              <span className="text-[10px] font-black uppercase tracking-widest hidden md:inline">
                {isFullscreen ? 'Normal View' : 'Focus Reading'}
              </span>
            </button>
          </div>
        </header>

        {/* Answer Viewer Component */}
        <div className={`flex-1 flex flex-col overflow-hidden transition-all duration-500 ${isFullscreen ? 'max-w-7xl mx-auto w-full' : ''}`}>
          <AnswerViewer 
            messages={messages}
            isTyping={isTyping}
            onReadAloud={handleReadAloud}
          />
        </div>

        {/* Footer Info */}
        <footer className="p-4 bg-[#0b0d0e] border-t border-white/5 flex items-center justify-between z-10">
           <div className="flex items-center gap-3 text-[10px] font-black text-zinc-600 uppercase tracking-widest">
              <AlertCircle size={14} className="text-yellow-500" />
              <span>Synthesized AI Knowledge • Verify with Textbooks</span>
           </div>
           <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                 <Sparkles size={12} className="text-cyan-500" />
                 <span>Multilingual Engine Active</span>
              </div>
           </div>
        </footer>
      </main>
    </div>
  );
}
