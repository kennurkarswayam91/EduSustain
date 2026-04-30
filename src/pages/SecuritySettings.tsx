import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { Lock, Shield, User, Key, LogOut, Trash2, CheckCircle2, ChevronRight, AlertTriangle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function SecuritySettings() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const getPasswordStrength = () => {
    if (newPassword.length === 0) return 0;
    if (newPassword.length < 6) return 1;
    if (newPassword.length < 10) return 2;
    return 3;
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate update
    setShowSuccess(true);
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleClearSessions = () => {
    if (window.confirm("This will clear your local learner profile cache. Continue?")) {
      logout();
      navigate('/login');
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
              <Link to="/settings/profile" className="flex items-center gap-4 p-4 border border-transparent rounded-2xl text-white/60 font-bold hover:bg-white/5 transition-all">
                <User size={20} /> Identity
              </Link>
              <Link to="/settings/privacy" className="flex items-center gap-4 p-4 border border-transparent rounded-2xl text-white/60 font-bold hover:bg-white/5 transition-all">
                <Shield size={20} /> Privacy
              </Link>
              <Link to="/settings/security" className="flex items-center gap-4 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 font-bold transition-all">
                <Lock size={20} /> Security
              </Link>
            </nav>
          </div>
        </aside>

        {/* Content Section */}
        <main className="lg:col-span-3 space-y-8">
          <header className="flex justify-between items-end">
            <div>
              <h1 className="text-5xl font-black italic tracking-tighter mb-2">SECURE <span className="text-red-500">FIREWALL</span></h1>
              <p className="text-white/40 font-bold uppercase tracking-widest text-[10px]">Manage access keys and biological encryption</p>
            </div>
            
            <AnimatePresence>
              {showSuccess && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9, x: 20 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9, x: 20 }}
                  className="bg-emerald-500/20 border border-emerald-500/40 px-6 py-3 rounded-2xl text-emerald-400 text-sm font-bold flex items-center gap-3"
                >
                  <CheckCircle2 size={18} /> ACCESS KEY UPDATED
                </motion.div>
              )}
            </AnimatePresence>
          </header>

          <div className="space-y-8">
            {/* Password Change Form */}
            <div className="bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[3rem] p-10 space-y-8">
               <h3 className="text-xl font-black italic tracking-tight flex items-center gap-3">
                 <Key className="text-red-500" size={24} /> UPDATE ACCESS KEY
               </h3>

               <form onSubmit={handleUpdatePassword} className="space-y-6 max-w-xl">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Old Password</label>
                    <input 
                      type="password" 
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 font-bold outline-none focus:border-red-500/50 transition-all"
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      required
                    />
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">New Password</label>
                        <input 
                          type="password" 
                          className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 font-bold outline-none focus:border-red-500/50 transition-all"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          required
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Confirm New</label>
                        <input 
                          type="password" 
                          className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 font-bold outline-none focus:border-red-500/50 transition-all"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                        />
                    </div>
                 </div>

                 {/* Strength Indicator */}
                 <div className="space-y-2">
                    <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest px-4">
                       <span className="text-white/40">Entropy Level</span>
                       <span className={[`text-red-500`, `text-red-400`, `text-yellow-500`, `text-emerald-500`][getPasswordStrength()]}>
                          {[`NULL`, `WEAK`, `MODERATE`, `CRYPTOGRAPHIC`][getPasswordStrength()]}
                       </span>
                    </div>
                    <div className="flex gap-2 h-1.5 px-2">
                       {[1, 2, 3].map(i => (
                         <div key={i} className={`flex-1 rounded-full transition-all duration-500 ${getPasswordStrength() >= i ? (getPasswordStrength() === 3 ? 'bg-emerald-500' : getPasswordStrength() === 2 ? 'bg-yellow-500' : 'bg-red-500') : 'bg-white/5'}`} />
                       ))}
                    </div>
                 </div>

                 <button 
                  type="submit"
                  className="bg-red-500 text-white px-10 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(239,68,68,0.3)]"
                 >
                   EXECUTE OVERRIDE
                 </button>
               </form>
            </div>

            {/* Danger Zone */}
            <div className="bg-red-500/5 border border-red-500/20 rounded-[3rem] p-10 space-y-6">
                <h3 className="text-xl font-black italic tracking-tight text-red-500 flex items-center gap-3">
                  <AlertTriangle size={24} /> TERMINAL OPERATIONS
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="p-6 bg-white/5 border border-white/5 rounded-2xl space-y-4">
                      <div>
                        <h4 className="font-bold text-white tracking-tight">LOGOUT ALL CLUSTERS</h4>
                        <p className="text-xs font-bold text-white/40 leading-relaxed">Kill any active sessions on external neuro-links.</p>
                      </div>
                      <button 
                        onClick={() => logout()}
                        className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-red-500 hover:underline"
                      >
                         <LogOut size={16} /> END TRANMISSION
                      </button>
                   </div>

                   <div className="p-6 bg-white/5 border border-white/5 rounded-2xl space-y-4">
                      <div>
                        <h4 className="font-bold text-white tracking-tight">PURGE LOCAL INDEX</h4>
                        <p className="text-xs font-bold text-white/40 leading-relaxed">Destroy all local 학습 data and session cache.</p>
                      </div>
                      <button 
                        onClick={handleClearSessions}
                        className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-red-500 hover:underline"
                      >
                         <Trash2 size={16} /> WIPE DISK
                      </button>
                   </div>
                </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
