import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User as UserIcon, Loader2, Sparkles, UserPlus } from 'lucide-react';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [classValue, setClassValue] = useState('10');
  const [boardValue, setBoardValue] = useState('CBSE');

  const boards = ["CBSE", "ICSE", "State Board"];
  const classes = ["6", "7", "8", "9", "10", "11", "12"];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password too short (min 6 chars)');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      await signup({ email, fullName, role: 'student', class: classValue, board: boardValue });
      navigate('/dashboard');
    } catch (err) {
      setError('Account registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white flex items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Background Glows */}
      <div className="absolute top-0 -right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 -left-20 w-96 h-96 bg-cyan-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md bg-white/5 backdrop-blur-2xl border border-white/10 p-10 rounded-[3rem] shadow-2xl"
      >
        <div className="text-center space-y-4 mb-8">
          <div className="w-16 h-16 bg-purple-500/10 border border-purple-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <UserPlus className="text-purple-400" size={32} />
          </div>
          <h1 className="text-4xl font-black italic tracking-tighter text-white">REGISTER</h1>
          <p className="text-white/40 font-bold uppercase tracking-widest text-[10px]">Create your learner profile</p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-sm font-bold flex items-center gap-3"
          >
            <Sparkles size={16} /> {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Full Identity</label>
            <div className="relative group">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-purple-400 transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="John Doe"
                className="w-full bg-[#12121A] border border-white/10 rounded-2xl py-4 pl-12 pr-6 font-bold outline-none focus:border-purple-500/50 transition-all text-sm"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Class</label>
              <select 
                className="w-full bg-[#12121A] border border-white/10 rounded-2xl py-4 px-6 font-bold outline-none focus:border-purple-500/50 transition-all text-sm appearance-none"
                value={classValue}
                onChange={(e) => setClassValue(e.target.value)}
              >
                {classes.map(c => <option key={c} value={c}>Class {c}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Board</label>
              <select 
                className="w-full bg-[#12121A] border border-white/10 rounded-2xl py-4 px-6 font-bold outline-none focus:border-purple-500/50 transition-all text-sm appearance-none"
                value={boardValue}
                onChange={(e) => setBoardValue(e.target.value)}
              >
                {boards.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Email Address</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-purple-400 transition-colors" size={18} />
              <input 
                type="email" 
                placeholder="name@example.com"
                className="w-full bg-[#12121A] border border-white/10 rounded-2xl py-4 pl-12 pr-6 font-bold outline-none focus:border-purple-500/50 transition-all text-sm"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Secure Key</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-purple-400 transition-colors" size={18} />
                <input 
                  type="password" 
                  placeholder="••••••••"
                  className="w-full bg-[#12121A] border border-white/10 rounded-2xl py-4 pl-12 pr-6 font-bold outline-none focus:border-purple-500/50 transition-all text-sm"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Confirm</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-purple-400 transition-colors" size={18} />
                <input 
                  type="password" 
                  placeholder="••••••••"
                  className="w-full bg-[#12121A] border border-white/10 rounded-2xl py-4 pl-12 pr-6 font-bold outline-none focus:border-purple-500/50 transition-all text-sm"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full py-4 bg-purple-500 text-[#0A0A0F] font-black text-sm uppercase tracking-[0.2em] rounded-2xl shadow-[0_0_30px_rgba(168,85,247,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50 mt-6"
          >
            {isLoading ? <Loader2 className="animate-spin" /> : "GENERATE PROFILE"}
          </button>
        </form>

        <p className="mt-8 text-center text-xs font-bold text-white/40 uppercase tracking-widest">
          Already a member? <Link to="/login" className="text-purple-400 hover:underline">Access Module</Link>
        </p>
      </motion.div>
    </div>
  );
}
