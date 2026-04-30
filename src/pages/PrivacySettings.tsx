import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { Shield, User, Lock, Eye, EyeOff, Sparkles, Brain, CheckCircle2, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PrivacySettings() {
  const { user, updateProfile } = useAuth();
  const [showSuccess, setShowSuccess] = useState(false);

  const [privacy, setPrivacy] = useState(user?.privacy || {
    isPublic: true,
    showEmail: false,
    aiSuggestions: true,
    analyticsEnabled: true
  });

  const handleToggle = (key: keyof typeof privacy) => {
    const newPrivacy = { ...privacy, [key]: !privacy[key] };
    setPrivacy(newPrivacy);
    updateProfile({ privacy: newPrivacy });
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  const privacyOptions = [
    {
      id: 'isPublic',
      label: 'PUBLIC PROFILE',
      desc: 'Allow other students to see your achievements and badges.',
      icon: Eye
    },
    {
      id: 'showEmail',
      label: 'VISIBILITY: EMAIL',
      desc: 'Display your educational email to verified teachers.',
      icon: User
    },
    {
      id: 'aiSuggestions',
      label: 'AI PERSONALIZATION',
      desc: 'Allow Gemini AI to process your progress for better missions.',
      icon: Brain
    },
    {
      id: 'analyticsEnabled',
      label: 'LEARNING ANALYTICS',
      desc: 'Track and store your focus scores for historical review.',
      icon: Sparkles
    }
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white pt-24 pb-20 px-6 font-sans">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-12">
        
        {/* Settings Navigation */}
        <aside className="lg:col-span-1 space-y-4">
          <div className="p-8 bg-white/5 border border-white/10 rounded-[2rem] space-y-6">
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-white/40">Settings Matrix</h2>
            <nav className="flex flex-col gap-2">
              <Link to="/settings/profile" className="flex items-center gap-4 p-4 border border-transparent rounded-2xl text-white/60 font-bold hover:bg-white/5 transition-all">
                <User size={20} /> Identity
              </Link>
              <Link to="/settings/privacy" className="flex items-center gap-4 p-4 bg-purple-500/10 border border-purple-500/20 rounded-2xl text-purple-400 font-bold transition-all">
                <Shield size={20} /> Privacy
              </Link>
              <Link to="/settings/security" className="flex items-center gap-4 p-4 border border-transparent rounded-2xl text-white/60 font-bold hover:bg-white/5 transition-all">
                <Lock size={20} /> Security
              </Link>
            </nav>
          </div>
        </aside>

        {/* Content Section */}
        <main className="lg:col-span-3 space-y-8">
          <header className="flex justify-between items-end">
            <div>
              <h1 className="text-5xl font-black italic tracking-tighter mb-2">PRIVACY <span className="text-purple-400">ENCRYPTION</span></h1>
              <p className="text-white/40 font-bold uppercase tracking-widest text-[10px]">Manage your data footprint and AI permissions</p>
            </div>
            
            <AnimatePresence>
              {showSuccess && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9, x: 20 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9, x: 20 }}
                  className="bg-emerald-500/20 border border-emerald-500/40 px-6 py-3 rounded-2xl text-emerald-400 text-sm font-bold flex items-center gap-3"
                >
                  <CheckCircle2 size={18} /> SETTINGS SYNCED
                </motion.div>
              )}
            </AnimatePresence>
          </header>

          <div className="bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[3rem] overflow-hidden">
            <div className="divide-y divide-white/5">
              {privacyOptions.map((opt) => (
                <div key={opt.id} className="p-8 lg:p-10 flex items-center justify-between group hover:bg-white/[0.02] transition-all">
                  <div className="flex items-start gap-6">
                    <div className="mt-1 p-3 bg-white/5 rounded-xl border border-white/10 group-hover:border-purple-500/30 group-hover:text-purple-400 transition-all">
                      <opt.icon size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-black italic tracking-tight">{opt.label}</h3>
                      <p className="text-sm font-bold text-white/40 leading-relaxed max-w-md">{opt.desc}</p>
                    </div>
                  </div>

                  <button 
                    onClick={() => handleToggle(opt.id as keyof typeof privacy)}
                    className={`relative w-16 h-8 rounded-full border-2 transition-all p-1 ${
                      privacy[opt.id as keyof typeof privacy] 
                        ? 'bg-purple-500/20 border-purple-500' 
                        : 'bg-white/5 border-white/10'
                    }`}
                  >
                    <motion.div 
                       animate={{ x: privacy[opt.id as keyof typeof privacy] ? 32 : 0 }}
                       className={`w-5 h-5 rounded-full transition-colors ${
                         privacy[opt.id as keyof typeof privacy] ? 'bg-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.5)]' : 'bg-white/20'
                       }`}
                    />
                  </button>
                </div>
              ))}
            </div>
            
            <div className="p-10 bg-purple-500/5 border-t border-white/5">
                <div className="flex items-start gap-6">
                   <div className="p-4 bg-purple-500/20 rounded-2xl text-purple-400 mt-1">
                      <Lock size={20} />
                   </div>
                   <div className="space-y-2">
                       <h4 className="text-lg font-black italic">ZERO-TRUST POLICY</h4>
                       <p className="text-xs font-bold text-white/40 leading-relaxed max-w-2xl">
                          EduSustain uses local-first encryption for your metadata. We never sell your learning habits. Your data is analyzed strictly by the local model instance or through secure encrypted channels when using Gemini Cloud.
                       </p>
                   </div>
                </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
