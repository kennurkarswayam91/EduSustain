import { motion, AnimatePresence } from 'motion/react';
import { User, Bot, Copy, Maximize2, Volume2, Share2, Check } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import VisualLearningContent from '../VisualLearningContent';

interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
  timestamp: Date;
  data?: any;
}

interface AnswerViewerProps {
  messages: Message[];
  isTyping: boolean;
  onReadAloud: (text: string) => void;
}

export default function AnswerViewer({ messages, isTyping, onReadAloud }: AnswerViewerProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isTyping]);

  return (
    <div 
      ref={scrollRef}
      className="flex-1 overflow-y-auto px-6 py-12 space-y-12 scroll-smooth bg-[#0b0d0e]"
    >
      <div className="max-w-4xl mx-auto space-y-16">
        <AnimatePresence mode="popLayout">
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex flex-col gap-6 ${message.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              {/* Message Header */}
              <div className="flex items-center gap-3 px-2">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                  message.role === 'user' 
                    ? 'bg-white/5 border-white/10 text-zinc-400' 
                    : 'bg-cyan-500/20 border-cyan-500/30 text-cyan-400Shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                }`}>
                  {message.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">
                  {message.role === 'user' ? 'Student Inquiry' : 'AI Master Tutor'} • {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              {/* Message Content */}
              <div className={`relative group w-full ${message.role === 'user' ? 'max-w-2xl' : 'max-w-none'}`}>
                <div className={`p-8 rounded-[2.5rem] border backdrop-blur-xl transition-all ${
                  message.role === 'user'
                    ? 'bg-zinc-900/50 border-white/5 text-zinc-100 rounded-tr-none'
                    : 'bg-white/[0.02] border-white/5 text-zinc-100 rounded-tl-none shadow-2xl'
                }`}>
                  {/* Action Bar for AI Answers */}
                  {message.role === 'ai' && (
                    <div className="absolute top-6 right-6 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleCopy(message.text, message.id)}
                        className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-zinc-400 hover:text-white transition-all shadow-lg"
                        title="Copy Answer"
                      >
                        {copiedId === message.id ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                      </button>
                      <button 
                        onClick={() => onReadAloud(message.text)}
                        className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-zinc-400 hover:text-white transition-all shadow-lg"
                        title="Read Aloud"
                      >
                        <Volume2 size={14} />
                      </button>
                    </div>
                  )}

                  <div className="prose prose-invert max-w-none prose-p:leading-relaxed prose-p:text-zinc-300 prose-headings:text-white prose-headings:italic prose-p:text-lg prose-strong:text-cyan-400">
                    <p className="whitespace-pre-wrap">{message.text}</p>
                  </div>

                  {message.data && (
                    <div className="mt-10 rounded-[2rem] overflow-hidden border-4 border-white/5 shadow-2xl bg-black">
                      <VisualLearningContent data={message.data} />
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}

          {isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col gap-4 items-start"
            >
              <div className="flex items-center gap-3 px-2">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <Bot size={16} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-500/60 animate-pulse">
                  Synthesizing Explanation...
                </span>
              </div>
              <div className="p-8 rounded-[2.5rem] rounded-tl-none border border-white/5 bg-white/[0.02] flex gap-2 items-center">
                <span className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce delay-100"></span>
                <span className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce delay-200"></span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
