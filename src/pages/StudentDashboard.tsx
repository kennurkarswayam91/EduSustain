import { motion } from "motion/react";
import { 
  User, Book, Trophy, Clock, Bookmark, 
  ChevronRight, Award, Flame, Target, 
  Zap, Activity, Star, Brain, Sparkles, 
  Settings, ExternalLink, Calendar, Plus,
  GraduationCap, Download, BarChart3, TrendingUp
} from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { useAuth } from "../contexts/AuthContext";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from "recharts";

export default function StudentDashboard() {
  const { t } = useLanguage();
  const { user } = useAuth();
  
  const [stats] = useState({
    chaptersCompleted: 12,
    quizScore: 88,
    streak: user?.streak || 0,
    xp: user?.xp || 0,
    level: user?.level || 1,
    focusScore: 92
  });

  const recentActivity = [
    { id: 1, action: "Badge Unlocked", details: "Scholar Level 1", time: "2h ago", icon: Award, color: "text-yellow-400" },
    { id: 2, action: "Chapter Complete", details: "Quantum Mechanics Intro", time: "5h ago", icon: Book, color: "text-cyan-400" },
    { id: 3, action: "Challenge Mission", details: "25 min focus - Score 98", time: "Yesterday", icon: Zap, color: "text-purple-400" },
  ];

  const activityData = [
    { day: "Mon", xp: 120, focus: 45 },
    { day: "Tue", xp: 300, focus: 85 },
    { day: "Wed", xp: 200, focus: 60 },
    { day: "Thu", xp: 450, focus: 95 },
    { day: "Fri", xp: 380, focus: 75 },
    { day: "Sat", xp: 600, focus: 110 },
    { day: "Sun", xp: 520, focus: 90 },
  ];

  const skillData = [
    { subject: "Physics", level: 85, full: 100 },
    { subject: "Chemistry", level: 70, full: 100 },
    { subject: "Maths", level: 95, full: 100 },
    { subject: "Biology", level: 60, full: 100 },
    { subject: "English", level: 80, full: 100 },
  ];

  const badges = [
    { title: "Scholar", icon: GraduationCap, color: "bg-blue-500/20 text-blue-400" },
    { title: "Fire Starter", icon: Flame, color: "bg-orange-500/20 text-orange-400" },
    { title: "Math Warrior", icon: Brain, color: "bg-purple-500/20 text-purple-400" },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white pt-24 pb-20 px-6 font-sans selection:bg-cyan-500/30">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Futuristic Header Profile Section */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[3rem] p-10 lg:p-14 overflow-hidden group shadow-2xl"
        >
          {/* Decorative background elements */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none translate-x-1/2 -translate-y-1/2 group-hover:bg-cyan-500/10 transition-all duration-700"></div>
          
          <div className="relative flex flex-col lg:flex-row items-center gap-12">
            <div className="relative">
              <div className="w-40 h-40 rounded-full border-4 border-cyan-500/30 p-1.5 shadow-[0_0_50px_rgba(6,182,212,0.15)] group-hover:border-cyan-400 group-hover:shadow-[0_0_70px_rgba(6,182,212,0.25)] transition-all duration-500">
                <div className="w-full h-full rounded-full overflow-hidden bg-[#1A1A24]">
                  <img 
                    src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.fullName || 'Arnav'}`} 
                    alt="Avatar" 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                  />
                </div>
              </div>
              <div className="absolute -bottom-2 -right-2 bg-cyan-500 text-[#0A0A0F] p-3 rounded-2xl shadow-xl border-4 border-[#0A0A0F]">
                <Activity size={20} />
              </div>
            </div>

            <div className="flex-1 text-center lg:text-left space-y-4">
              <div className="space-y-1">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  <h1 className="text-5xl font-black text-white tracking-tighter italic">
                    {(user?.fullName?.split(' ')[0] || 'LEARNER').toUpperCase()}<span className="text-cyan-400">.EDU</span>
                  </h1>
                  <span className="inline-block bg-white/5 border border-white/10 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                    ID: {user?.uid?.substring(0, 8)}
                  </span>
                </div>
                <p className="text-xl font-bold text-white/40 tracking-tight flex items-center justify-center lg:justify-start gap-4">
                  {user?.class ? `CLASS ${user.class}` : 'CLASS 10'} • {user?.board || 'CBSE BOARD'} 
                  <span className="w-1 h-1 bg-white/20 rounded-full"></span>
                  <span className="text-cyan-400/60 uppercase tracking-widest text-sm font-black">{t('dashboard.streak', { count: stats.streak })}</span>
                </p>
              </div>
              
              <div className="flex flex-wrap justify-center lg:justify-start gap-3">
                 <div className="bg-cyan-500/10 border border-cyan-500/20 px-5 py-2 rounded-2xl flex items-center gap-3 text-xs font-black uppercase tracking-widest text-cyan-400 relative group overflow-hidden">
                    <div className="absolute inset-0 bg-white/5 -translate-x-full group-hover:translate-x-0 transition-transform duration-500"></div>
                    <Flame size={16} className="fill-cyan-400" /> {stats.streak} DAYS ACTIVE
                 </div>
                 <div className="bg-purple-500/10 border border-purple-500/20 px-5 py-2 rounded-2xl flex items-center gap-3 text-xs font-black uppercase tracking-widest text-purple-400">
                    <Star size={16} className="fill-purple-400" /> LVL {stats.level} EXPLORER
                 </div>
                 <div className="bg-white/10 border border-white/10 px-5 py-2 rounded-2xl flex items-center gap-3 text-xs font-black uppercase tracking-widest text-white/60">
                    <Award size={16} /> 12 BADGES
                 </div>
                 <Link to="/notes" className="bg-emerald-500/10 border border-emerald-500/20 px-5 py-2 rounded-2xl flex items-center gap-3 text-xs font-black uppercase tracking-widest text-emerald-400 hover:bg-emerald-500 hover:text-black transition-all">
                    <Download size={16} /> OFFLINE LIBRARY
                 </Link>
              </div>
            </div>

            <div className="flex lg:flex-col gap-4">
               <Link to="/settings/profile" className="p-5 bg-white/5 border border-white/10 rounded-[2rem] hover:bg-white/10 hover:border-cyan-500/30 transition-all group/btn shadow-xl">
                  <Settings size={28} className="text-white/40 group-hover/btn:text-cyan-400 group-hover/btn:rotate-90 transition-all duration-500" />
               </Link>
            </div>
          </div>
        </motion.header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Main Stats Area */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* Progress Grid */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem] space-y-6 group hover:bg-white/[0.07] transition-all">
                  <div className="flex justify-between items-start">
                    <div className="p-4 bg-cyan-500/10 rounded-2xl text-cyan-400 group-hover:scale-110 transition-transform">
                      <Zap size={24} className="fill-cyan-400" />
                    </div>
                    <span className="text-xs font-black uppercase tracking-widest text-white/20">Learning XP</span>
                  </div>
                  <div>
                    <h4 className="text-4xl font-black italic tracking-tighter mb-4">{stats.xp} <span className="text-cyan-400">XP</span></h4>
                    <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                       <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(stats.xp % 1000) / 10}%` }}
                        className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 shadow-[0_0_15px_rgba(6,182,212,0.5)]" 
                       />
                    </div>
                    <div className="flex justify-between mt-3 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">
                       <span>LVL {stats.level}</span>
                       <span>{(stats.xp % 1000)} / 1000 TO NEXT TIER</span>
                    </div>
                  </div>
               </div>

               <div className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem] space-y-6 group hover:bg-white/[0.07] transition-all">
                  <div className="flex justify-between items-start">
                    <div className="p-4 bg-purple-500/10 rounded-2xl text-purple-400 group-hover:scale-110 transition-transform">
                      <Target size={24} />
                    </div>
                    <span className="text-xs font-black uppercase tracking-widest text-white/20">Focus index</span>
                  </div>
                  <div>
                    <h4 className="text-4xl font-black italic tracking-tighter mb-4">{stats.focusScore} <span className="text-purple-400">SCORE</span></h4>
                    <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                       <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${stats.focusScore}%` }}
                        className="h-full bg-gradient-to-r from-purple-500 to-pink-500 shadow-[0_0_15px_rgba(168,85,247,0.5)]" 
                       />
                    </div>
                    <div className="flex justify-between mt-3 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">
                       <span>ALPHA FREQUENCY</span>
                       <span>98th PERCENTILE</span>
                    </div>
                  </div>
               </div>
            </section>

            {/* Visual Analytics Section */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
               {/* Activity Velocity Chart */}
               <div className="p-8 bg-white/5 border border-white/10 rounded-[3rem] space-y-8 group overflow-hidden relative">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white/30 truncate flex items-center gap-2">
                      <BarChart3 size={14} className="text-cyan-400" /> Learning Momentum
                    </h3>
                  </div>
                  <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={activityData}>
                        <defs>
                          <linearGradient id="colorXp" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff10" />
                        <XAxis 
                          dataKey="day" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: '#ffffff40', fontSize: 10, fontWeight: 800 }} 
                        />
                        <YAxis hide />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#1A1A24', 
                            border: '1px solid #ffffff10', 
                            borderRadius: '12px',
                            fontWeight: '800'
                          }} 
                        />
                        <Area 
                          type="monotone" 
                          dataKey="xp" 
                          stroke="#06b6d4" 
                          fillOpacity={1} 
                          fill="url(#colorXp)" 
                          strokeWidth={4} 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
               </div>

               {/* Skill Radar Chart */}
               <div className="p-8 bg-white/5 border border-white/10 rounded-[3rem] space-y-8 group overflow-hidden relative font-bold italic">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white/30 truncate flex items-center gap-2">
                      <TrendingUp size={14} className="text-purple-400" /> Mastery Profile
                    </h3>
                  </div>
                  <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={skillData}>
                        <PolarGrid stroke="#ffffff10" />
                        <PolarAngleAxis 
                          dataKey="subject" 
                          tick={{ fill: '#ffffff60', fontSize: 10, fontWeight: 900 }} 
                        />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} hide />
                        <Radar
                          name="Proficiency"
                          dataKey="level"
                          stroke="#a855f7"
                          fill="#a855f7"
                          fillOpacity={0.4}
                          strokeWidth={3}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
               </div>
            </section>

            {/* AI Exam Prep Quick Access */}
            <section className="p-8 bg-gradient-to-r from-vibrant-purple/20 to-vibrant-teal/20 border-4 border-vibrant-dark rounded-[3rem] shadow-brutal flex flex-col md:flex-row items-center justify-between gap-8 group">
               <div className="flex items-center gap-6">
                  <div className="w-20 h-20 bg-vibrant-yellow border-4 border-vibrant-dark rounded-[2rem] flex items-center justify-center shadow-brutal rotate-3 group-hover:rotate-0 transition-transform">
                     <Brain size={40} className="text-vibrant-dark" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white italic tracking-tighter">ADAPTIVE <span className="text-vibrant-yellow">EXAM PREP</span></h3>
                    <p className="text-sm font-bold text-white/60">Generate 15-20 conceptual questions for any topic.</p>
                  </div>
               </div>
               <Link 
                to="/exam-prep"
                className="px-10 py-4 bg-vibrant-dark text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-[6px_6px_0px_0px_#4D3BB2] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[10px_10px_0px_0px_#4D3BB2] transition-all flex items-center gap-2"
               >
                 <Sparkles size={18} className="text-vibrant-yellow" /> START PRACTICE
               </Link>
            </section>

            {/* Recent Missions */}
            <section className="space-y-6">
              <div className="flex justify-between items-end px-4">
                 <div>
                   <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white/30 mb-1">{t('dashboard.active_now')}</h3>
                   <h2 className="text-3xl font-black italic tracking-tight">CURRENT <span className="text-cyan-400">OBJECTIVES</span></h2>
                 </div>
                 <Link to="/catalog" className="text-xs font-black uppercase tracking-widest text-white/40 hover:text-cyan-400 transition-all flex items-center gap-2">
                   View Catalog <ChevronRight size={14} />
                 </Link>
              </div>

              <div className="grid grid-cols-1 gap-6">
                 {[1, 2].map((i) => (
                   <motion.div 
                    key={i}
                    whileHover={{ x: 10 }}
                    className="p-8 bg-white/5 border border-white/10 rounded-[2rem] flex flex-col md:flex-row items-center justify-between gap-8 group transition-all hover:bg-white/10"
                   >
                     <div className="flex items-center gap-8">
                        <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-3xl">
                           {i === 1 ? '⚛️' : '🧬'}
                        </div>
                        <div>
                           <h4 className="text-xl font-black italic tracking-tight mb-1">{i === 1 ? 'Quantum Fundamentals' : 'Cellular Synthetics'}</h4>
                           <p className="text-sm font-bold text-white/30">Module {i} • 85% Data Extraction Complete</p>
                        </div>
                     </div>
                     <Link 
                      to={`/content/${i}`}
                      className="px-8 py-3 bg-white/5 border border-white/10 rounded-xl text-xs font-black uppercase tracking-widest group-hover:bg-cyan-500 group-hover:text-[#0A0A0F] group-hover:border-transparent transition-all"
                     >
                       RESUME MISSION
                     </Link>
                   </motion.div>
                 ))}
              </div>
            </section>
          </div>

          {/* Sidebar Area */}
          <div className="space-y-12">
            
            {/* Activity Feed */}
            <section className="p-8 bg-white/5 border border-white/10 rounded-[3rem] space-y-8">
               <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-widest text-white/30">DATA FEED</h3>
                  <div className="flex gap-1">
                     <div className="w-1 h-1 bg-cyan-400 rounded-full animate-pulse" />
                     <div className="w-1 h-1 bg-cyan-400 rounded-full animate-pulse [animation-delay:0.2s]" />
                     <div className="w-1 h-1 bg-cyan-400 rounded-full animate-pulse [animation-delay:0.4s]" />
                  </div>
               </div>

               <div className="space-y-6">
                  {recentActivity.map((act) => (
                    <div key={act.id} className="flex gap-4 group">
                       <div className={`p-3 bg-white/5 rounded-xl border border-white/10 group-hover:scale-110 transition-all ${act.color}`}>
                          <act.icon size={18} />
                       </div>
                       <div className="flex-1 border-b border-white/5 pb-4">
                          <div className="flex justify-between items-start mb-1">
                             <h4 className="text-sm font-black italic tracking-tight">{act.action}</h4>
                             <span className="text-[10px] font-bold text-white/20 uppercase">{act.time}</span>
                          </div>
                          <p className="text-xs font-bold text-white/40">{act.details}</p>
                       </div>
                    </div>
                  ))}
               </div>

               <button className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-white/40 hover:text-white hover:bg-white/10 transition-all">
                  LOAD HISTORICAL DATA
               </button>
            </section>

            {/* Badge Hall */}
            <section className="p-8 bg-gradient-to-br from-cyan-500/10 to-purple-500/10 border border-white/10 rounded-[3rem] space-y-8">
               <div className="flex justify-between items-center px-2">
                  <h3 className="text-xs font-black uppercase tracking-widest text-white/40">ACHIEVEMENTS</h3>
                  <Trophy size={18} className="text-yellow-500" />
               </div>

               <div className="grid grid-cols-3 gap-4">
                  {badges.map((b, idx) => (
                    <div key={idx} className={`aspect-square rounded-2xl flex items-center justify-center shadow-xl border border-white/10 group relative transition-all hover:scale-110 ${b.color}`}>
                       <b.icon size={24} />
                       <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 bg-[#1A1A24] text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity border border-white/10 whitespace-nowrap z-10">
                          {b.title}
                       </div>
                    </div>
                  ))}
                  <div className="aspect-square rounded-2xl bg-white/5 border border-white/10 border-dashed flex items-center justify-center text-white/20 hover:text-cyan-400/40 transition-colors cursor-pointer">
                     <Plus size={24} />
                  </div>
               </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
} 

