import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Sparkles, Brain, Cpu, Volume2, Mic } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import { chatWithAI, VisualLearningResponse } from "../services/geminiService";
import VisualLearningContent from "./VisualLearningContent";
import VoiceAssistant from "./voice/VoiceAssistant";

interface Message {
  role: 'user' | 'ai';
  text?: string;
  data?: VisualLearningResponse;
}

export default function Chatbot() {
  const { t, language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', text: t('chatbot.intro') }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const getLanguageName = (code: string) => {
    const names: Record<string, string> = { en: 'English', hi: 'Hindi', kn: 'Kannada', mr: 'Marathi' };
    return names[code] || 'English';
  };

  const getLanguageCode = (lang: string) => {
    switch (lang) {
      case 'hi': return 'hi-IN';
      case 'kn': return 'kn-IN';
      case 'mr': return 'mr-IN';
      default: return 'en-US';
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, isTyping]);

  const handleSend = async (overrideInput?: string) => {
    const textToSend = overrideInput || input;
    if (!textToSend.trim() || isTyping) return;
    
    setMessages(prev => [...prev, { role: 'user', text: textToSend }]);
    if (!overrideInput) setInput("");
    setIsTyping(true);

    try {
      const response = await chatWithAI(textToSend, getLanguageName(language));
      if (typeof response === 'string') {
        setMessages(prev => [...prev, { role: 'ai', text: response }]);
      } else {
        setMessages(prev => [...prev, { role: 'ai', data: response }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', text: "Sorry, I'm having trouble thinking right now." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const lastAIResponse = [...messages].reverse().find(m => m.role === 'ai')?.text;

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-6 w-[90vw] md:w-[500px] h-[700px] max-h-[85vh] bg-vibrant-bg border-4 border-vibrant-dark rounded-[2.5rem] shadow-brutal-lg flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-vibrant-purple p-6 border-b-4 border-vibrant-dark flex items-center justify-between text-white">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-vibrant-yellow border-2 border-vibrant-dark rounded-xl rotate-6 text-vibrant-dark shadow-brutal-sm">
                   <Brain size={22} />
                </div>
                <div>
                  <h3 className="font-black text-xl tracking-tight leading-none italic">Visual AI Tutor</h3>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-80 mt-1">Teaching with Graphics & Motion</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 bg-white text-vibrant-dark hover:bg-vibrant-red hover:text-white border-2 border-vibrant-dark rounded-full transition-all shadow-brutal-sm"
              >
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-8 bg-vibrant-bg">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {m.role === 'ai' && (
                    <div className="flex flex-col gap-2 w-full max-w-[95%]">
                       {m.text && (
                         <div className="p-5 bg-white border-4 border-vibrant-dark rounded-3xl rounded-tl-none font-bold text-sm shadow-brutal leading-relaxed">
                            {m.text}
                         </div>
                       )}
                       {m.data && (
                         <div className="w-full">
                            <VisualLearningContent data={m.data} />
                         </div>
                       )}
                    </div>
                  )}
                  {m.role === 'user' && (
                    <div className="max-w-[80%] p-4 bg-vibrant-yellow text-vibrant-dark border-4 border-vibrant-dark rounded-3xl rounded-tr-none font-black text-sm shadow-brutal">
                       {m.text}
                    </div>
                  )}
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white p-4 border-4 border-vibrant-dark rounded-2xl rounded-tl-none shadow-brutal-sm">
                    <div className="flex items-center gap-3">
                       <Cpu size={18} className="text-vibrant-purple animate-pulse" />
                       <div className="flex gap-1">
                          <span className="w-2 h-2 bg-vibrant-purple rounded-full animate-bounce"></span>
                          <span className="w-2 h-2 bg-vibrant-purple rounded-full animate-bounce delay-100"></span>
                          <span className="w-2 h-2 bg-vibrant-purple rounded-full animate-bounce delay-200"></span>
                       </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Voice Integration */}
            <div className="px-4 pb-2">
              <VoiceAssistant 
                language={getLanguageCode(language)}
                onTranscript={(t) => setInput(t)}
                lastResponse={lastAIResponse}
              />
            </div>

            {/* Input Overlay */}
            <div className="p-4 border-t-4 border-vibrant-dark bg-white">
              <div className="relative flex items-center gap-2">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder={t('chatbot.placeholder')}
                  className="flex-1 bg-vibrant-bg border-4 border-vibrant-dark rounded-2xl py-4 pl-6 pr-14 font-black outline-none focus:bg-white transition-all shadow-brutal placeholder:text-vibrant-dark/20"
                />
                <button 
                  onClick={() => handleSend()}
                  disabled={isTyping || !input.trim()}
                  className="p-4 bg-vibrant-red text-white border-4 border-vibrant-dark rounded-2xl hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all shadow-brutal disabled:opacity-50 disabled:shadow-none disabled:translate-x-0 disabled:translate-y-0"
                >
                  <Send size={24} className="stroke-[3px]" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1, rotate: [0, -5, 5, 0] }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="group relative w-18 h-18 bg-vibrant-purple text-white rounded-full shadow-brutal-lg flex items-center justify-center border-4 border-vibrant-dark z-50 overflow-hidden"
      >
        <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity" />
        <Brain size={32} className="relative z-10" />
        <span className="absolute -top-1 -right-1 w-6 h-6 bg-vibrant-red border-2 border-vibrant-dark rounded-full flex items-center justify-center text-[10px] font-black text-white animate-bounce">
          AI
        </span>
      </motion.button>
    </div>
  );
}
