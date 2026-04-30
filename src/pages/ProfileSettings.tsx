import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { User, Camera, Book, Globe, Save, CheckCircle2, ChevronRight, Layout, Shield, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ProfileSettings() {
  const { user, updateProfile } = useAuth();
  
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [classValue, setClassValue] = useState(user?.class || '10');
  const [boardValue, setBoardValue] = useState(user?.board || 'CBSE');
  const [learningGoal, setLearningGoal] = useState(user?.learningGoal || 'Master Mathematics');
  const [showSuccess, setShowSuccess] = useState(false);

  const boards = ["CBSE", "ICSE", "State Board"];
  const classes = ["6", "7", "8", "9", "10", "11", "12"];

  const handleSave = () => {
    updateProfile({
      fullName,
      bio,
      class: classValue,
      board: boardValue,
      learningGoal
    });
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateProfile({ avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white pt-24 pb-20 px-6 font-sans">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-12">
        
        {/* Settings Navigation */}
        <aside className="lg:col-span-1 space-y-4">
          <div className="p-8 bg-white/5 border border-white/10 rounded-[2rem] space-y-6">
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-white/40">Settings Matrix</h2>
            <nav className="flex flex-col gap-2">
              <Link to="/settings/profile" className="flex items-center gap-4 p-4 bg-cyan-500/10 border border-cyan-500/20 rounded-2xl text-cyan-400 font-bold transition-all">
                <User size={20} /> Identity
              </Link>
              <Link to="/settings/privacy" className="flex items-center gap-4 p-4 border border-transparent rounded-2xl text-white/60 font-bold hover:bg-white/5 transition-all">
                <Shield size={20} /> Privacy
              </Link>
              <Link to="/settings/security" className="flex items-center gap-4 p-4 border border-transparent rounded-2xl text-white/60 font-bold hover:bg-white/5 transition-all">
                <Lock size={20} /> Security
              </Link>
            </nav>
          </div>

          <div className="p-8 bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-white/10 rounded-[2rem]">
             <h3 className="text-sm font-black italic mb-2 tracking-tight">AI SUMMARY</h3>
             <p className="text-xs font-bold text-white/60 leading-relaxed">Your profile index is 85% complete. Adding a bio improves personalized mission accuracy.</p>
          </div>
        </aside>

        {/* Content Section */}
        <main className="lg:col-span-3 space-y-8">
          <header className="flex justify-between items-end">
            <div>
              <h1 className="text-5xl font-black italic tracking-tighter mb-2">PROFILE <span className="text-cyan-400">IDENTITY</span></h1>
              <p className="text-white/40 font-bold uppercase tracking-widest text-[10px]">Customize your futuristic learning presence</p>
            </div>
            
            <AnimatePresence>
              {showSuccess && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9, x: 20 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9, x: 20 }}
                  className="bg-emerald-500/20 border border-emerald-500/40 px-6 py-3 rounded-2xl text-emerald-400 text-sm font-bold flex items-center gap-3"
                >
                  <CheckCircle2 size={18} /> UPDATED SUCCESSFULLY
                </motion.div>
              )}
            </AnimatePresence>
          </header>

          <div className="bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[3rem] p-10 space-y-12">
            
            {/* Avatar Section */}
            <section className="flex flex-col md:flex-row items-center gap-10">
              <div className="relative group">
                <div className="w-32 h-32 rounded-full border-4 border-cyan-500/30 overflow-hidden shadow-2xl transition-all group-hover:border-cyan-400">
                  <img 
                    src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.fullName}`} 
                    className="w-full h-full object-cover" 
                    alt="Avatar" 
                  />
                </div>
                <label className="absolute bottom-1 right-1 bg-cyan-500 p-2.5 rounded-full cursor-pointer hover:scale-110 active:scale-95 transition-all shadow-lg border-2 border-[#0A0A0F]">
                  <Camera size={18} className="text-[#0A0A0F]" />
                  <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                </label>
              </div>
              <div className="space-y-1 text-center md:text-left">
                <h3 className="text-xl font-black italic tracking-tight">HOLOGRAPHIC AVATAR</h3>
                <p className="text-white/40 text-xs font-bold uppercase tracking-widest">Supports JPG, PNG or GIF. Max size 2MB.</p>
              </div>
            </section>

            <hr className="border-white/5" />

            {/* Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Full Name</label>
                <input 
                  type="text" 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 font-bold outline-none focus:border-cyan-500/50 transition-all"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Current Bio</label>
                <input 
                  type="text" 
                  placeholder="Tell us about your learning journey..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 font-bold outline-none focus:border-cyan-500/50 transition-all"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Education Level</label>
                <select 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 font-bold outline-none focus:border-cyan-500/50 transition-all appearance-none"
                  value={classValue}
                  onChange={(e) => setClassValue(e.target.value)}
                >
                  {classes.map(c => <option key={c} value={c} className="bg-[#0A0A0F]">Class {c}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Exam Board</label>
                <select 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 font-bold outline-none focus:border-cyan-500/50 transition-all appearance-none"
                  value={boardValue}
                  onChange={(e) => setBoardValue(e.target.value)}
                >
                  {boards.map(b => <option key={b} value={b} className="bg-[#0A0A0F]">{b}</option>)}
                </select>
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Current Learning Goal</label>
                <div className="relative">
                  <Layout className="absolute left-6 top-1/2 -translate-y-1/2 text-cyan-400/40" size={18} />
                  <input 
                    type="text" 
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 font-bold outline-none focus:border-cyan-500/50 transition-all"
                    value={learningGoal}
                    onChange={(e) => setLearningGoal(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="pt-6 flex justify-end">
              <button 
                onClick={handleSave}
                className="bg-cyan-500 text-[#0A0A0F] px-10 py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
              >
                <Save size={20} /> SYNCHRONIZE OVERRIDE
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
