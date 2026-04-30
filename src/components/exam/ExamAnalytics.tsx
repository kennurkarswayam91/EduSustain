import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { 
  Trophy, 
  Target, 
  Clock, 
  AlertTriangle,
  ChevronDown,
  Filter,
  Brain,
  History,
  CheckCircle2
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { db } from "../../lib/firebase";
import { collection, query, where, getDocs, orderBy, limit } from "firebase/firestore";

const COLORS = ['#FF6B6B', '#20BF6B', '#4D3BB2', '#4ECDC4', '#FFE66D'];

export default function ExamAnalytics() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, "exam_sessions"),
        where("userId", "==", user?.uid),
        orderBy("createdAt", "desc"),
        limit(20)
      );
      const snap = await getDocs(q);
      setSessions(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const subjectData = sessions.reduce((acc: any[], session) => {
    const existing = acc.find(a => a.name === session.subject);
    if (existing) {
      existing.correct += session.correctCount;
      existing.total += session.totalQuestions;
      existing.accuracy = Math.round((existing.correct / existing.total) * 100);
    } else {
      acc.push({
        name: session.subject,
        correct: session.correctCount,
        total: session.totalQuestions,
        accuracy: Math.round((session.correctCount / session.totalQuestions) * 100)
      });
    }
    return acc;
  }, []);

  const historyData = sessions.reverse().map(s => ({
    date: new Date(s.createdAt?.toDate?.() || Date.now()).toLocaleDateString(),
    accuracy: Math.round((s.correctCount / s.totalQuestions) * 100)
  }));

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-vibrant-purple"></div>
    </div>
  );

  return (
    <div className="space-y-8 pb-20">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="brutal-card p-6 bg-white border-vibrant-dark flex flex-col items-center justify-center text-center">
            <Trophy className="text-vibrant-yellow mb-2" size={32} />
            <p className="text-xs font-black uppercase text-vibrant-dark/40 italic">Avg Accuracy</p>
            <p className="text-4xl font-black">
              {sessions.length > 0 ? Math.round(sessions.reduce((acc, s) => acc + (s.correctCount / s.totalQuestions), 0) / sessions.length * 100) : 0}%
            </p>
        </div>
        <div className="brutal-card p-6 bg-white border-vibrant-dark flex flex-col items-center justify-center text-center">
            <History className="text-vibrant-purple mb-2" size={32} />
            <p className="text-xs font-black uppercase text-vibrant-dark/40 italic">Sessions</p>
            <p className="text-4xl font-black">{sessions.length}</p>
        </div>
        <div className="brutal-card p-6 bg-white border-vibrant-dark flex flex-col items-center justify-center text-center">
            <Target className="text-vibrant-red mb-2" size={32} />
            <p className="text-xs font-black uppercase text-vibrant-dark/40 italic">Questions Solved</p>
            <p className="text-4xl font-black">{sessions.reduce((acc, s) => acc + s.totalQuestions, 0)}</p>
        </div>
        <div className="brutal-card p-6 bg-white border-vibrant-dark flex flex-col items-center justify-center text-center">
            <Clock className="text-vibrant-teal mb-2" size={32} />
            <p className="text-xs font-black uppercase text-vibrant-dark/40 italic">Total Focus</p>
            <p className="text-4xl font-black">{sessions.length * 15}m</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Performance Graph */}
        <div className="brutal-card bg-white p-8">
          <div className="flex justify-between items-center mb-10">
            <h3 className="text-xl font-black text-vibrant-dark flex items-center gap-2">
              <TrendingUp className="text-vibrant-green" /> Accuracy Trend
            </h3>
            <span className="text-[10px] font-black uppercase bg-vibrant-bg px-3 py-1 rounded-full text-vibrant-dark/60 tracking-widest">Last 20 Sessions</span>
          </div>
          <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={historyData}>
                  <defs>
                    <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4D3BB2" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#4D3BB2" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="date" hide />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '16px', 
                      border: '4px solid #1A1A1A', 
                      fontWeight: '800',
                      boxShadow: '4px 4px 0px 0px #1A1A1A'
                    }} 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="accuracy" 
                    stroke="#4D3BB2" 
                    strokeWidth={6} 
                    fillOpacity={1} 
                    fill="url(#colorAcc)" 
                  />
                </AreaChart>
             </ResponsiveContainer>
          </div>
        </div>

        {/* Subject Strength */}
        <div className="brutal-card bg-white p-8">
          <h3 className="text-xl font-black text-vibrant-dark mb-10 flex items-center gap-2">
            <Target className="text-vibrant-red" /> Subject Analysis
          </h3>
          <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis dataKey="name" type="category" width={100} axisLine={false} tickLine={false} style={{ fontWeight: 800, fontSize: '12px' }} />
                  <Tooltip 
                    cursor={{fill: '#f0f0f0'}}
                    contentStyle={{ 
                      borderRadius: '16px', 
                      border: '4px solid #1A1A1A', 
                      fontWeight: '800'
                    }} 
                  />
                  <Bar dataKey="accuracy" radius={[0, 10, 10, 0]}>
                    {subjectData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
             </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Concept Mastery Heatmap / Table */}
      <div className="brutal-card bg-white p-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-vibrant-purple border-4 border-vibrant-dark rounded-2xl flex items-center justify-center text-white">
               <Brain size={24} />
            </div>
            <div>
               <h3 className="text-xl font-black text-vibrant-dark tracking-tight leading-none uppercase">Weak Area Detection</h3>
               <p className="text-xs font-bold text-vibrant-dark/60 mt-1 italic tracking-widest uppercase">Targeted Re-Learning Suggestions</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="p-6 bg-vibrant-red/5 border-4 border-dashed border-vibrant-red/20 rounded-[2rem]">
               <div className="flex items-center gap-2 mb-3 text-vibrant-red">
                 <AlertTriangle size={18} />
                 <span className="text-xs font-black uppercase tracking-widest">Critial Concern</span>
               </div>
               <h4 className="font-black text-lg mb-1">Rationalization</h4>
               <p className="text-[10px] font-bold text-vibrant-dark/60 uppercase mb-4">Subject: Mathematics • Avg. Accuracy: 22%</p>
               <button className="text-xs font-black text-vibrant-red bg-white px-4 py-2 border-2 border-vibrant-red rounded-lg hover:bg-vibrant-red hover:text-white transition-colors">Generate Practice Module</button>
             </div>

             <div className="p-6 bg-vibrant-yellow/5 border-4 border-dashed border-vibrant-yellow/40 rounded-[2rem]">
               <div className="flex items-center gap-2 mb-3 text-vibrant-yellow">
                 <TrendingUp size={18} className="rotate-45" />
                 <span className="text-xs font-black uppercase tracking-widest">Improving</span>
               </div>
               <h4 className="font-black text-lg mb-1">Photosynthesis </h4>
               <p className="text-[10px] font-bold text-vibrant-dark/60 uppercase mb-4">Subject: Science • Avg. Accuracy: 58%</p>
               <button className="text-xs font-black text-vibrant-yellow bg-white px-4 py-2 border-2 border-vibrant-yellow rounded-lg">Review Recap</button>
             </div>

             <div className="p-6 bg-vibrant-green/5 border-4 border-dashed border-vibrant-green/20 rounded-[2rem]">
               <div className="flex items-center gap-2 mb-3 text-vibrant-green">
                 <CheckCircle2 size={18} />
                 <span className="text-xs font-black uppercase tracking-widest">Mastery</span>
               </div>
               <h4 className="font-black text-lg mb-1">Nouns & Pronouns</h4>
               <p className="text-[10px] font-bold text-vibrant-dark/60 uppercase mb-4">Subject: English • Avg. Accuracy: 96%</p>
               <p className="text-[10px] font-black text-vibrant-green uppercase tracking-tighter italic">Topic Mastered!</p>
             </div>
          </div>
      </div>
    </div>
  );
}

const TrendingUp = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);
