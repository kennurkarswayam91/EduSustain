import { motion } from 'motion/react';
import { Search, History, BookOpen, Sparkles, X, ChevronRight, MessageSquare, Book } from 'lucide-react';
import VoiceAssistant from '../voice/VoiceAssistant';

interface AssistantSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  language: string;
  onTranscript: (t: string) => void;
  lastAIResponse?: string;
  onQuickAction: (action: string) => void;
  input: string;
  setInput: (t: string) => void;
  onSend: () => void;
  onAutoSubmit: () => void;
  isTyping: boolean;
  isAutoRead: boolean;
  onToggleAutoRead: () => void;
}

const chapters = [
  "Linear Equations",
  "Triangles & Geometry",
  "Periodic Classification",
  "Nationalism in Europe",
  "Life Processes in Humans"
];

const quickActions = [
  "Solve this math problem",
  "Summarize this concept",
  "Give me an example",
  "Check my logic"
];

export default function AssistantSidebar({
  isOpen,
  onClose,
  language,
  onTranscript,
  onAutoSubmit,
  lastAIResponse,
  onQuickAction,
  input,
  setInput,
  onSend,
  isTyping,
  isAutoRead,
  onToggleAutoRead
}: AssistantSidebarProps) {
  return (
    <aside className={`fixed lg:relative z-50 h-full bg-[#0b0d0e] border-r border-white/5 transition-all duration-500 ease-out ${
      isOpen ? 'w-80 md:w-96 translate-x-0' : 'w-0 -translate-x-full lg:w-96 lg:translate-x-0'
    }`}>
      <div className="h-full flex flex-col w-80 md:w-96">
        {/* Sidebar Header */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Sparkles size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-sm font-black italic tracking-tight">AI ASSISTANT</h2>
              <p className="text-[10px] font-bold text-cyan-500 uppercase tracking-widest">Workspace Online</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden p-2 hover:bg-white/5 rounded-lg text-zinc-500">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          {/* Voice Engine Section */}
          <section className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">Voice & Audio Engine</label>
              <button 
                onClick={onToggleAutoRead}
                className={`flex items-center gap-2 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${
                  isAutoRead ? 'bg-cyan-500 text-black' : 'bg-white/5 text-zinc-500'
                }`}
              >
                Auto-Read {isAutoRead ? 'ON' : 'OFF'}
              </button>
            </div>
            <VoiceAssistant 
              language={language}
              onTranscript={onTranscript}
              onAutoSubmit={onAutoSubmit}
              lastResponse={lastAIResponse}
            />
          </section>

          {/* Search Section */}
          <section className="space-y-4">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600 px-1">Concept Search</label>
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-cyan-400 transition-colors" size={18} />
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    onSend();
                  }
                }}
                placeholder="Ask your doubt..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold placeholder:text-zinc-700 focus:outline-none focus:border-cyan-500/50 transition-all resize-none min-h-[60px]"
              />
            </div>
            <button 
              onClick={onSend}
              disabled={!input.trim() || isTyping}
              className="w-full py-4 bg-cyan-500 text-[#0b0d0e] rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-cyan-400 transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50 disabled:shadow-none"
            >
              Consult Tutor
            </button>
          </section>

          {/* Quick Actions */}
          <section className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">Quick Actions</label>
              <Sparkles size={12} className="text-cyan-500" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {quickActions.map((action, i) => (
                <button
                  key={i}
                  onClick={() => onQuickAction(action)}
                  className="p-3 bg-white/5 border border-white/10 rounded-xl text-[10px] font-bold text-zinc-400 hover:bg-cyan-500/10 hover:border-cyan-500/30 hover:text-cyan-400 transition-all text-left flex flex-col gap-2"
                >
                  <Sparkles size={12} />
                  <span>{action}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Chapter Navigation */}
          <section className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">Syllabus Navigator</label>
              <Book size={14} className="text-zinc-500" />
            </div>
            <div className="space-y-2">
              {chapters.map((chapter, i) => (
                <button
                  key={i}
                  onClick={() => onQuickAction(`Explain the chapter: ${chapter}`)}
                  className="w-full p-4 bg-white/[0.02] border border-white/5 rounded-2xl text-left hover:bg-white/5 transition-all group flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-500 group-hover:bg-cyan-500 group-hover:text-black transition-colors">
                      <BookOpen size={14} />
                    </div>
                    <span className="text-xs font-bold text-zinc-400 group-hover:text-zinc-100 transition-colors truncate">{chapter}</span>
                  </div>
                  <ChevronRight size={14} className="text-zinc-700 group-hover:text-cyan-400" />
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar Footer */}
        <div className="p-6 border-t border-white/5 bg-black/20">
          <div className="flex items-center gap-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest leading-relaxed">
            <History size={14} />
            <span>Mission History Enabled</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
